import { AnimatePresence, motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { useEffect } from 'react';
import { useHiddenCorners } from '../../hooks/useHiddenCorners';
import { CommunityCornerForm } from './CommunityCornerForm';
import { DiscoveryCategoriesGrid } from './DiscoveryCategoriesGrid';
import { EmotionSearchPanel } from './EmotionSearchPanel';
import { HiddenCornerCard } from './HiddenCornerCard';
import { HiddenCornerDetailView } from './HiddenCornerDetailView';
import { HiddenCornersHero } from './HiddenCornersHero';
import { HiddenCornersMap } from './HiddenCornersMap';
import { MyHiddenPlacesView } from './MyHiddenPlacesView';
import { PolaroidGalleryRail } from './PolaroidGalleryRail';

interface HiddenCornersSectionProps {
  cornersState: ReturnType<typeof useHiddenCorners>;
  initialCornerId?: string | null;
  onConsumeInitialCorner?: () => void;
}

export function HiddenCornersSection({
  cornersState,
  initialCornerId,
  onConsumeInitialCorner,
}: HiddenCornersSectionProps) {
  const {
    subTab,
    setSubTab,
    citySearchInput,
    setCitySearchInput,
    emotionQuery,
    setEmotionQuery,
    selectedCategory,
    setSelectedCategory,
    viewMode,
    setViewMode,
    allCorners,
    matchedResults,
    displayedCorners,
    savedCorners,
    savedIds,
    toggleSaveCorner,
    mapCenter,
    activeMapCornerId,
    setActiveMapCornerId,
    detailCorner,
    setDetailCornerId,
    isSearchingOsm,
    isLocatingNearby,
    detectedLocationLabel,
    nearbyPermissionHelp,
    canRetryNearby,
    distanceKmById,
    discoveryStatusMessage,
    discoveryError,
    searchCityOrNeighbourhood,
    exploreNearby,
    clearNearbyFilter,
    submitCommunityCorner,
    submitCafeExperience,
    clearHiddenCornerFilters,
  } = cornersState;

  useEffect(() => {
    if (initialCornerId) {
      setDetailCornerId(initialCornerId);
      onConsumeInitialCorner?.();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [initialCornerId, onConsumeInitialCorner, setDetailCornerId]);

  const matchedTraitsById = matchedResults.reduce<Record<string, string[]>>(
    (acc, item) => {
      acc[item.place.id] = item.matchedTraits;
      return acc;
    },
    {}
  );

  const handleOpenDetail = (placeId: string) => {
    setDetailCornerId(placeId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (detailCorner) {
    return (
      <HiddenCornerDetailView
        place={detailCorner}
        isSaved={savedIds.includes(detailCorner.id)}
        onToggleSave={toggleSaveCorner}
        onBack={() => setDetailCornerId(null)}
        onAddExperience={submitCafeExperience}
      />
    );
  }

  return (
    <div>
      <HiddenCornersHero
        subTab={subTab}
        onSelectSubTab={setSubTab}
        savedCount={savedCorners.length}
        featuredCorners={allCorners}
        citySearchInput={citySearchInput}
        onCitySearchInputChange={setCitySearchInput}
        onSubmitCitySearch={searchCityOrNeighbourhood}
        onExploreNearby={exploreNearby}
        isSearchingOsm={isSearchingOsm}
        isLocatingNearby={isLocatingNearby}
        detectedLocationLabel={detectedLocationLabel}
        permissionHelp={nearbyPermissionHelp}
        canRetryNearby={canRetryNearby}
        onClearNearbyFilter={clearNearbyFilter}
        statusMessage={discoveryStatusMessage}
        errorMessage={discoveryError}
        onOpenCorner={handleOpenDetail}
      />

      <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        <AnimatePresence mode="wait">
          {subTab === 'discover' && (
            <motion.div
              key="discover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-10"
            >
              <PolaroidGalleryRail
                corners={allCorners}
                onOpenDetail={handleOpenDetail}
              />

              <DiscoveryCategoriesGrid
                allCorners={allCorners}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />

              <EmotionSearchPanel
                emotionQuery={emotionQuery}
                onEmotionQueryChange={setEmotionQuery}
                matchCount={displayedCorners.length}
              />

              {displayedCorners.length === 0 ? (
                <div className="flex flex-col items-center justify-center border border-[#F5EFE2]/12 bg-[#143025] px-6 py-14 text-center">
                  <Compass className="h-9 w-9 text-[#C6B7E2]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-lg font-medium text-[#F5EFE2]">
                    No hidden corners matched those cues
                  </h3>
                  <p className="mt-1 max-w-md text-sm text-[#C6B7E2]">
                    Try another emotional description, switch category, or clear active
                    filters.
                  </p>
                  <button
                    type="button"
                    onClick={clearHiddenCornerFilters}
                    className="mt-5 rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <>
                  <div id="hc-map-anchor" className="scroll-mt-20">
                    <HiddenCornersMap
                      places={displayedCorners}
                      matchedTraitsById={matchedTraitsById}
                      center={mapCenter}
                      activePlaceId={activeMapCornerId}
                      onSelectPlace={setActiveMapCornerId}
                      viewMode={viewMode}
                      onViewModeChange={setViewMode}
                      savedIds={savedIds}
                      onToggleSave={toggleSaveCorner}
                      onOpenDetail={handleOpenDetail}
                    />
                  </div>

                  {viewMode === 'map' && (
                    <section className="space-y-5 pt-2">
                      <div className="flex items-end justify-between border-b border-[#F5EFE2]/10 pb-3">
                        <div>
                          <p className="text-xs font-medium tracking-widest text-[#C6B7E2] uppercase">
                            Curated &amp; Discovered Listings
                          </p>
                          <h3 className="mt-1 font-display text-xl font-semibold text-[#F5EFE2]">
                            All Matching Corners ({displayedCorners.length})
                          </h3>
                        </div>
                      </div>

                      <AnimatePresence mode="popLayout">
                        <motion.div
                          key={`${selectedCategory}-${emotionQuery}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
                        >
                          {displayedCorners.map((place, idx) => (
                            <HiddenCornerCard
                              key={place.id}
                              place={place}
                              matchedTraits={matchedTraitsById[place.id]}
                              distanceKm={distanceKmById[place.id]}
                              isSaved={savedIds.includes(place.id)}
                              index={idx}
                              onToggleSave={toggleSaveCorner}
                              onOpenDetail={handleOpenDetail}
                              onLocateOnMap={(id) => {
                                setActiveMapCornerId(id);
                                document
                                  .getElementById('hc-map-anchor')
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                            />
                          ))}
                        </motion.div>
                      </AnimatePresence>
                    </section>
                  )}
                </>
              )}
            </motion.div>
          )}

          {subTab === 'saved' && (
            <motion.div
              key="saved"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <MyHiddenPlacesView
                savedCorners={savedCorners}
                onToggleSave={toggleSaveCorner}
                onOpenDetail={handleOpenDetail}
                onBrowseCorners={() => setSubTab('discover')}
              />
            </motion.div>
          )}

          {subTab === 'suggest' && (
            <motion.div
              key="suggest"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <CommunityCornerForm
                onSubmitCorner={submitCommunityCorner}
                onOpenCorner={handleOpenDetail}
                onBackToDiscover={() => setSubTab('discover')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
