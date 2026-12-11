import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useHiddenCorners } from '../../hooks/useHiddenCorners';
import { useVibeRadar } from '../../hooks/useVibeRadar';
import {
  EmotionCategory,
  ExplorePageNumber,
  ObservatoryAggregateSummary,
  PlaceRecord,
} from '../../types/place';
import {
  ExploreFooterPager,
  ExploreProgressHeader,
} from './ExplorePaginationBar';
import { AroundYouPage } from './pages/AroundYouPage';
import { ExploreByCategoryPage } from './pages/ExploreByCategoryPage';
import { ExploreByVibePage } from './pages/ExploreByVibePage';
import { HiddenCornersPage } from './pages/HiddenCornersPage';
import { TrendingDiscoveriesPage } from './pages/TrendingDiscoveriesPage';

interface ExplorePaginatedHubProps {
  currentPage: ExplorePageNumber;
  onChangePage: (page: ExplorePageNumber) => void;
  allPlaces: PlaceRecord[];
  summary: ObservatoryAggregateSummary;
  selectedEmotion: EmotionCategory | 'All';
  onSelectEmotion: (emotion: EmotionCategory | 'All') => void;
  savedAtlasIds: string[];
  onToggleSaveAtlasPlace: (placeId: string) => void;
  mapActivePlaceId: string | null;
  mapViewMode: 'map' | 'list';
  onMapViewModeChange: (mode: 'map' | 'list') => void;
  vibeRadar: ReturnType<typeof useVibeRadar>;
  hiddenCorners: ReturnType<typeof useHiddenCorners>;
  pendingCornerId: string | null;
  onConsumePendingCorner: () => void;
  onInspectPlace: (placeId: string) => void;
  onInspectCornerFromOtherPage: (cornerId: string) => void;
  onShareForPlace: (placeId: string) => void;
  onLocateOnMap: (placeId: string) => void;
  onOpenSaved: () => void;
}

export function ExplorePaginatedHub({
  currentPage,
  onChangePage,
  allPlaces,
  summary,
  selectedEmotion,
  onSelectEmotion,
  savedAtlasIds,
  onToggleSaveAtlasPlace,
  mapActivePlaceId,
  mapViewMode,
  onMapViewModeChange,
  vibeRadar,
  hiddenCorners,
  pendingCornerId,
  onConsumePendingCorner,
  onInspectPlace,
  onInspectCornerFromOtherPage,
  onShareForPlace,
  onLocateOnMap,
  onOpenSaved,
}: ExplorePaginatedHubProps) {
  const prefersReduced = useReducedMotion();

  const handleSelectPage = (page: ExplorePageNumber) => {
    onChangePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-[78vh] flex flex-col">
      <ExploreProgressHeader
        currentPage={currentPage}
        onSelectPage={handleSelectPage}
      />

      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={`explore-page-${currentPage}`}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentPage === 1 && (
              <ExploreByVibePage
                allPlaces={allPlaces}
                allCorners={hiddenCorners.allCorners}
                selectedEmotion={selectedEmotion}
                onSelectEmotion={onSelectEmotion}
                savedAtlasIds={savedAtlasIds}
                onToggleSaveAtlasPlace={onToggleSaveAtlasPlace}
                savedCornerIds={hiddenCorners.savedIds}
                onToggleSaveCorner={hiddenCorners.toggleSaveCorner}
                onInspectPlace={onInspectPlace}
                onInspectCorner={onInspectCornerFromOtherPage}
                onLocateOnMap={onLocateOnMap}
              />
            )}

            {currentPage === 2 && <AroundYouPage radar={vibeRadar} />}

            {currentPage === 3 && (
              <HiddenCornersPage
                cornersState={hiddenCorners}
                initialCornerId={pendingCornerId}
                onConsumeInitialCorner={onConsumePendingCorner}
              />
            )}

            {currentPage === 4 && (
              <ExploreByCategoryPage
                allPlaces={allPlaces}
                allCorners={hiddenCorners.allCorners}
                savedAtlasIds={savedAtlasIds}
                onToggleSaveAtlasPlace={onToggleSaveAtlasPlace}
                savedCornerIds={hiddenCorners.savedIds}
                onToggleSaveCorner={hiddenCorners.toggleSaveCorner}
                mapActivePlaceId={mapActivePlaceId}
                mapViewMode={mapViewMode}
                onViewModeChange={onMapViewModeChange}
                onInspectPlace={onInspectPlace}
                onInspectCorner={onInspectCornerFromOtherPage}
                onShareForPlace={onShareForPlace}
                onLocateOnMap={onLocateOnMap}
              />
            )}

            {currentPage === 5 && (
              <TrendingDiscoveriesPage
                allPlaces={allPlaces}
                allCorners={hiddenCorners.allCorners}
                summary={summary}
                savedAtlasIds={savedAtlasIds}
                onToggleSaveAtlasPlace={onToggleSaveAtlasPlace}
                savedCornerIds={hiddenCorners.savedIds}
                onToggleSaveCorner={hiddenCorners.toggleSaveCorner}
                onInspectPlace={onInspectPlace}
                onInspectCorner={onInspectCornerFromOtherPage}
                onLocateOnMap={onLocateOnMap}
                onShareForPlace={onShareForPlace}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <ExploreFooterPager
        currentPage={currentPage}
        onSelectPage={handleSelectPage}
        onOpenSaved={onOpenSaved}
      />
    </div>
  );
}
