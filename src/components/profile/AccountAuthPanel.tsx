import { User } from '@supabase/supabase-js';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  AuthActionResult,
  ProfileUpdateInput,
  SignInInput,
  SignUpInput,
} from '../../hooks/useSupabaseAuth';
import { DatabaseProfile } from '../../types/supabase';
import { sanitizeExternalUrl } from '../../utils/security';

interface AccountAuthPanelProps {
  user: User | null;
  profile: DatabaseProfile | null;
  isAuthInitializing: boolean;
  isAuthenticating: boolean;
  isProfileLoading: boolean;
  isProfileSaving: boolean;
  authError: string | null;
  authNotice: string | null;
  pendingVerificationEmail: string | null;
  profileError: string | null;
  profileNotice: string | null;
  onClearAuthMessages: () => void;
  onSignIn: (input: SignInInput) => Promise<AuthActionResult>;
  onSignUp: (input: SignUpInput) => Promise<AuthActionResult>;
  onResendVerification: (email?: string) => Promise<AuthActionResult>;
  onSignOut: () => Promise<AuthActionResult>;
  onSaveProfile: (input: ProfileUpdateInput) => Promise<boolean>;
}

export function AccountAuthPanel({
  user,
  profile,
  isAuthInitializing,
  isAuthenticating,
  isProfileLoading,
  isProfileSaving,
  authError,
  authNotice,
  pendingVerificationEmail,
  profileError,
  profileNotice,
  onClearAuthMessages,
  onSignIn,
  onSignUp,
  onResendVerification,
  onSignOut,
  onSaveProfile,
}: AccountAuthPanelProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signupFullName, setSignupFullName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');

  // Signed-in profile form state (strictly mapped to public.profiles columns)
  const [fullNameInput, setFullNameInput] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [avatarUrlInput, setAvatarUrlInput] = useState('');

  useEffect(() => {
    setFullNameInput(profile?.full_name ?? '');
    setUsernameInput(profile?.username ?? '');
    setAvatarUrlInput(profile?.avatar_url ?? '');
  }, [profile?.id, profile?.full_name, profile?.username, profile?.avatar_url]);

  const switchMode = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    onClearAuthMessages();
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isAuthenticating) return;

    if (mode === 'signin') {
      const res = await onSignIn({ email, password });
      if (res.ok) {
        setPassword('');
      }
      return;
    }

    const res = await onSignUp({
      email,
      password,
      fullName: signupFullName,
      username: signupUsername,
    });
    if (res.ok) {
      setPassword('');
      if (res.requiresEmailVerification) {
        setMode('signin');
      }
    }
  };

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isProfileSaving) return;
    await onSaveProfile({
      fullName: fullNameInput,
      username: usernameInput,
      avatarUrl: avatarUrlInput,
    });
  };

  const safeAvatarUrl = sanitizeExternalUrl(profile?.avatar_url);

  if (isAuthInitializing) {
    return (
      <div className="border border-[#F5EFE2]/12 bg-[#143025] p-6">
        <div className="flex items-center gap-2.5 text-xs text-[#C6B7E2]">
          <Loader2 className="h-4 w-4 animate-spin text-[#D8FF4B]" aria-hidden="true" />
          <span>Checking account session...</span>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="border border-[#F5EFE2]/12 bg-[#143025] p-6 space-y-6">
        {/* Account Header & Sign Out */}
        <div className="flex flex-col gap-4 border-b border-[#F5EFE2]/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            {safeAvatarUrl ? (
              <img
                src={safeAvatarUrl}
                alt={profile?.full_name || profile?.username || 'Account avatar'}
                className="h-11 w-11 shrink-0 rounded-full border border-[#D8FF4B]/45 object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D8FF4B]/45 bg-[#0E231B] text-[#D8FF4B]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#9BE0B8]">
                  Signed In · Synced Account
                </p>
              </div>
              <p className="mt-0.5 truncate text-sm font-medium text-[#F5EFE2]">
                {user.email}
              </p>
              <p className="text-xs text-[#C6B7E2]">
                Eligible destination bookmarks sync automatically to your account.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void onSignOut()}
            disabled={isAuthenticating}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 self-start rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-4 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#F09B8C] hover:text-[#F09B8C] disabled:opacity-60 transition-colors sm:self-center"
          >
            {isAuthenticating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isAuthenticating ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>

        {/* Account Profile Form (public.profiles) */}
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-normal text-[#F5EFE2]">
                Account Profile
              </h2>
              <p className="mt-0.5 text-xs text-[#C6B7E2]">
                Saved privately to your Ethospace account.
              </p>
            </div>
            {isProfileLoading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#C6B7E2]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D8FF4B]" aria-hidden="true" />
                <span>Loading profile...</span>
              </span>
            )}
          </div>

          {profileError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[#F09B8C]/40 bg-[#0E231B] px-3.5 py-2.5 text-xs text-[#F09B8C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{profileError}</span>
            </div>
          )}

          {profileNotice && !profileError && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-[#9BE0B8]/40 bg-[#0E231B] px-3.5 py-2.5 text-xs text-[#9BE0B8]"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{profileNotice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="account-full-name"
                className="block text-xs font-medium text-[#C6B7E2]"
              >
                Full Name
              </label>
              <input
                id="account-full-name"
                type="text"
                value={fullNameInput}
                onChange={(e) => setFullNameInput(e.target.value)}
                placeholder="Your name"
                maxLength={80}
                className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/16 bg-[#0E231B] px-3.5 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="account-username"
                className="block text-xs font-medium text-[#C6B7E2]"
              >
                Username (unique)
              </label>
              <input
                id="account-username"
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="explorer_handle"
                maxLength={32}
                className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/16 bg-[#0E231B] px-3.5 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="account-avatar-url"
                className="block text-xs font-medium text-[#C6B7E2]"
              >
                Avatar URL (optional)
              </label>
              <input
                id="account-avatar-url"
                type="url"
                value={avatarUrlInput}
                onChange={(e) => setAvatarUrlInput(e.target.value)}
                placeholder="https://..."
                className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/16 bg-[#0E231B] px-3.5 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={isProfileSaving || isProfileLoading}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] disabled:opacity-60 transition-colors"
            >
              {isProfileSaving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Saving Account Profile...</span>
                </>
              ) : (
                <span>Save Account Profile</span>
              )}
            </button>

            <span className="text-[11px] text-[#C6B7E2]">
              Signing out keeps your guest bookmarks safe on this device.
            </span>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="border border-[#F5EFE2]/12 bg-[#143025] p-6 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#D8FF4B]">
            Ethospace Account
          </p>
          <h2 className="mt-1 font-display text-xl font-normal text-[#F5EFE2]">
            {mode === 'signin'
              ? 'Sign in to sync your saved destinations'
              : 'Create an account'}
          </h2>
          <p className="mt-0.5 text-xs text-[#C6B7E2]">
            Guest browsing remains fully open. Sign in to back up your eligible place
            bookmarks across sessions.
          </p>
        </div>

        <div
          role="group"
          aria-label="Choose sign in or create account"
          className="inline-flex items-center gap-1 self-start rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => switchMode('signin')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'signin'
                ? 'bg-[#D8FF4B] text-[#0E231B]'
                : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'signup'
                ? 'bg-[#D8FF4B] text-[#0E231B]'
                : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Create Account</span>
          </button>
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-[#F09B8C]/40 bg-[#0E231B] px-3.5 py-3 text-xs text-[#F09B8C]"
        >
          <span className="inline-flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{authError}</span>
          </span>
          {pendingVerificationEmail && (
            <button
              type="button"
              onClick={() => void onResendVerification(pendingVerificationEmail)}
              disabled={isAuthenticating}
              className="font-semibold text-[#D8FF4B] underline underline-offset-4 hover:text-[#F5EFE2] disabled:opacity-60"
            >
              Resend verification email
            </button>
          )}
        </div>
      )}

      {authNotice && (
        <div
          role="status"
          className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-[#9BE0B8]/40 bg-[#0E231B] px-3.5 py-3 text-xs text-[#9BE0B8]"
        >
          <span className="inline-flex items-start gap-2">
            <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{authNotice}</span>
          </span>
          {pendingVerificationEmail && (
            <button
              type="button"
              onClick={() => void onResendVerification(pendingVerificationEmail)}
              disabled={isAuthenticating}
              className="font-semibold text-[#D8FF4B] underline underline-offset-4 hover:text-[#F5EFE2] disabled:opacity-60"
            >
              Resend link
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleAuthSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-[#C6B7E2]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6B7E2]/70"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/16 bg-[#0E231B] pl-10 pr-3.5 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-[#C6B7E2]"
            >
              Password {mode === 'signup' && <span className="text-[#C6B7E2]/70">(min 6 chars)</span>}
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6B7E2]/70"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/16 bg-[#0E231B] pl-10 pr-10 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#C6B7E2] hover:text-[#F5EFE2]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {mode === 'signup' && (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-full-name"
                  className="block text-xs font-medium text-[#C6B7E2]"
                >
                  Full Name (optional)
                </label>
                <input
                  id="signup-full-name"
                  type="text"
                  autoComplete="name"
                  value={signupFullName}
                  onChange={(e) => setSignupFullName(e.target.value)}
                  placeholder="Aarav Sen"
                  maxLength={80}
                  className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/16 bg-[#0E231B] px-3.5 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-username"
                  className="block text-xs font-medium text-[#C6B7E2]"
                >
                  Username (optional, unique)
                </label>
                <input
                  id="signup-username"
                  type="text"
                  autoComplete="username"
                  value={signupUsername}
                  onChange={(e) => setSignupUsername(e.target.value)}
                  placeholder="aarav_wb"
                  maxLength={32}
                  className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/16 bg-[#0E231B] px-3.5 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={isAuthenticating}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#D8FF4B] px-5 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] disabled:opacity-60 transition-colors"
          >
            {isAuthenticating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>{mode === 'signin' ? 'Signing in...' : 'Creating account...'}</span>
              </>
            ) : mode === 'signin' ? (
              <>
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign In</span>
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Create Account</span>
              </>
            )}
          </button>

          <span className="text-[11px] text-[#C6B7E2]">
            {mode === 'signup'
              ? 'Email confirmation is required before your first sign-in.'
              : 'Your existing guest bookmarks will sync after you sign in.'}
          </span>
        </div>
      </form>
    </div>
  );
}
