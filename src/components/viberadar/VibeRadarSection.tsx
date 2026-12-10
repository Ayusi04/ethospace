import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Loader2, Navigation, Radar } from 'lucide-react';
import { useVibeRadar } from '../../hooks/useVibeRadar';
import { SurpriseRecommendationCard } from './SurpriseRecommendationCard';
import { VibeCollectionDrawer } from './VibeCollectionDrawer';
import { VibeRadarCard } from './VibeRadarCard';
import { VibeRadarControls } from './VibeRadarControls';
import { VibeRadarDetailModal } from './VibeRadarDetailModal';
import { VibeRadarMap } from './VibeRadarMap';

export function VibeRadarSection() {
  const {
    anchor,
    locationState,
    locationError,
    manualQuery,
    setManualQuery,
    discoverAroundMe,
    searchManualLocation,
    selectRegionalAnchor,
    selectedVibes,
    toggleVibe,
    clearVibes,
    radiusKm,
    isCustomRadius,
    updateRadius,
    selectedCategories,
    toggleCategory,
    preferences,
    togglePreference,
    resetAllFilters,
    viewMode,
    setViewMode,
    filteredPlaces,
    isDiscovering,
    discoveryWarning,
    discoveryError,
    activePlaceId,
    setActivePlaceId,
    detailPlace,
    setDetailPlaceId,
    surpriseResult,
    setSurpriseResult,
    triggerSurpriseMe,
    collection,
    savedIds,
    toggleSavePlace,
    removeCollectionItem,
    isCollectionOpen,
    setIsCollectionOpen,
  } = useVibeRadar();

  return (
    <div>
      <VibeRadarControls
        anchor={anchor}
        locationState={locationState}
        locationError={locationError}
        manualQuery={manualQuery}
        onManualQueryChange={setManualQuery}
        onDiscoverAroundMe={discoverAroundMe}
        onSearchManualLocation={searchManualLocation}
        onSelectRegionalAnchor={selectRegionalAnchor}
        selectedVibes={selectedVibes}
        onToggleVibe={toggleVibe}
        onClearVibes={clearVibes}
        radiusKm={radiusKm}
        isCustomRadius={isCustomRadius}
        onUpdateRadius={updateRadius}
        selectedCategories={selectedCategories}
        onToggleCategory={toggleCategory}
        preferences={preferences}
        onTogglePreference={togglePreference}
        filteredCount={filteredPlaces.length}
        isDiscovering={isDiscovering}
        onTriggerSurprise={triggerSurpriseMe}
        collectionCount={collection.length}
        onOpenCollection={() => setIsCollectionOpen(true)}
      />

      <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Initial Pre-Scan State */}
        {!anchor && locationState !== 'locating' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-[#FBF7F0]/12 bg-[#1D162B] px-6 py-12 text-center space-y-4"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#F7D97E]/45 bg-[#130E1E] text-[#F7D97E]">
              <Radar className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="mx-auto max-w-lg space-y-2">
              <h2 className="font-display text-2xl font-semibold text-[#FBF7F0]">
                Ready to scan around you
              </h2>
              <p className="text-sm leading-relaxed text-[#C7B8E8]">
                Click <strong className="text-[#FBF7F0]">Discover Around Me</strong>{' '}
                above to request a one-time browser location check, or search any
                neighbourhood manually to map nearby cafés, bookstores, gardens,
                libraries, and galleries within your chosen radius.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={discoverAroundMe}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#F7D97E] px-5 py-2 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] transition-colors"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>Discover Around Me</span>
              </button>
              <button
                type="button"
                onClick={() => selectRegionalAnchor('kolkata-south')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-4 py-2 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E] transition-colors"
              >
                <Compass className="h-4 w-4 text-[#FF6B5A]" aria-hidden="true" />
                <span>Try South Kolkata Anchor</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Animated Radar Scanning Loading State */}
        {(locationState === 'locating' || isDiscovering) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            role="status"
            className="flex flex-col items-center justify-center border border-[#F7D97E]/30 bg-[#1D162B] px-6 py-12 text-center space-y-4"
          >
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-[#F7D97E]/45 bg-[#130E1E] overflow-hidden">
              <div className="radar-sweep-beam absolute inset-0 rounded-full" />
              <div className="h-14 w-14 rounded-full border border-[#F7D97E]/30" />
              <Loader2 className="relative h-6 w-6 animate-spin text-[#F7D97E]" aria-hidden="true" />
            </div>
            <p className="font-display text-lg font-medium text-[#FBF7F0]">
              {locationState === 'locating'
                ? 'Requesting current coordinates...'
                : `Scanning OpenStreetMap within ${radiusKm} km...`}
            </p>
            <p className="text-xs text-[#C7B8E8] max-w-md">
              Looking for cafés, bakeries, bookstores, libraries, gardens, and art
              spaces without storing your location.
            </p>
          </motion.div>
        )}

        {/* Warnings / Errors */}
        {discoveryWarning && (
          <div className="border border-[#F6AE8D]/40 bg-[#F6AE8D]/10 px-4 py-3 text-xs text-[#FBF7F0]">
            {discoveryWarning}
          </div>
        )}

        {discoveryError && (
          <div
            role="alert"
            className="border border-[#FF6B5A]/45 bg-[#FF6B5A]/12 px-4 py-3 text-xs text-[#FBF7F0]"
          >
            {discoveryError}
          </div>
        )}

        {/* Surprise Me Result Card */}
        <AnimatePresence>
          {anchor && surpriseResult && (
            <SurpriseRecommendationCard
              place={surpriseResult.place}
              reason={surpriseResult.reason}
              anchorCoordinates={anchor.coordinates}
              isSaved={savedIds.includes(surpriseResult.place.id)}
              onToggleSave={toggleSavePlace}
              onOpenDetail={setDetailPlaceId}
              onPickAnother={triggerSurpriseMe}
              onDismiss={() => setSurpriseResult(null)}
            />
          )}
        </AnimatePresence>

        {/* Active Discovery Results */}
        {anchor && !isDiscovering && locationState !== 'locating' && (
          <>
            {filteredPlaces.length === 0 ? (
              <div className="flex flex-col items-center justify-center border border-[#FBF7F0]/12 bg-[#1D162B] px-6 py-14 text-center space-y-3">
                <Compass className="h-9 w-9 text-[#C7B8E8]" aria-hidden="true" />
                <h3 className="font-display text-lg font-medium text-[#FBF7F0]">
                  No verified places matched inside {radiusKm} km
                </h3>
                <p className="max-w-md text-xs leading-relaxed text-[#C7B8E8]">
                  Try expanding the Vibe Radius to {Math.min(10, radiusKm + 3)} km,
                  adjusting selected vibes, or clearing category and preference filters.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  {radiusKm < 10 && (
                    <button
                      type="button"
                      onClick={() => updateRadius(10, false)}
                      className="rounded-md bg-[#F7D97E] px-4 py-2 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c]"
                    >
                      Expand to 10 km
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-4 py-2 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E]"
                  >
                    Reset Vibes &amp; Filters
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div id="viberadar-map-anchor" className="scroll-mt-20">
                  <VibeRadarMap
                    anchor={anchor}
                    radiusKm={radiusKm}
                    places={filteredPlaces}
                    activePlaceId={activePlaceId}
                    onSelectPlace={setActivePlaceId}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    savedIds={savedIds}
                    onToggleSave={toggleSavePlace}
                    onOpenDetail={setDetailPlaceId}
                  />
                </div>

                {viewMode === 'map' && (
                  <section className="space-y-5 pt-2">
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#FBF7F0]/10 pb-3">
                      <div>
                        <p className="text-xs font-medium tracking-widest text-[#C7B8E8] uppercase">
                          Distance &amp; Vibe Ranked
                        </p>
                        <h2 className="mt-1 font-display text-xl font-semibold text-[#FBF7F0]">
                          Nearby Places Matching Your Mood ({filteredPlaces.length})
                        </h2>
                      </div>
                      <p className="text-xs text-[#C7B8E8]">
                        Ranked strictly by distance, OpenStreetMap category &amp; verified tags
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {filteredPlaces.map((place, idx) => (
                        <VibeRadarCard
                          key={place.id}
                          place={place}
                          anchorCoordinates={anchor.coordinates}
                          isSaved={savedIds.includes(place.id)}
                          index={idx}
                          onToggleSave={toggleSavePlace}
                          onOpenDetail={setDetailPlaceId}
                          onLocateOnMap={(id) => {
                            setActivePlaceId(id);
                            document
                              .getElementById('viberadar-map-anchor')
                              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </>
        )}
      </div>

      <VibeRadarDetailModal
        place={detailPlace}
        anchorCoordinates={anchor?.coordinates ?? null}
        isSaved={detailPlace ? savedIds.includes(detailPlace.id) : false}
        onToggleSave={toggleSavePlace}
        onClose={() => setDetailPlaceId(null)}
      />

      <VibeCollectionDrawer
        isOpen={isCollectionOpen}
        collection={collection}
        onClose={() => setIsCollectionOpen(false)}
        onRemove={removeCollectionItem}
      />
    </div>
  );
}
