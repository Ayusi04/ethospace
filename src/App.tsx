import { APIProvider } from '@vis.gl/react-google-maps';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AlertCircle, Loader2, RefreshCw, X } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { AutoDiscoveryGallery } from './components/explore/AutoDiscoveryGallery';
import { HiddenGemsShowcase } from './components/explore/HiddenGemsShowcase';
import { HomeChaptersBridge } from './components/explore/HomeChaptersBridge';
import { ObservatoryHero } from './components/layout/ObservatoryHero';
import { TopNav } from './components/layout/TopNav';
import { CustomCursor } from './components/motion/CustomCursor';
import { useHiddenCorners } from './hooks/useHiddenCorners';
import { usePlaceExplorer } from './hooks/usePlaceExplorer';
import { useSupabaseAuth } from './hooks/useSupabaseAuth';
import { useVibeRadar } from './hooks/useVibeRadar';
import { EmotionCategory } from './types/place';

const LocationDetailView = lazy(() =>
  import('./components/detail/LocationDetailView').then((m) => ({
    default: m.LocationDetailView,
  }))
);
const ExplorePaginatedHub = lazy(() =>
  import('./components/explore/ExplorePaginatedHub').then((m) => ({
    default: m.ExplorePaginatedHub,
  }))
);
const SavedSection = lazy(() =>
  import('./components/saved/SavedSection').then((m) => ({
    default: m.SavedSection,
  }))
);
const ProfileSection = lazy(() =>
  import('./components/profile/ProfileSection').then((m) => ({
    default: m.ProfileSection,
  }))
);
const MethodologyModal = lazy(() =>
  import('./components/modals/MethodologyModal').then((m) => ({
    default: m.MethodologyModal,
  }))
);

function ViewLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[60vh] max-w-[1360px] items-center justify-center px-4 py-16 text-xs font-mono-tabular uppercase tracking-widest text-[#C6B7E2]"
    >
      <span className="inline-flex items-center gap-2.5">
        <Loader2 className="h-4 w-4 animate-spin text-[#D8FF4B]" aria-hidden="true" />
        <span>Loading view...</span>
      </span>
    </div>
  );
}

export function App() {
  const auth = useSupabaseAuth();

  const {
    allPlaces,
    globalSummary,
    activeSection,
    explorePage,
    setExplorePage,
    openExplorePage,
    profileSubTab,
    setProfileSubTab,
    selectedEmotion,
    setSelectedEmotion,
    detailPlace,
    openPlaceDetail,
    closePlaceDetail,
    mapActivePlaceId,
    setMapActivePlaceId,
    mapViewMode,
    setMapViewMode,
    navigateToSection,
    openShareForPlace,
    sharePresetPlaceId,
    submitExperience,
    contributions,
    savedAtlasIds,
    savedAtlasPlaces,
    toggleSaveAtlasPlace,
    isSyncingFavourites,
    favouritesError,
    isMethodologyOpen,
    setIsMethodologyOpen,
    isLoadingSupabase,
    supabaseError,
    retrySupabaseLoad,
  } = usePlaceExplorer(auth.user?.id ?? null);

  const vibeRadar = useVibeRadar();
  const hiddenCorners = useHiddenCorners();
  const [pendingHiddenCornerId, setPendingHiddenCornerId] = useState<string | null>(
    null
  );
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [dismissedSupabaseError, setDismissedSupabaseError] = useState<string | null>(
    null
  );

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const googleMapsApiKey = (
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? ''
  ).trim();

  const totalSavedCount =
    savedAtlasPlaces.length +
    hiddenCorners.savedCorners.length +
    vibeRadar.collection.length;

  const handleExploreEmotions = () => {
    setMapViewMode('list');
    openExplorePage(1);
  };

  const handleFindNearMe = () => {
    openExplorePage(2);
    vibeRadar.discoverAroundMe();
  };

  const handleFilterFromHero = (emotion: EmotionCategory) => {
    setSelectedEmotion(emotion);
    openExplorePage(1);
  };

  const handleLocateOnMap = (placeId: string) => {
    setMapActivePlaceId(placeId);
    setMapViewMode('map');
    openExplorePage(4);
  };

  const handleOpenHiddenCorner = (cornerId: string) => {
    setPendingHiddenCornerId(cornerId);
    openExplorePage(3);
  };

  const communitySubmittedCorners = hiddenCorners.allCorners.filter(
    (c) => c.listingSource === 'community-submitted'
  );

  const shell = (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#0E231B] text-[#F5EFE2]">
        {gmpQuotaExceeded && (
          <div
            role="alert"
            className="sticky top-0 z-50 border-b border-amber-500/40 bg-amber-950/95 px-4 py-2.5 text-center text-xs text-amber-100 backdrop-blur-md"
          >
            <span>
              The Google Maps Platform demonstration API key has reached its daily
              quota limit. Maps and place photos are temporarily unavailable. To
              restore full functionality, add your own Google Maps Platform API key.{' '}
            </span>
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D8FF4B] underline underline-offset-2 hover:text-white"
            >
              Learn how to get a key
            </a>
          </div>
        )}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#D8FF4B] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#0E231B] focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
        >
          Skip to main content
        </a>
        <CustomCursor />
        <TopNav
          activeSection={activeSection}
          hasActiveDetail={Boolean(detailPlace)}
          savedCount={totalSavedCount}
          isAuthenticated={auth.isAuthenticated}
          onNavigate={navigateToSection}
          onOpenShare={() => openShareForPlace()}
        />

        {supabaseError && dismissedSupabaseError !== supabaseError && (
          <div
            role="alert"
            className="border-b border-[#F09B8C]/35 bg-[#143025] px-4 py-2.5 text-xs text-[#F5EFE2]"
          >
            <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 sm:px-2">
              <span className="inline-flex items-center gap-2 text-[#F5EFE2]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#F09B8C]" aria-hidden="true" />
                <span>
                  Live destination sync encountered an issue. Showing available atlas places.
                </span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDismissedSupabaseError(null);
                    retrySupabaseLoad();
                  }}
                  disabled={isLoadingSupabase}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#D8FF4B]/50 bg-[#0E231B] px-3 py-1 text-xs font-medium text-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] disabled:opacity-60 transition-colors"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${isLoadingSupabase ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isLoadingSupabase ? 'Retrying...' : 'Retry'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedSupabaseError(supabaseError)}
                  aria-label="Dismiss database warning"
                  className="rounded-md p-1 text-[#C6B7E2] hover:text-[#F5EFE2]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          <AnimatePresence mode="wait">
            {detailPlace ? (
              <Suspense fallback={<ViewLoadingFallback />}>
                <LocationDetailView
                  key={detailPlace.id}
                  place={detailPlace}
                  onBack={closePlaceDetail}
                  onOpenOnMap={handleLocateOnMap}
                  onShareForPlace={openShareForPlace}
                  authUser={auth.user}
                />
              </Suspense>
            ) : (
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeSection === 'home' && (
                  <>
                    <ObservatoryHero
                      summary={globalSummary}
                      onExploreEmotions={handleExploreEmotions}
                      onFindNearMe={handleFindNearMe}
                      onFilterByEmotion={handleFilterFromHero}
                      onOpenHiddenGems={() => openExplorePage(3)}
                    />
                    <HomeChaptersBridge onOpenExplorePage={openExplorePage} />
                    <HiddenGemsShowcase
                      onOpenHiddenCorner={handleOpenHiddenCorner}
                      onOpenPlaceDossier={openPlaceDetail}
                      onExploreAllHiddenGems={() => openExplorePage(3)}
                    />
                    <AutoDiscoveryGallery
                      onOpenHiddenCorner={handleOpenHiddenCorner}
                      onOpenPlaceDossier={openPlaceDetail}
                    />
                  </>
                )}

                {activeSection === 'explore' && (
                  <Suspense fallback={<ViewLoadingFallback />}>
                    <ExplorePaginatedHub
                      currentPage={explorePage}
                      onChangePage={setExplorePage}
                      allPlaces={allPlaces}
                      summary={globalSummary}
                      selectedEmotion={selectedEmotion}
                      onSelectEmotion={setSelectedEmotion}
                      savedAtlasIds={savedAtlasIds}
                      onToggleSaveAtlasPlace={toggleSaveAtlasPlace}
                      mapActivePlaceId={mapActivePlaceId}
                      mapViewMode={mapViewMode}
                      onMapViewModeChange={setMapViewMode}
                      vibeRadar={vibeRadar}
                      hiddenCorners={hiddenCorners}
                      pendingCornerId={pendingHiddenCornerId}
                      onConsumePendingCorner={() => setPendingHiddenCornerId(null)}
                      onInspectPlace={openPlaceDetail}
                      onInspectCornerFromOtherPage={handleOpenHiddenCorner}
                      onShareForPlace={openShareForPlace}
                      onLocateOnMap={handleLocateOnMap}
                      onOpenSaved={() => navigateToSection('saved')}
                      isLoadingSupabase={isLoadingSupabase}
                      supabaseError={supabaseError}
                      onRetrySupabase={retrySupabaseLoad}
                    />
                  </Suspense>
                )}

                {activeSection === 'saved' && (
                  <Suspense fallback={<ViewLoadingFallback />}>
                    <SavedSection
                      savedAtlasPlaces={savedAtlasPlaces}
                      savedCorners={hiddenCorners.savedCorners}
                      savedRadarPlaces={vibeRadar.collection}
                      onToggleSaveAtlasPlace={toggleSaveAtlasPlace}
                      onToggleSaveCorner={hiddenCorners.toggleSaveCorner}
                      onRemoveRadarItem={vibeRadar.removeCollectionItem}
                      onInspectAtlasPlace={openPlaceDetail}
                      onInspectCorner={handleOpenHiddenCorner}
                      onOpenExplorePage={openExplorePage}
                      isAuthenticated={auth.isAuthenticated}
                      isSyncingFavourites={isSyncingFavourites}
                      favouritesError={favouritesError}
                    />
                  </Suspense>
                )}

                {activeSection === 'profile' && (
                  <Suspense fallback={<ViewLoadingFallback />}>
                    <ProfileSection
                      activeSubTab={profileSubTab}
                      onChangeSubTab={setProfileSubTab}
                      allPlaces={allPlaces}
                      contributions={contributions}
                      communityCorners={communitySubmittedCorners}
                      totalSavedCount={totalSavedCount}
                      sharePresetPlaceId={sharePresetPlaceId}
                      onSubmitExperience={submitExperience}
                      onSubmitHiddenCorner={hiddenCorners.submitCommunityCorner}
                      onInspectPlace={openPlaceDetail}
                      onInspectCorner={handleOpenHiddenCorner}
                      onOpenSaved={() => navigateToSection('saved')}
                      onOpenMethodology={() => setIsMethodologyOpen(true)}
                      authUser={auth.user}
                      authProfile={auth.profile}
                      userPreferences={auth.preferences}
                      isPreferencesLoading={auth.isPreferencesLoading}
                      isPreferencesSaving={auth.isPreferencesSaving}
                      preferencesError={auth.preferencesError}
                      preferencesNotice={auth.preferencesNotice}
                      onSaveUserPreferences={auth.savePreferences}
                      isAuthInitializing={auth.isAuthInitializing}
                      isAuthenticating={auth.isAuthenticating}
                      isProfileLoading={auth.isProfileLoading}
                      isProfileSaving={auth.isProfileSaving}
                      authError={auth.authError}
                      authNotice={auth.authNotice}
                      pendingVerificationEmail={auth.pendingVerificationEmail}
                      profileError={auth.profileError}
                      profileNotice={auth.profileNotice}
                      onClearAuthMessages={auth.clearAuthMessages}
                      onSignIn={auth.signIn}
                      onSignUp={auth.signUp}
                      onResendVerification={auth.resendVerificationEmail}
                      onSignOut={auth.signOut}
                      onSaveAccountProfile={auth.saveProfile}
                    />
                  </Suspense>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="mt-16 border-t border-[#F5EFE2]/10 bg-[#0E231B]">
          <div className="mx-auto flex max-w-[1360px] flex-col gap-3 px-4 py-6 text-xs text-[#C6B7E2] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>
              ETHOSPACE — Some places just feel different · Emotional atlas across West
              Bengal
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => navigateToSection('home')}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => openExplorePage(1)}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                Explore (01–05)
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('saved')}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                Saved
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileSubTab('overview');
                  navigateToSection('profile');
                }}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => openShareForPlace()}
                className="hover:text-[#D8FF4B] transition-colors"
              >
                Share Feeling
              </button>
              <button
                type="button"
                onClick={() => setIsMethodologyOpen(true)}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                Methodology
              </button>
            </div>
          </div>
        </footer>

        {isMethodologyOpen && (
          <Suspense fallback={null}>
            <MethodologyModal
              isOpen={isMethodologyOpen}
              onClose={() => setIsMethodologyOpen(false)}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );

  if (!googleMapsApiKey) {
    return shell;
  }

  return (
    <APIProvider
      apiKey={googleMapsApiKey}
      libraries={['places']}
      language="en"
      region="IN"
    >
      {shell}
    </APIProvider>
  );
}

export default App;
