import { lazy, Suspense } from 'react';
import { Compass } from 'lucide-react';
import {
  EmotionCategory,
  ObservatoryAggregateSummary,
  PlaceCategory,
  PlaceRecord,
  SortOption,
} from '../../types/place';
import { DiscoveryUniverse } from './DiscoveryUniverse';
import { MoodConstellation } from './MoodConstellation';
import { PlaceCard } from './PlaceCard';
import { SearchAndFilterBar } from './SearchAndFilterBar';

const EmotionalIntelligencePanel = lazy(() =>
  import('../charts/EmotionalIntelligencePanel').then((m) => ({
    default: m.EmotionalIntelligencePanel,
  }))
);

interface ExplorePlacesSectionProps {
  allPlaces: PlaceRecord[];
  places: PlaceRecord[];
  totalCount: number;
  summary: ObservatoryAggregateSummary;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: PlaceCategory | 'All';
  onCategoryChange: (category: PlaceCategory | 'All') => void;
  selectedEmotion: EmotionCategory | 'All';
  onEmotionChange: (emotion: EmotionCategory | 'All') => void;
  sentimentFilter: 'all' | 'restorative' | 'mixed' | 'tense';
  onSentimentFilterChange: (tier: 'all' | 'restorative' | 'mixed' | 'tense') => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onSelectPlace: (placeId: string) => void;
  onShareForPlace: (placeId: string) => void;
  onLocateOnMap: (placeId: string) => void;
  onOpenHiddenCorners?: () => void;
  onOpenVibeRadar?: () => void;
}

export function ExplorePlacesSection({
  allPlaces,
  places,
  totalCount,
  summary,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedEmotion,
  onEmotionChange,
  sentimentFilter,
  onSentimentFilterChange,
  sortBy,
  onSortChange,
  onResetFilters,
  onSelectPlace,
  onShareForPlace,
  onLocateOnMap,
  onOpenHiddenCorners,
  onOpenVibeRadar,
}: ExplorePlacesSectionProps) {
  return (
    <section
      id="explore-atlas"
      className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] font-medium tracking-[0.22em] text-[#D8FF4B] uppercase">
            Emotional Atlas Directory · 05
          </p>
          <h2 className="mt-1 font-display text-2xl font-normal text-[#F5EFE2] sm:text-3xl">
            Explore Places Across West Bengal
          </h2>
        </div>
        <p className="text-sm text-[#C6B7E2] max-w-md">
          Filter landmarks by emotion, city, or place type to uncover how built
          environments shape human feeling.
        </p>
      </div>

      <DiscoveryUniverse
        places={allPlaces}
        onSelectPlace={onSelectPlace}
        onOpenHiddenCorners={onOpenHiddenCorners}
        onOpenVibeRadar={onOpenVibeRadar}
      />

      <SearchAndFilterBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
        selectedEmotion={selectedEmotion}
        onEmotionChange={onEmotionChange}
        sentimentFilter={sentimentFilter}
        onSentimentFilterChange={onSentimentFilterChange}
        sortBy={sortBy}
        onSortChange={onSortChange}
        resultCount={places.length}
        totalCount={totalCount}
        onReset={onResetFilters}
      />

      {places.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center border border-[#F5EFE2]/12 bg-[#143025] px-6 py-16 text-center">
          <Compass className="h-9 w-9 text-[#C6B7E2]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-medium text-[#F5EFE2]">
            No matching places found
          </h3>
          <p className="mt-1 max-w-md text-sm text-[#C6B7E2]">
            Try searching another city or landmark, or clear the active emotional and
            category filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-md bg-[#D8FF4B] px-4 py-2 text-sm font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {places.map((place, idx) => (
            <PlaceCard
              key={place.id}
              place={place}
              index={idx}
              onViewExperience={onSelectPlace}
              onShareForPlace={onShareForPlace}
            />
          ))}
        </div>
      )}

      <MoodConstellation
        places={allPlaces}
        activeEmotion={selectedEmotion}
        onSelectEmotion={onEmotionChange}
        onSelectPlace={onSelectPlace}
        onLocateOnMap={onLocateOnMap}
      />

      <Suspense fallback={null}>
        <EmotionalIntelligencePanel
          places={places}
          summary={summary}
          activeEmotion={selectedEmotion}
          onSelectEmotion={onEmotionChange}
          onSelectPlace={onSelectPlace}
          onLocateOnMap={onLocateOnMap}
        />
      </Suspense>
    </section>
  );
}
