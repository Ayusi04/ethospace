import { motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Compass, Loader2, Navigation, Plus, Search, X } from 'lucide-react';
import { FormEvent } from 'react';
import { HIDDEN_CORNER_PHOTOS } from '../../data/hiddenCornersData';
import { HiddenCornersSubTab } from '../../hooks/useHiddenCorners';
import { HiddenCornerPlace } from '../../types/hiddenCorners';

interface HiddenCornersHeroProps {
  subTab: HiddenCornersSubTab;
  onSelectSubTab: (tab: HiddenCornersSubTab) => void;
  savedCount: number;
  featuredCorners: HiddenCornerPlace[];
  citySearchInput: string;
  onCitySearchInputChange: (val: string) => void;
  onSubmitCitySearch: (query: string) => void;
  onExploreNearby: () => void;
  isSearchingOsm: boolean;
  isLocatingNearby: boolean;
  statusMessage: string | null;
  errorMessage: string | null;
  onOpenCorner: (id: string) => void;
}

export function HiddenCornersHero({
  subTab,
  onSelectSubTab,
  savedCount,
  featuredCorners,
  citySearchInput,
  onCitySearchInputChange,
  onSubmitCitySearch,
  onExploreNearby,
  isSearchingOsm,
  isLocatingNearby,
  statusMessage,
  errorMessage,
  onOpenCorner,
}: HiddenCornersHeroProps) {
  const prefersReduced = useReducedMotion();

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitCitySearch(citySearchInput);
  };

  return (
    <section className="relative overflow-hidden border-b border-[#FBF7F0]/10 bg-[#130E1E] editorial-grain">
      {/* Subtle organic botanical contour backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
      >
        <svg viewBox="0 0 1440 520" className="h-full w-full object-cover" fill="none">
          <path
            d="M-60 410 C 260 280, 520 460, 880 310 C 1140 200, 1320 340, 1500 220"
            stroke="#C7B8E8"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <path
            d="M120 90 C 340 210, 620 40, 960 190 C 1180 290, 1340 160, 1490 120"
            stroke="#F7D97E"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="5 6"
          />
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1360px] px-4 pt-10 pb-12 sm:px-6 lg:px-8">
        {/* Sub-Navigation Bar for Hidden Corners */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#FBF7F0]/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectSubTab('discover')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === 'discover'
                  ? 'bg-[#FBF7F0] text-[#130E1E]'
                  : 'border border-[#FBF7F0]/15 bg-[#1D162B] text-[#C7B8E8] hover:text-[#FBF7F0]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Discover Corners</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectSubTab('saved')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === 'saved'
                  ? 'bg-[#F7D97E] text-[#130E1E]'
                  : 'border border-[#FBF7F0]/15 bg-[#1D162B] text-[#C7B8E8] hover:text-[#FBF7F0]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>My Hidden Places</span>
              <span className="font-mono-tabular opacity-80">({savedCount})</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectSubTab('suggest')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === 'suggest'
                  ? 'bg-[#FF6B5A] text-[#130E1E]'
                  : 'border border-[#FBF7F0]/15 bg-[#1D162B] text-[#C7B8E8] hover:text-[#FBF7F0]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Suggest a Hidden Gem</span>
            </button>
          </div>

          <p className="text-xs text-[#C7B8E8]">
            Curated &amp; OpenStreetMap-backed independent cafés, bakeries &amp; quiet hangouts
          </p>
        </div>

        {/* Asymmetric Overlapping Hero Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-widest text-[#FF6B5A] uppercase">
                Ethospace · Hidden Corners
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-[#FBF7F0] sm:text-5xl lg:leading-[1.05] text-balance">
                Some places are meant to be discovered.
              </h1>
              <p className="font-editorial text-xl italic text-[#F6AE8D] sm:text-2xl">
                Find little corners with big personalities.
              </p>
              <p className="max-w-xl text-sm leading-relaxed text-[#C7B8E8]">
                A quiet visual exhibition of independent cafés, hidden bakeries, bookstore
                tea rooms, and neighbourhood hideouts—mapped with verified OpenStreetMap
                coordinates and lived impressions.
              </p>
            </div>

            {/* Search by City / Neighbourhood + Explore Nearby */}
            <div className="space-y-3">
              <form
                onSubmit={handleFormSubmit}
                className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F7D97E]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={citySearchInput}
                    onChange={(e) => onCitySearchInputChange(e.target.value)}
                    placeholder="Search by city or neighbourhood (e.g. Ballygunge, Darjeeling, Santiniketan)..."
                    aria-label="Search hidden corners by city or neighbourhood"
                    className="w-full rounded-md border border-[#FBF7F0]/20 bg-[#1D162B] py-3 pl-10 pr-9 text-sm text-[#FBF7F0] placeholder:text-[#C7B8E8]/55 focus:border-[#F7D97E] focus:outline-none focus:ring-2 focus:ring-[#F7D97E]/25"
                  />
                  {citySearchInput && (
                    <button
                      type="button"
                      onClick={() => {
                        onCitySearchInputChange('');
                        onSubmitCitySearch('');
                      }}
                      aria-label="Clear location search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C7B8E8] hover:text-[#FBF7F0]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSearchingOsm}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#F7D97E] px-4 py-3 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  {isSearchingOsm ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Search className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Search Area</span>
                </button>

                <button
                  type="button"
                  onClick={onExploreNearby}
                  disabled={isLocatingNearby}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#FF6B5A]/60 bg-[#FF6B5A]/15 px-4 py-3 text-xs font-semibold text-[#FBF7F0] hover:bg-[#FF6B5A] hover:text-[#130E1E] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  {isLocatingNearby ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Explore nearby</span>
                </button>
              </form>

              {statusMessage && (
                <p className="text-xs text-[#F7D97E]" role="status">
                  {statusMessage}
                </p>
              )}
              {errorMessage && (
                <p className="text-xs text-[#FF6B5A]" role="alert">
                  {errorMessage}
                </p>
              )}
            </div>
          </motion.div>

          {/* Asymmetric Overlapping Photographic Composition */}
          <motion.div
            initial={prefersReduced ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative lg:h-[340px]"
          >
            {/* Primary Archival Frame */}
            <div className="relative h-64 sm:h-72 lg:h-[290px] lg:w-[78%] overflow-hidden border border-[#FBF7F0]/18 bg-[#1D162B] shadow-2xl">
              <img
                src={HIDDEN_CORNER_PHOTOS.heroCafe}
                alt="Warmly lit independent corner café at twilight with wooden window frames and pour-over coffee"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#130E1E]/90 via-[#130E1E]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[11px] font-medium tracking-widest text-[#F7D97E] uppercase">
                  Featured Hidden Gems
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {featuredCorners.slice(0, 3).map((corner) => (
                    <button
                      key={corner.id}
                      type="button"
                      onClick={() => onOpenCorner(corner.id)}
                      className="rounded-sm border border-[#FBF7F0]/25 bg-[#130E1E]/85 px-2.5 py-1 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E] hover:text-[#F7D97E] backdrop-blur-sm transition-colors"
                    >
                      {corner.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Overlapping Secondary Polaroid Frame */}
            <motion.button
              type="button"
              onClick={() =>
                featuredCorners[1] && onOpenCorner(featuredCorners[1].id)
              }
              whileHover={prefersReduced ? undefined : { rotate: 0, scale: 1.04 }}
              style={prefersReduced ? undefined : { rotate: 4.5 }}
              className="hidden lg:block absolute right-0 bottom-0 w-48 border border-[#FBF7F0]/25 bg-[#FBF7F0] p-2 pb-5 text-left shadow-2xl z-20"
            >
              <div className="h-32 w-full overflow-hidden bg-[#130E1E]">
                <img
                  src={HIDDEN_CORNER_PHOTOS.quietBookstore}
                  alt="Quiet bookstore tea corner"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="mt-2 block font-editorial italic text-[11px] text-[#130E1E] truncate">
                {featuredCorners[1]?.name ?? 'Quiet Bookstore Tea Room'}
              </span>
            </motion.button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
