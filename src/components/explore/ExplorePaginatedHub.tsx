import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { lazy, Suspense } from 'react';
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

const AroundYouPage = lazy(() =>
  import('./pages/AroundYouPage').then((m) => ({ default: m.AroundYouPage }))
);
const ExploreByCategoryPage = lazy(() =>
  import('./pages/ExploreByCategoryPage').then((m) => ({
    default: m.ExploreByCategoryPage,
  }))
);
const ExploreByVibePage = lazy(() =>
  import('./pages/ExploreByVibePage').then((m) => ({
    default: m.ExploreByVibePage,
  }))
);
const HiddenCornersPage = lazy(() =>
  import('./pages/HiddenCornersPage').then((m) => ({
    default: m.HiddenCornersPage,
  }))
);
const TrendingDiscoveriesPage = lazy(() =>
  import('./pages/TrendingDiscoveriesPage').then((m) => ({
    default: m.TrendingDiscoveriesPage,
  }))
);

function ChapterLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[50vh] max-w-[1360px] items-center justify-center px-4 py-16 text-xs font-mono-tabular uppercase tracking-widest text-[#C6B7E2]"
    >
      <span className="inline-flex items-center gap-2.5">
        <Loader2 className="h-4 w-4 animate-spin text-[#D8FF4B]" aria-hidden="true" />
        <span>Loading chapter...</span>
      </span>
    </div>
  );
}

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
  isLoadingSupabase?: boolean;
  supabaseError?: string | null;
  onRetrySupabase?: () => void;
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
  isLoadingSupabase = false,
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

      {isLoadingSupabase && (
        <div
          role="status"
          aria-live="polite"
          className="mx-auto flex w-full max-w-[1360px] items-center gap-2 px-4 pt-4 text-xs text-[#C6B7E2] sm:px-6 lg:px-8"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D8FF4B]" aria-hidden="true" />
          <span>Loading live West Bengal destinations...</span>
        </div>
      )}

      <div className="flex-1">
        <Suspense fallback={<ChapterLoadingFallback />}>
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
        </Suspense>
      </div>

      <ExploreFooterPager
        currentPage={currentPage}
        onSelectPage={handleSelectPage}
        onOpenSaved={onOpenSaved}
      />
    </div>
  );
}
