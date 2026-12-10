import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useState } from 'react';
import { EmotionalIntelligencePanel } from './components/charts/EmotionalIntelligencePanel';
import { LocationDetailView } from './components/detail/LocationDetailView';
import { AutoDiscoveryGallery } from './components/explore/AutoDiscoveryGallery';
import { ExplorePlacesSection } from './components/explore/ExplorePlacesSection';
import { HiddenGemsShowcase } from './components/explore/HiddenGemsShowcase';
import { MoodBubbleGarden } from './components/explore/MoodBubbleGarden';
import { MoodConstellation } from './components/explore/MoodConstellation';
import { NearbyDiscoverySection } from './components/explore/NearbyDiscoverySection';
import { HiddenCornersSection } from './components/hiddenCorners/HiddenCornersSection';
import { ObservatoryHero } from './components/layout/ObservatoryHero';
import { TopNav } from './components/layout/TopNav';
import { ExperienceMapSection } from './components/map/ExperienceMapSection';
import { MethodologyModal } from './components/modals/MethodologyModal';
import { CustomCursor } from './components/motion/CustomCursor';
import { ShareExperienceSection } from './components/share/ShareExperienceSection';
import { VibeRadarSection } from './components/viberadar/VibeRadarSection';
import { usePlaceExplorer } from './hooks/usePlaceExplorer';
import { useVibeRadar } from './hooks/useVibeRadar';
import { EmotionCategory } from './types/place';

export function App() {
  const {
    allPlaces,
    filteredPlaces,
    observatorySummary,
    globalSummary,
    activeSection,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedEmotion,
    setSelectedEmotion,
    sentimentFilter,
    setSentimentFilter,
    sortBy,
    setSortBy,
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
    resetFilters,
    isMethodologyOpen,
    setIsMethodologyOpen,
  } = usePlaceExplorer();

  const vibeRadar = useVibeRadar();
  const [pendingHiddenCornerId, setPendingHiddenCornerId] = useState<string | null>(
    null
  );

  const handleExploreEmotions = () => {
    if (detailPlace) {
      closePlaceDetail();
    }
    if (activeSection !== 'explore') {
      navigateToSection('explore');
    }
    window.setTimeout(() => {
      const target = document.getElementById('mood-garden');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleFindNearMe = () => {
    if (detailPlace) {
      closePlaceDetail();
    }
    if (activeSection !== 'explore') {
      navigateToSection('explore');
    }
    window.setTimeout(() => {
      const target = document.getElementById('nearby-discovery');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    vibeRadar.discoverAroundMe();
  };

  const handleFilterFromHero = (emotion: EmotionCategory) => {
    setSelectedEmotion(emotion);
    handleExploreEmotions();
  };

  const handleLocateOnMap = (placeId: string) => {
    setMapActivePlaceId(placeId);
    setMapViewMode('map');
    navigateToSection('map');
  };

  const handleOpenHiddenCorner = (cornerId: string) => {
    setPendingHiddenCornerId(cornerId);
    navigateToSection('hidden-corners');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#0E231B] text-[#F5EFE2]">
        <CustomCursor />
        <TopNav
          activeSection={activeSection}
          hasActiveDetail={Boolean(detailPlace)}
          onNavigate={navigateToSection}
          onOpenMethodology={() => setIsMethodologyOpen(true)}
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
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeSection === 'explore' && (
                  <>
                    <ObservatoryHero
                      summary={globalSummary}
                      onExploreEmotions={handleExploreEmotions}
                      onFindNearMe={handleFindNearMe}
                      onFilterByEmotion={handleFilterFromHero}
                      onOpenHiddenGems={() => navigateToSection('hidden-corners')}
                    />
                    <div
                      id="mood-garden"
                      className="mx-auto max-w-[1360px] px-4 pt-12 pb-6 sm:px-6 lg:px-8 scroll-mt-20"
                    >
                      <MoodBubbleGarden
                        allPlaces={allPlaces}
                        selectedEmotion={selectedEmotion}
                        onSelectEmotion={setSelectedEmotion}
                        onInspectPlace={openPlaceDetail}
                      />
                    </div>
                    <HiddenGemsShowcase
                      onOpenHiddenCorner={handleOpenHiddenCorner}
                      onOpenPlaceDossier={openPlaceDetail}
                      onExploreAllHiddenGems={() => navigateToSection('hidden-corners')}
                    />
                    <NearbyDiscoverySection
                      radar={vibeRadar}
                      selectedMood={selectedEmotion}
                      onOpenFullVibeRadar={() => navigateToSection('viberadar')}
                    />
                    <AutoDiscoveryGallery
                      onOpenHiddenCorner={handleOpenHiddenCorner}
                      onOpenPlaceDossier={openPlaceDetail}
                    />
                    <ExplorePlacesSection
                      allPlaces={allPlaces}
                      places={filteredPlaces}
                      totalCount={allPlaces.length}
                      summary={observatorySummary}
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                      selectedCategory={selectedCategory}
                      onCategoryChange={setSelectedCategory}
                      selectedEmotion={selectedEmotion}
                      onEmotionChange={setSelectedEmotion}
                      sentimentFilter={sentimentFilter}
                      onSentimentFilterChange={setSentimentFilter}
                      sortBy={sortBy}
                      onSortChange={setSortBy}
                      onResetFilters={resetFilters}
                      onSelectPlace={openPlaceDetail}
                      onShareForPlace={openShareForPlace}
                      onLocateOnMap={handleLocateOnMap}
                      onOpenHiddenCorners={() => navigateToSection('hidden-corners')}
                      onOpenVibeRadar={() => navigateToSection('viberadar')}
                    />
                  </>
                )}

                {activeSection === 'map' && (
                  <ExperienceMapSection
                    places={filteredPlaces}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    selectedEmotion={selectedEmotion}
                    onEmotionChange={setSelectedEmotion}
                    activePlaceId={mapActivePlaceId}
                    onSelectPlaceOnMap={setMapActivePlaceId}
                    mapViewMode={mapViewMode}
                    onViewModeChange={setMapViewMode}
                    onOpenDetail={openPlaceDetail}
                    onShareForPlace={openShareForPlace}
                  />
                )}

                {activeSection === 'visualize' && (
                  <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
                    <MoodConstellation
                      places={allPlaces}
                      activeEmotion={selectedEmotion}
                      onSelectEmotion={setSelectedEmotion}
                      onSelectPlace={openPlaceDetail}
                      onLocateOnMap={handleLocateOnMap}
                    />
                    <EmotionalIntelligencePanel
                      places={filteredPlaces}
                      summary={observatorySummary}
                      activeEmotion={selectedEmotion}
                      onSelectEmotion={setSelectedEmotion}
                      onSelectPlace={openPlaceDetail}
                      onLocateOnMap={handleLocateOnMap}
                    />
                  </div>
                )}

                {activeSection === 'viberadar' && <VibeRadarSection radar={vibeRadar} />}

                {activeSection === 'hidden-corners' && (
                  <HiddenCornersSection
                    initialCornerId={pendingHiddenCornerId}
                    onConsumeInitialCorner={() => setPendingHiddenCornerId(null)}
                  />
                )}

                {activeSection === 'share' && (
                  <ShareExperienceSection
                    places={allPlaces}
                    presetPlaceId={sharePresetPlaceId}
                    onSubmitExperience={submitExperience}
                    onInspectPlace={openPlaceDetail}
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
                onClick={() => navigateToSection('explore')}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                Explore
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('viberadar')}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                VibeRadar
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('hidden-corners')}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                Hidden Corners
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('map')}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                Experience Map
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('visualize')}
                className="hover:text-[#F5EFE2] transition-colors"
              >
                Visualizations
              </button>
              <button
                type="button"
                onClick={() => openShareForPlace()}
                className="hover:text-[#D8FF4B] transition-colors"
              >
                Share Experience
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
}

export default App;
