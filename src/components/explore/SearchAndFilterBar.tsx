import { Search, SlidersHorizontal, X } from 'lucide-react';
import { PLACE_CATEGORIES } from '../../data/westBengalPlaces';
import { PlaceCategory, SortOption } from '../../types/place';

interface SearchAndFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: PlaceCategory | 'All';
  onCategoryChange: (category: PlaceCategory | 'All') => void;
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
    sentimentFilter !== 'all';

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#0D121D] p-4 sm:p-5">
      {/* Primary Search Input Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Discover the feeling of a place..."
            aria-label="Search by location, city, or place name"
            className="w-full rounded-xl border border-slate-700/80 bg-[#07090E] py-3 pl-11 pr-10 text-sm text-slate-100 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#07090E] px-3 py-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <label htmlFor="etho-sentiment-select" className="sr-only">
              Filter by emotional profile
            </label>
            <select
              id="etho-sentiment-select"
              value={sentimentFilter}
              onChange={(e) =>
                onSentimentFilterChange(
                  e.target.value as 'all' | 'restorative' | 'mixed' | 'tense'
                )
              }
              className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none"
            >
              <option value="all" className="bg-[#0D121D]">
                All Emotional States
              </option>
              <option value="restorative" className="bg-[#0D121D]">
                ● Positive &amp; Restorative
              </option>
              <option value="mixed" className="bg-[#0D121D]">
                ◐ Mixed &amp; Dynamic
              </option>
              <option value="tense" className="bg-[#0D121D]">
                ▲ High Sensory Load
              </option>
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#07090E] px-3 py-2">
            <label htmlFor="etho-sort-select" className="sr-only">
              Sort locations
            </label>
            <select
              id="etho-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none"
            >
              <option value="pei-desc" className="bg-[#0D121D]">
                Sort: Highest PEI Score
              </option>
              <option value="pei-asc" className="bg-[#0D121D]">
                Sort: Highest Sensory Load
              </option>
              <option value="experiences-desc" className="bg-[#0D121D]">
                Sort: Most Shared Experiences
              </option>
              <option value="name-asc" className="bg-[#0D121D]">
                Sort: Name (A–Z)
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter by place category"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              selectedCategory === 'All'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                : 'border border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
          >
            All Categories
          </button>
          {PLACE_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                selectedCategory === category
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  : 'border border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400 shrink-0">
          <span className="font-mono-tabular">
            Showing {resultCount} of {totalCount} places
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="text-sky-400 hover:text-sky-300 underline underline-offset-4 whitespace-nowrap"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
