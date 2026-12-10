import { Compass } from 'lucide-react';
import {
  ObservatoryAggregateSummary,
  PlaceCategory,
  PlaceRecord,
  SortOption,
} from '../../types/place';
import { EmotionalIntelligencePanel } from '../charts/EmotionalIntelligencePanel';
import { PlaceCard } from './PlaceCard';
import { SearchAndFilterBar } from './SearchAndFilterBar';

interface ExplorePlacesSectionProps {
  places: PlaceRecord[];
  totalCount: number;
  summary: ObservatoryAggregateSummary;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: PlaceCategory | 'All';
  onCategoryChange: (category: PlaceCategory | 'All') => void;
  sentimentFilter: 'all' | 'restorative' | 'mixed' | 'tense';
  onSentimentFilterChange: (tier: 'all' | 'restorative' | 'mixed' | 'tense') => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onSelectPlace: (placeId: string) => void;
}

export function ExplorePlacesSection({
  places,
  totalCount,
  summary,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sentimentFilter,
  onSentimentFilterChange,
  sortBy,
  onSortChange,
  onResetFilters,
  onSelectPlace,
}: ExplorePlacesSectionProps) {
  return (
    <section className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-50">
            Explore Places
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Compare how public spaces across West Bengal feel across emotional tone,
            accessibility, and built infrastructure.
          </p>
        </div>
      </div>

      <SearchAndFilterBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
        sentimentFilter={sentimentFilter}
        onSentimentFilterChange={onSentimentFilterChange}
        sortBy={sortBy}
        onSortChange={onSortChange}
        resultCount={places.length}
        totalCount={totalCount}
        onReset={onResetFilters}
      />

      {places.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-800/90 bg-[#0D121D] px-6 py-16 text-center">
          <Compass className="h-9 w-9 text-slate-500" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-medium text-slate-100">
            No matching places found
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Try searching another West Bengal city or landmark, or reset the active
            category and emotional filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400 transition-colors"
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
            />
          ))}
        </div>
      )}

      <EmotionalIntelligencePanel
        places={places}
        summary={summary}
        onSelectPlace={onSelectPlace}
      />
    </section>
  );
}
