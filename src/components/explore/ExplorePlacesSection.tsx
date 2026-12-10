import { Compass } from 'lucide-react';
import {
  EmotionCategory,
  ObservatoryAggregateSummary,
  PlaceCategory,
  PlaceRecord,
  SortOption,
} from '../../types/place';
import { EmotionalIntelligencePanel } from '../charts/EmotionalIntelligencePanel';
import { MoodBubbleGarden } from './MoodBubbleGarden';
import { MoodConstellation } from './MoodConstellation';
import { PlaceCard } from './PlaceCard';
import { SearchAndFilterBar } from './SearchAndFilterBar';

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
}: ExplorePlacesSectionProps) {
  return (
    <section
      id="explore-atlas"
      className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#B8B2D8] uppercase">
            Emotional Atlas Directory
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5EFE6] sm:text-3xl">
            Explore Places
          </h2>
        </div>
        <p className="text-sm text-[#B8B2D8] max-w-md">
          Search across West Bengal landmarks by emotion, city, or place type to uncover
          how built environments shape human feeling.
        </p>
      </div>

      <MoodBubbleGarden
        allPlaces={allPlaces}
        selectedEmotion={selectedEmotion}
        onSelectEmotion={onEmotionChange}
        onInspectPlace={onSelectPlace}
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
        <div className="mt-8 flex flex-col items-center justify-center border border-[#F5EFE6]/12 bg-[#10172B] px-6 py-16 text-center">
          <Compass className="h-9 w-9 text-[#B8B2D8]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-medium text-[#F5EFE6]">
            No matching places found
          </h3>
          <p className="mt-1 max-w-md text-sm text-[#B8B2D8]">
            Try searching another city or landmark, or clear the active emotional and
            category filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-md bg-[#5CE1E6] px-4 py-2 text-sm font-semibold text-[#090D1A] hover:bg-[#7ce9ed] transition-colors"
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

      <EmotionalIntelligencePanel
        places={places}
        summary={summary}
        activeEmotion={selectedEmotion}
        onSelectEmotion={onEmotionChange}
        onSelectPlace={onSelectPlace}
        onLocateOnMap={onLocateOnMap}
      />
    </section>
  );
}
