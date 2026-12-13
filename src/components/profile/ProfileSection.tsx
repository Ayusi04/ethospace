import { User as SupabaseUser } from '@supabase/supabase-js';
import {
  BookOpen,
  Bookmark,
  Check,
  Compass,
  Feather,
  MapPin,
  PlusCircle,
  User,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  AuthActionResult,
  ProfileUpdateInput,
  SignInInput,
  SignUpInput,
} from '../../hooks/useSupabaseAuth';
import { StoredContribution } from '../../services/placeAnalyticsService';
import {
  HiddenCornerPlace,
  HiddenCornerSubmissionInput,
} from '../../types/hiddenCorners';
import {
  ExperienceSubmissionInput,
  PlaceRecord,
  ProfileSubTab,
} from '../../types/place';
import { DatabaseProfile } from '../../types/supabase';
import { CommunityCornerForm } from '../hiddenCorners/CommunityCornerForm';
import { ShareExperienceSection } from '../share/ShareExperienceSection';
import { AccountAuthPanel } from './AccountAuthPanel';

const PROFILE_PREFS_KEY = 'ethospace_explorer_profile_v1';

interface ExplorerPrefs {
  alias: string;
  homeCity: string;
}

function loadProfilePrefs(): ExplorerPrefs {
  try {
    const raw = window.localStorage.getItem(PROFILE_PREFS_KEY);
    if (!raw) return { alias: 'Field Observer', homeCity: 'Kolkata' };
    const parsed = JSON.parse(raw) as Partial<ExplorerPrefs>;
    return {
      alias: parsed.alias?.trim() || 'Field Observer',
      homeCity: parsed.homeCity?.trim() || 'Kolkata',
    };
  } catch {
    return { alias: 'Field Observer', homeCity: 'Kolkata' };
  }
}

interface ProfileSectionProps {
  activeSubTab: ProfileSubTab;
  onChangeSubTab: (tab: ProfileSubTab) => void;
  allPlaces: PlaceRecord[];
  contributions: StoredContribution[];
  communityCorners: HiddenCornerPlace[];
  totalSavedCount: number;
  sharePresetPlaceId: string;
  onSubmitExperience: (input: ExperienceSubmissionInput) => void;
  onSubmitHiddenCorner: (
    input: HiddenCornerSubmissionInput
  ) => HiddenCornerPlace;
  onInspectPlace: (placeId: string) => void;
  onInspectCorner: (cornerId: string) => void;
  onOpenSaved: () => void;
  onOpenMethodology: () => void;
  authUser: SupabaseUser | null;
  authProfile: DatabaseProfile | null;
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
  onSaveAccountProfile: (input: ProfileUpdateInput) => Promise<boolean>;
}

export function ProfileSection({
  activeSubTab,
  onChangeSubTab,
  allPlaces,
  contributions,
  communityCorners,
  totalSavedCount,
  sharePresetPlaceId,
  onSubmitExperience,
  onSubmitHiddenCorner,
  onInspectPlace,
  onInspectCorner,
  onOpenSaved,
  onOpenMethodology,
  authUser,
  authProfile,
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
  onSaveAccountProfile,
}: ProfileSectionProps) {
  const [prefs, setPrefs] = useState<ExplorerPrefs>(() => loadProfilePrefs());
  const [aliasInput, setAliasInput] = useState(prefs.alias);
  const [cityInput, setCityInput] = useState(prefs.homeCity);
  const [savedToast, setSavedToast] = useState(false);

  const headerTitle = authUser
    ? authProfile?.full_name ||
      (authProfile?.username ? `@${authProfile.username}` : null) ||
      authUser.email ||
      prefs.alias
    : prefs.alias;

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const next: ExplorerPrefs = {
      alias: aliasInput.trim() || 'Field Observer',
      homeCity: cityInput.trim() || 'Kolkata',
    };
    setPrefs(next);
    try {
      window.localStorage.setItem(PROFILE_PREFS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage limits
    }
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2200);
  };

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col gap-4 border-b border-[#F5EFE2]/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D8FF4B]/45 bg-[#143025] text-[#D8FF4B]">
            <User className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#D8FF4B]">
              {authUser ? 'Synced Explorer Account' : 'Local Explorer Journal'}
            </p>
            <h1 className="mt-1 font-display text-3xl font-normal text-[#F5EFE2]">
              {headerTitle}
            </h1>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-[#C6B7E2]">
              <MapPin className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
              <span>
                Anchored in {prefs.homeCity} ·{' '}
                {authUser ? 'Account session active' : 'Guest mode (browser-local)'}
              </span>
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Profile workspace views"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-md border border-[#F5EFE2]/15 bg-[#143025] p-1 self-start lg:self-end"
        >
          <button
            type="button"
            onClick={() => onChangeSubTab('overview')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeSubTab === 'overview'
                ? 'bg-[#D8FF4B] text-[#0E231B]'
                : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Journal &amp; Activity</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubTab('share')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeSubTab === 'share'
                ? 'bg-[#D8FF4B] text-[#0E231B]'
                : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            <Feather className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Share Feeling</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubTab('suggest')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeSubTab === 'suggest'
                ? 'bg-[#D8FF4B] text-[#0E231B]'
                : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Suggest Hidden Corner</span>
          </button>
        </div>
      </div>

      {activeSubTab === 'overview' && (
        <div className="space-y-8">
          <AccountAuthPanel
            user={authUser}
            profile={authProfile}
            isAuthInitializing={isAuthInitializing}
            isAuthenticating={isAuthenticating}
            isProfileLoading={isProfileLoading}
            isProfileSaving={isProfileSaving}
            authError={authError}
            authNotice={authNotice}
            pendingVerificationEmail={pendingVerificationEmail}
            profileError={profileError}
            profileNotice={profileNotice}
            onClearAuthMessages={onClearAuthMessages}
            onSignIn={onSignIn}
            onSignUp={onSignUp}
            onResendVerification={onResendVerification}
            onSignOut={onSignOut}
            onSaveProfile={onSaveAccountProfile}
          />

          {/* Activity Summary Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={onOpenSaved}
              className="border border-[#F5EFE2]/12 bg-[#143025] p-5 text-left hover:border-[#D8FF4B]/55 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-[#C6B7E2]">
                <span>Bookmarked Places</span>
                <Bookmark className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono-tabular text-3xl font-semibold text-[#F5EFE2]">
                {totalSavedCount}
              </p>
              <p className="mt-1 text-xs text-[#D8FF4B]">Open Saved Sanctuary →</p>
            </button>

            <button
              type="button"
              onClick={() => onChangeSubTab('share')}
              className="border border-[#F5EFE2]/12 bg-[#143025] p-5 text-left hover:border-[#D8FF4B]/55 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-[#C6B7E2]">
                <span>Shared Reflections</span>
                <Feather className="h-4 w-4 text-[#9BE0B8]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono-tabular text-3xl font-semibold text-[#F5EFE2]">
                {contributions.length}
              </p>
              <p className="mt-1 text-xs text-[#C6B7E2]">
                Add another reflection →
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangeSubTab('suggest')}
              className="border border-[#F5EFE2]/12 bg-[#143025] p-5 text-left hover:border-[#D8FF4B]/55 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-[#C6B7E2]">
                <span>Suggested Hidden Corners</span>
                <Compass className="h-4 w-4 text-[#C6B7E2]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono-tabular text-3xl font-semibold text-[#F5EFE2]">
                {communityCorners.length}
              </p>
              <p className="mt-1 text-xs text-[#C6B7E2]">
                Submit a favourite spot →
              </p>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Local Preferences Form */}
            <form
              onSubmit={handleSaveProfile}
              className="lg:col-span-5 border border-[#F5EFE2]/12 bg-[#143025] p-6 space-y-4 self-start"
            >
              <h2 className="font-display text-xl font-normal text-[#F5EFE2]">
                Local Explorer Preferences
              </h2>
              <p className="text-xs leading-relaxed text-[#C6B7E2]">
                Stored only on this device for guest browsing and regional anchor
                context.
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-alias"
                  className="block text-xs font-medium text-[#C6B7E2]"
                >
                  Display Name
                </label>
                <input
                  id="profile-alias"
                  type="text"
                  value={aliasInput}
                  onChange={(e) => setAliasInput(e.target.value)}
                  className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/16 bg-[#0E231B] px-3.5 text-sm text-[#F5EFE2] focus:border-[#D8FF4B] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-city"
                  className="block text-xs font-medium text-[#C6B7E2]"
                >
                  Home City / Region
                </label>
                <input
                  id="profile-city"
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/16 bg-[#0E231B] px-3.5 text-sm text-[#F5EFE2] focus:border-[#D8FF4B] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
                >
                  {savedToast ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <span>Save Preferences</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenMethodology}
                  className="inline-flex items-center gap-1.5 text-xs text-[#C6B7E2] hover:text-[#F5EFE2]"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>About &amp; Data Notice</span>
                </button>
              </div>
            </form>

            {/* Recent Contributions Ledger */}
            <div className="lg:col-span-7 border border-[#F5EFE2]/12 bg-[#143025] p-6 space-y-4">
              <h2 className="font-display text-xl font-normal text-[#F5EFE2]">
                Your Recorded Impressions &amp; Corners
              </h2>

              {contributions.length === 0 && communityCorners.length === 0 ? (
                <div className="border border-[#F5EFE2]/10 bg-[#0E231B] p-6 text-center space-y-3">
                  <p className="text-sm text-[#C6B7E2]">
                    You haven&apos;t added any reflections or hidden corners yet.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onChangeSubTab('share')}
                      className="rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B]"
                    >
                      Share a Feeling
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeSubTab('suggest')}
                      className="rounded-md border border-[#F5EFE2]/20 px-4 py-2 text-xs font-medium text-[#F5EFE2]"
                    >
                      Suggest a Corner
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {contributions.map((item) => {
                    const place = allPlaces.find((p) => p.id === item.placeId);
                    return (
                      <div
                        key={item.observation.id}
                        className="flex items-start justify-between gap-4 border border-[#F5EFE2]/10 bg-[#0E231B] p-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-[#D8FF4B]">
                            <span>{item.emotion}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#C6B7E2]">
                              {place?.name ?? item.placeId}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-[#F5EFE2]/90">
                            &ldquo;{item.observation.excerpt}&rdquo;
                          </p>
                        </div>
                        {place && (
                          <button
                            type="button"
                            onClick={() => onInspectPlace(place.id)}
                            className="text-xs font-semibold text-[#D8FF4B] hover:underline shrink-0"
                          >
                            View →
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {communityCorners.map((corner) => (
                    <div
                      key={corner.id}
                      className="flex items-start justify-between gap-4 border border-[#F5EFE2]/10 bg-[#0E231B] p-4"
                    >
                      <div className="space-y-1">
                        <p className="text-xs text-[#9BE0B8]">
                          Suggested Hidden Corner · {corner.city}
                        </p>
                        <p className="text-sm font-medium text-[#F5EFE2]">
                          {corner.name}
                        </p>
                        <p className="text-xs text-[#C6B7E2]">
                          {corner.personality}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspectCorner(corner.id)}
                        className="text-xs font-semibold text-[#D8FF4B] hover:underline shrink-0"
                      >
                        Open →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'share' && (
        <ShareExperienceSection
          places={allPlaces}
          presetPlaceId={sharePresetPlaceId}
          onSubmitExperience={onSubmitExperience}
          onInspectPlace={onInspectPlace}
        />
      )}

      {activeSubTab === 'suggest' && (
        <CommunityCornerForm
          onSubmitCorner={onSubmitHiddenCorner}
          onOpenCorner={onInspectCorner}
          onBackToDiscover={() => onChangeSubTab('overview')}
        />
      )}
    </section>
  );
}
