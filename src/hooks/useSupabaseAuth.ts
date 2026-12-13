import { Session, User } from '@supabase/supabase-js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import {
  ensureOwnProfile,
  fetchOwnProfile,
  updateOwnProfile,
  fetchUserPreferences,
  upsertUserPreferences,
} from '../services/supabaseService';
import {
  DatabaseProfile,
  DatabaseUserPreference,
  UserBudgetPreference,
} from '../types/supabase';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface SignUpInput {
  email: string;
  password: string;
  fullName?: string;
  username?: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface ProfileUpdateInput {
  username: string;
  fullName: string;
  avatarUrl: string;
}

export interface UserPreferencesUpdateInput {
  preferredVibes?: string[];
  preferredCategories?: string[];
  budget?: UserBudgetPreference;
}

export interface AuthActionResult {
  ok: boolean;
  requiresEmailVerification?: boolean;
  message?: string;
}

function formatAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address using the link sent to your inbox before signing in.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. If you just signed up, verify your email first.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many requests right now. Please wait a moment and try again.';
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  return rawMessage;
}

export function useSupabaseAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<DatabaseProfile | null>(null);
  const [preferences, setPreferences] = useState<DatabaseUserPreference | null>(null);

  const [isAuthInitializing, setIsAuthInitializing] = useState<boolean>(true);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [isProfileLoading, setIsProfileLoading] = useState<boolean>(false);
  const [isProfileSaving, setIsProfileSaving] = useState<boolean>(false);
  const [isPreferencesLoading, setIsPreferencesLoading] = useState<boolean>(false);
  const [isPreferencesSaving, setIsPreferencesSaving] = useState<boolean>(false);

  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(
    null
  );
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);
  const [preferencesNotice, setPreferencesNotice] = useState<string | null>(null);

  const inFlightAuthRef = useRef(false);
  const inFlightProfileSaveRef = useRef(false);

  // Initialize persisted session & subscribe to Supabase auth state changes
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setIsAuthInitializing(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          console.error('[Ethospace Auth] getSession error:', error.message);
        }
        setSession(data.session ?? null);
        setUser(data.session?.user ?? null);
        setIsAuthInitializing(false);
      })
      .catch((err) => {
        if (!mounted) return;
        console.error('[Ethospace Auth] Unexpected getSession error:', err);
        setIsAuthInitializing(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);
      setIsAuthInitializing(false);

      if (event === 'SIGNED_OUT' || !nextSession?.user) {
        setProfile(null);
        setProfileError(null);
        setProfileNotice(null);
        setPreferences(null);
        setPreferencesError(null);
        setPreferencesNotice(null);
      } else if (event === 'SIGNED_IN') {
        setPendingVerificationEmail(null);
        setAuthError(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load or bootstrap the authenticated user's own public.profiles row on SIGNED_IN / restored session
  useEffect(() => {
    const activeUserId = user?.id;
    if (!activeUserId) {
      setProfile(null);
      setIsProfileLoading(false);
      setPreferences(null);
      setIsPreferencesLoading(false);
      return;
    }

    let cancelled = false;
    setPreferences(null);
    setIsPreferencesLoading(true);
    setPreferencesError(null);
    setPreferencesNotice(null);
    setProfile(null);
    setIsProfileLoading(true);
    setProfileError(null);
    setProfileNotice(null);

    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const metaFullName =
      typeof meta.full_name === 'string'
        ? meta.full_name
        : typeof meta.name === 'string'
          ? meta.name
          : null;
    const metaUsername = typeof meta.username === 'string' ? meta.username : null;
    const metaAvatarUrl = typeof meta.avatar_url === 'string' ? meta.avatar_url : null;

    ensureOwnProfile({
      userId: activeUserId,
      fullName: metaFullName,
      username: metaUsername,
      avatarUrl: metaAvatarUrl,
    })
      .then((res) => {
        if (cancelled) return;
        if (res.error) {
          setProfileError(res.error);
          setProfile(null);
        } else {
          setProfile(res.profile);
          if (res.usernameConflictFallback) {
            setProfileNotice(
              'Your chosen username was already taken, so your profile was created without a username—you can set a new one below.'
            );
          }
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setProfileError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!cancelled) {
          setIsProfileLoading(false);
        }
      });

    fetchUserPreferences(activeUserId)
      .then((res) => {
        if (cancelled) return;
        if (res.error) {
          setPreferencesError(res.error);
        } else {
          setPreferences(res.preferences);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setPreferencesError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!cancelled) {
          setIsPreferencesLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const clearAuthMessages = useCallback(() => {
    setAuthError(null);
    setAuthNotice(null);
  }, []);

  const signUp = useCallback(async (input: SignUpInput): Promise<AuthActionResult> => {
    if (inFlightAuthRef.current) {
      return { ok: false, message: 'An authentication request is already in progress.' };
    }
    if (!isSupabaseConfigured()) {
      const msg = 'Supabase is not configured in environment variables.';
      setAuthError(msg);
      return { ok: false, message: msg };
    }

    const email = input.email.trim().toLowerCase();
    const password = input.password;
    const fullName = input.fullName?.trim() || undefined;
    const username = input.username?.trim().toLowerCase() || undefined;

    if (!EMAIL_REGEX.test(email)) {
      const msg = 'Please enter a valid email address.';
      setAuthError(msg);
      return { ok: false, message: msg };
    }
    if (password.length < 6) {
      const msg = 'Password must be at least 6 characters long.';
      setAuthError(msg);
      return { ok: false, message: msg };
    }
    if (username && !/^[a-z0-9._-]{3,32}$/.test(username)) {
      const msg =
        'Username must be 3–32 characters using letters, numbers, dots, underscores, or hyphens.';
      setAuthError(msg);
      return { ok: false, message: msg };
    }

    inFlightAuthRef.current = true;
    setIsAuthenticating(true);
    setAuthError(null);
    setAuthNotice(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            typeof window !== 'undefined' ? window.location.origin : undefined,
          data: {
            ...(fullName ? { full_name: fullName } : {}),
            ...(username ? { username } : {}),
          },
        },
      });

      if (error) {
        const msg = formatAuthErrorMessage(error.message);
        setAuthError(msg);
        return { ok: false, message: msg };
      }

      if (data.session) {
        setSession(data.session);
        setUser(data.session.user);
        setPendingVerificationEmail(null);
        setAuthNotice('Account created and signed in.');
        return { ok: true, requiresEmailVerification: false };
      }

      // Email confirmation is enabled: session is null until verified
      const alreadyRegistered =
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0;

      if (alreadyRegistered) {
        const msg =
          'An account with this email may already exist. Try signing in, or check your inbox for an earlier verification link.';
        setAuthNotice(msg);
        setPendingVerificationEmail(email);
        return { ok: true, requiresEmailVerification: true, message: msg };
      }

      const msg =
        'Account created. Please check your inbox and verify your email address before signing in.';
      setPendingVerificationEmail(email);
      setAuthNotice(msg);
      return { ok: true, requiresEmailVerification: true, message: msg };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create account.';
      setAuthError(msg);
      return { ok: false, message: msg };
    } finally {
      inFlightAuthRef.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  const signIn = useCallback(async (input: SignInInput): Promise<AuthActionResult> => {
    if (inFlightAuthRef.current) {
      return { ok: false, message: 'An authentication request is already in progress.' };
    }
    if (!isSupabaseConfigured()) {
      const msg = 'Supabase is not configured in environment variables.';
      setAuthError(msg);
      return { ok: false, message: msg };
    }

    const email = input.email.trim().toLowerCase();
    const password = input.password;

    if (!EMAIL_REGEX.test(email)) {
      const msg = 'Please enter a valid email address.';
      setAuthError(msg);
      return { ok: false, message: msg };
    }
    if (!password) {
      const msg = 'Please enter your password.';
      setAuthError(msg);
      return { ok: false, message: msg };
    }

    inFlightAuthRef.current = true;
    setIsAuthenticating(true);
    setAuthError(null);
    setAuthNotice(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes('email not confirmed')) {
          setPendingVerificationEmail(email);
        }
        const msg = formatAuthErrorMessage(error.message);
        setAuthError(msg);
        return { ok: false, message: msg };
      }

      setSession(data.session);
      setUser(data.user);
      setPendingVerificationEmail(null);
      setAuthNotice('Signed in successfully.');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setAuthError(msg);
      return { ok: false, message: msg };
    } finally {
      inFlightAuthRef.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  const resendVerificationEmail = useCallback(
    async (targetEmail?: string): Promise<AuthActionResult> => {
      if (inFlightAuthRef.current) {
        return { ok: false, message: 'An authentication request is already in progress.' };
      }
      const email = (targetEmail ?? pendingVerificationEmail ?? '').trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        const msg = 'Enter a valid email address to resend verification.';
        setAuthError(msg);
        return { ok: false, message: msg };
      }

      inFlightAuthRef.current = true;
      setIsAuthenticating(true);
      setAuthError(null);

      try {
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email,
          options: {
            emailRedirectTo:
              typeof window !== 'undefined' ? window.location.origin : undefined,
          },
        });
        if (error) {
          const msg = formatAuthErrorMessage(error.message);
          setAuthError(msg);
          return { ok: false, message: msg };
        }
        const msg = `Verification email resent to ${email}. Please check your inbox.`;
        setAuthNotice(msg);
        return { ok: true, message: msg };
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to resend verification email.';
        setAuthError(msg);
        return { ok: false, message: msg };
      } finally {
        inFlightAuthRef.current = false;
        setIsAuthenticating(false);
      }
    },
    [pendingVerificationEmail]
  );

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    if (inFlightAuthRef.current) {
      return { ok: false, message: 'An authentication request is already in progress.' };
    }
    inFlightAuthRef.current = true;
    setIsAuthenticating(true);
    setAuthError(null);
    setAuthNotice(null);

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        const msg = formatAuthErrorMessage(error.message);
        setAuthError(msg);
        return { ok: false, message: msg };
      }

      // Immediately clear authenticated session, profile and preferences memory while keeping guest localStorage intact
      setSession(null);
      setUser(null);
      setProfile(null);
      setProfileError(null);
      setProfileNotice(null);
      setPreferences(null);
      setPreferencesError(null);
      setPreferencesNotice(null);
      setPendingVerificationEmail(null);
      setAuthNotice('Signed out. Guest browsing and local bookmarks remain preserved.');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign out.';
      setAuthError(msg);
      return { ok: false, message: msg };
    } finally {
      inFlightAuthRef.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user?.id) return;
    setIsProfileLoading(true);
    setProfileError(null);
    const res = await fetchOwnProfile(user.id);
    if (res.error) {
      setProfileError(res.error);
    } else {
      setProfile(res.profile);
    }
    setIsProfileLoading(false);
  }, [user?.id]);

  const saveProfile = useCallback(
    async (input: ProfileUpdateInput): Promise<boolean> => {
      if (!user?.id || inFlightProfileSaveRef.current) return false;
      inFlightProfileSaveRef.current = true;
      setIsProfileSaving(true);
      setProfileError(null);
      setProfileNotice(null);

      try {
        const res = await updateOwnProfile(user.id, {
          username: input.username,
          full_name: input.fullName,
          avatar_url: input.avatarUrl,
        });

        if (res.error) {
          setProfileError(res.error);
          return false;
        }

        setProfile(res.profile);
        setProfileNotice('Profile saved to your account.');
        return true;
      } finally {
        inFlightProfileSaveRef.current = false;
        setIsProfileSaving(false);
      }
    },
    [user?.id]
  );

  const savePreferences = useCallback(
    async (input: UserPreferencesUpdateInput): Promise<boolean> => {
      if (!user?.id) return false;
      setIsPreferencesSaving(true);
      setPreferencesError(null);
      setPreferencesNotice(null);

      try {
        const res = await upsertUserPreferences({
          preferred_vibes: input.preferredVibes,
          preferred_categories: input.preferredCategories,
          budget: input.budget,
        });

        if (res.error) {
          setPreferencesError(res.error);
          return false;
        }

        setPreferences(res.preferences);
        setPreferencesNotice('Preferences saved to your account.');
        return true;
      } finally {
        setIsPreferencesSaving(false);
      }
    },
    [user?.id]
  );

  return {
    session,
    user,
    profile,
    preferences,
    isAuthenticated: Boolean(user),
    isAuthInitializing,
    isAuthenticating,
    isProfileLoading,
    isProfileSaving,
    isPreferencesLoading,
    isPreferencesSaving,
    authError,
    authNotice,
    pendingVerificationEmail,
    profileError,
    profileNotice,
    preferencesError,
    preferencesNotice,
    clearAuthMessages,
    signUp,
    signIn,
    resendVerificationEmail,
    signOut,
    refreshProfile,
    saveProfile,
    savePreferences,
  };
}
