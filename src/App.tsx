import { APIProvider } from '@vis.gl/react-google-maps';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { LocationDetailView } from './components/detail/LocationDetailView';
import { AutoDiscoveryGallery } from './components/explore/AutoDiscoveryGallery';
import { ExplorePaginatedHub } from './components/explore/ExplorePaginatedHub';
import { HiddenGemsShowcase } from './components/explore/HiddenGemsShowcase';
import { HomeChaptersBridge } from './components/explore/HomeChaptersBridge';
import { ObservatoryHero } from './components/layout/ObservatoryHero';
import { TopNav } from './components/layout/TopNav';
import { MethodologyModal } from './components/modals/MethodologyModal';
import { CustomCursor } from './components/motion/CustomCursor';
import { ProfileSection } from './components/profile/ProfileSection';
import { SavedSection } from './components/saved/SavedSection';
import { useHiddenCorners } from './hooks/useHiddenCorners';
import { usePlaceExplorer } from './hooks/usePlaceExplorer';
import { useVibeRadar } from './hooks/useVibeRadar';
import { EmotionCategory } from './types/place';

export function App() {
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
    isMethodologyOpen,
    setIsMethodologyOpen,
  } = usePlaceExplorer();

  const vibeRadar = useVibeRadar();
  const hiddenCorners = useHiddenCorners();
  const [pendingHiddenCornerId, setPendingHiddenCornerId] = useState<string | null>(
    null
  );
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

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
        <CustomCursor />
        <TopNav
          activeSection={activeSection}
          hasActiveDetail={Boolean(detailPlace)}
          savedCount={totalSavedCount}
          onNavigate={navigateToSection}
          onOpenShare={() => openShareForPlace()}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {detailPlace ? (
              <LocationDetailView
                key={detailPlace.id}
                place={detailPlace}
                onBack={closePlaceDetail}
                onOpenOnMap={handleLocateOnMap}
                onShareForPlace={openShareForPlace}
              />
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
                  />
                )}

                {activeSection === 'saved' && (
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
                  />
                )}

                {activeSection === 'profile' && (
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
                  />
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

        <MethodologyModal
          isOpen={isMethodologyOpen}
          onClose={() => setIsMethodologyOpen(false)}
        />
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
