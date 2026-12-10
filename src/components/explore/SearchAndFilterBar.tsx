import { Search, SlidersHorizontal, X } from 'lucide-react';
import { EMOTION_CATEGORIES, PLACE_CATEGORIES } from '../../data/westBengalPlaces';
import { EmotionCategory, PlaceCategory, SortOption } from '../../types/place';

interface SearchAndFilterBarProps {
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
  resultCount: number;
  totalCount: number;
  onReset: () => void;
}

export function SearchAndFilterBar({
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
  resultCount,
  totalCount,
  onReset,
}: SearchAndFilterBarProps) {
  const hasFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedEmotion !== 'All' ||
    sentimentFilter !== 'all';

  return (
    <div className="space-y-4 border border-[#F5EFE2]/12 bg-[#143025] p-4 sm:p-5">
      {/* Primary Search Input Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D8FF4B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Discover the feeling of a place..."
            aria-label="Search by city, location, place name, or emotion"
            className="w-full rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] py-3 pl-11 pr-10 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/60 focus:border-[#D8FF4B] focus:outline-none focus:ring-2 focus:ring-[#D8FF4B]/25"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm p-1 text-[#C6B7E2] hover:text-[#F5EFE2]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-2 rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] px-3 py-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#C6B7E2]" aria-hidden="true" />
            <label htmlFor="etho-sentiment-select" className="sr-only">
              Filter by emotional resonance tier
            </label>
            <select
              id="etho-sentiment-select"
              value={sentimentFilter}
              onChange={(e) =>
                onSentimentFilterChange(
                  e.target.value as 'all' | 'restorative' | 'mixed' | 'tense'
                )
              }
              className="bg-transparent text-xs font-medium text-[#F5EFE2] focus:outline-none"
            >
              <option value="all" className="bg-[#143025]">
                All Resonance Tiers
              </option>
              <option value="restorative" className="bg-[#143025]">
                ● Positive &amp; Restorative
              </option>
              <option value="mixed" className="bg-[#143025]">
                ◐ Mixed &amp; Dynamic
              </option>
              <option value="tense" className="bg-[#143025]">
                ▲ High Sensory Load
              </option>
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] px-3 py-2">
            <label htmlFor="etho-sort-select" className="sr-only">
              Sort locations
            </label>
            <select
              id="etho-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="bg-transparent text-xs font-medium text-[#F5EFE2] focus:outline-none"
            >
              <option value="pei-desc" className="bg-[#143025]">
                Sort: Highest Resonance (PEI)
              </option>
              <option value="pei-asc" className="bg-[#143025]">
                Sort: Highest Sensory Load
              </option>
              <option value="experiences-desc" className="bg-[#143025]">
                Sort: Most Reflections
              </option>
              <option value="name-asc" className="bg-[#143025]">
                Sort: Name (A–Z)
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* 7 Emotional Category Filters */}
      <div className="space-y-2 border-t border-[#F5EFE2]/10 pt-3.5">
        <p className="text-[11px] font-medium tracking-wider text-[#C6B7E2] uppercase">
          Filter by Emotional Tone
        </p>
        <div
          role="group"
          aria-label="Filter by emotional category"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => onEmotionChange('All')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B] ${
              selectedEmotion === 'All'
                ? 'border border-[#D8FF4B]/65 bg-[#D8FF4B]/15 text-[#D8FF4B]'
                : 'border border-[#F5EFE2]/12 bg-[#0E231B] text-[#C6B7E2] hover:border-[#F5EFE2]/30 hover:text-[#F5EFE2]'
            }`}
          >
            All Emotions
          </button>
          {EMOTION_CATEGORIES.map((emo) => {
            const active = selectedEmotion === emo.id;
            return (
              <button
                key={emo.id}
                type="button"
                onClick={() => onEmotionChange(emo.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B] ${
                  active
                    ? 'border border-[#F5EFE2]/60 bg-[#1B3D30] text-[#F5EFE2]'
                    : 'border border-[#F5EFE2]/12 bg-[#0E231B] text-[#C6B7E2] hover:border-[#F5EFE2]/30 hover:text-[#F5EFE2]'
                }`}
              >
                <span style={{ color: emo.hex }} aria-hidden="true">
                  {emo.glyph}
                </span>
                <span>{emo.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Place Type Filters & Count */}
      <div className="flex flex-col gap-3 border-t border-[#F5EFE2]/10 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter by place type"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-[#F5EFE2] text-[#0E231B]'
                : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            All Places
          </button>
          {PLACE_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === category
                  ? 'bg-[#F5EFE2] text-[#0E231B]'
                  : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-[#C6B7E2] shrink-0">
          <span className="font-mono-tabular">
            {resultCount} of {totalCount} places
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="text-[#D8FF4B] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
