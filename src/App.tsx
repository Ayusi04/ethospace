import { AnimatePresence, motion } from 'framer-motion';
import { LocationDetailView } from './components/detail/LocationDetailView';
import { ExplorePlacesSection } from './components/explore/ExplorePlacesSection';
import { ObservatoryHero } from './components/layout/ObservatoryHero';
import { TopNav } from './components/layout/TopNav';
import { ExperienceMapSection } from './components/map/ExperienceMapSection';
import { MethodologyModal } from './components/modals/MethodologyModal';
import { usePlaceExplorer } from './hooks/usePlaceExplorer';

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
    resetFilters,
    isMethodologyOpen,
    setIsMethodologyOpen,
  } = usePlaceExplorer();

  const handleScrollToPatterns = () => {
    if (detailPlace) {
      closePlaceDetail();
    }
    if (activeSection !== 'explore') {
      navigateToSection('explore');
    }
    window.setTimeout(() => {
      const target = document.getElementById('emotional-patterns');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  const handleLocateOnMap = (placeId: string) => {
    setMapActivePlaceId(placeId);
    setMapViewMode('map');
    navigateToSection('map');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07090E] text-[#F1F5F9]">
      <TopNav
        activeSection={activeSection}
        hasActiveDetail={Boolean(detailPlace)}
        onNavigate={navigateToSection}
        onScrollToPatterns={handleScrollToPatterns}
        onOpenMethodology={() => setIsMethodologyOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {detailPlace ? (
            <LocationDetailView
              key={detailPlace.id}
              place={detailPlace}
              onBack={closePlaceDetail}
              onOpenOnMap={handleLocateOnMap}
            />
          ) : (
            <motion.div
              key={activeSection}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ObservatoryHero
                summary={globalSummary}
                activeSection={activeSection}
                onSelectSection={navigateToSection}
              />

              {activeSection === 'explore' ? (
                <ExplorePlacesSection
                  places={filteredPlaces}
                  totalCount={allPlaces.length}
                  summary={observatorySummary}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  sentimentFilter={sentimentFilter}
                  onSentimentFilterChange={setSentimentFilter}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  onResetFilters={resetFilters}
                  onSelectPlace={openPlaceDetail}
                />
              ) : (
                <ExperienceMapSection
                  places={filteredPlaces}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  activePlaceId={mapActivePlaceId}
                  onSelectPlaceOnMap={setMapActivePlaceId}
                  mapViewMode={mapViewMode}
                  onViewModeChange={setMapViewMode}
                  onOpenDetail={openPlaceDetail}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-16 border-t border-slate-800/80 bg-[#07090E]">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            ETHOSPACE — Emotion of a Place · Demonstration dataset across West Bengal
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigateToSection('explore')}
              className="hover:text-slate-200 transition-colors"
            >
              Explore Places
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('map')}
              className="hover:text-slate-200 transition-colors"
            >
              Experience Map
            </button>
            <button
              type="button"
              onClick={() => setIsMethodologyOpen(true)}
              className="hover:text-slate-200 transition-colors"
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
  );
}

export default App;
