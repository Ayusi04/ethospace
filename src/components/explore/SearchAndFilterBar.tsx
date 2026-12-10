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
    <div className="space-y-4 border border-[#FBF7F0]/12 bg-[#1D162B] p-4 sm:p-5">
      {/* Primary Search Input Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F7D97E]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Discover the feeling of a place..."
            aria-label="Search by city, location, place name, or emotion"
            className="w-full rounded-md border border-[#FBF7F0]/15 bg-[#130E1E] py-3 pl-11 pr-10 text-sm text-[#FBF7F0] placeholder:text-[#C7B8E8]/60 focus:border-[#F7D97E] focus:outline-none focus:ring-2 focus:ring-[#F7D97E]/25"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm p-1 text-[#C7B8E8] hover:text-[#FBF7F0]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-2 rounded-md border border-[#FBF7F0]/15 bg-[#130E1E] px-3 py-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#C7B8E8]" aria-hidden="true" />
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
              className="bg-transparent text-xs font-medium text-[#FBF7F0] focus:outline-none"
            >
              <option value="all" className="bg-[#1D162B]">
                All Resonance Tiers
              </option>
              <option value="restorative" className="bg-[#1D162B]">
                ● Positive &amp; Restorative
              </option>
              <option value="mixed" className="bg-[#1D162B]">
                ◐ Mixed &amp; Dynamic
              </option>
              <option value="tense" className="bg-[#1D162B]">
                ▲ High Sensory Load
              </option>
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-md border border-[#FBF7F0]/15 bg-[#130E1E] px-3 py-2">
            <label htmlFor="etho-sort-select" className="sr-only">
              Sort locations
            </label>
            <select
              id="etho-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="bg-transparent text-xs font-medium text-[#FBF7F0] focus:outline-none"
            >
              <option value="pei-desc" className="bg-[#1D162B]">
                Sort: Highest Resonance (PEI)
              </option>
              <option value="pei-asc" className="bg-[#1D162B]">
                Sort: Highest Sensory Load
              </option>
              <option value="experiences-desc" className="bg-[#1D162B]">
                Sort: Most Reflections
              </option>
              <option value="name-asc" className="bg-[#1D162B]">
                Sort: Name (A–Z)
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* 7 Emotional Category Filters */}
      <div className="space-y-2 border-t border-[#FBF7F0]/10 pt-3.5">
        <p className="text-[11px] font-medium tracking-wider text-[#C7B8E8] uppercase">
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
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D97E] ${
              selectedEmotion === 'All'
                ? 'border border-[#F7D97E]/65 bg-[#F7D97E]/15 text-[#F7D97E]'
                : 'border border-[#FBF7F0]/12 bg-[#130E1E] text-[#C7B8E8] hover:border-[#FBF7F0]/30 hover:text-[#FBF7F0]'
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
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D97E] ${
                  active
                    ? 'border border-[#FBF7F0]/60 bg-[#261E3A] text-[#FBF7F0]'
                    : 'border border-[#FBF7F0]/12 bg-[#130E1E] text-[#C7B8E8] hover:border-[#FBF7F0]/30 hover:text-[#FBF7F0]'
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
      <div className="flex flex-col gap-3 border-t border-[#FBF7F0]/10 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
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
                ? 'bg-[#FBF7F0] text-[#130E1E]'
                : 'text-[#C7B8E8] hover:text-[#FBF7F0]'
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
                  ? 'bg-[#FBF7F0] text-[#130E1E]'
                  : 'text-[#C7B8E8] hover:text-[#FBF7F0]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-[#C7B8E8] shrink-0">
          <span className="font-mono-tabular">
            {resultCount} of {totalCount} places
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="text-[#FF6B5A] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
