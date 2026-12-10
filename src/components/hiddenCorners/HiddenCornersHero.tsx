import { motion } from 'framer-motion';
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
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitCitySearch(citySearchInput);
  };

  return (
    <section className="relative overflow-hidden border-b border-[#F5EFE6]/10 bg-[#090D1A]">
      {/* Subtle organic botanical contour backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
      >
        <svg viewBox="0 0 1440 520" className="h-full w-full object-cover" fill="none">
          <path
            d="M-60 410 C 260 280, 520 460, 880 310 C 1140 200, 1320 340, 1500 220"
            stroke="#B8B2D8"
            strokeOpacity="0.16"
            strokeWidth="1.2"
          />
          <path
            d="M120 90 C 340 210, 620 40, 960 190 C 1180 290, 1340 160, 1490 120"
            stroke="#5CE1E6"
            strokeOpacity="0.13"
            strokeWidth="1"
            strokeDasharray="5 6"
          />
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1360px] px-4 pt-10 pb-12 sm:px-6 lg:px-8">
        {/* Sub-Navigation Bar for Hidden Corners */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE6]/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectSubTab('discover')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === 'discover'
                  ? 'bg-[#F5EFE6] text-[#090D1A]'
                  : 'border border-[#F5EFE6]/15 bg-[#10172B] text-[#B8B2D8] hover:text-[#F5EFE6]'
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
                  ? 'bg-[#5CE1E6] text-[#090D1A]'
                  : 'border border-[#F5EFE6]/15 bg-[#10172B] text-[#B8B2D8] hover:text-[#F5EFE6]'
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
                  ? 'bg-[#FF6B6B] text-[#090D1A]'
                  : 'border border-[#F5EFE6]/15 bg-[#10172B] text-[#B8B2D8] hover:text-[#F5EFE6]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Suggest a Hidden Gem</span>
            </button>
          </div>

          <p className="text-xs text-[#B8B2D8]">
            Curated &amp; OpenStreetMap-backed independent cafés, bakeries &amp; quiet hangouts
          </p>
        </div>

        {/* Hero Split */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-widest text-[#FF6B6B] uppercase">
                Ethospace · Hidden Corners
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F5EFE6] sm:text-5xl lg:leading-[1.08] text-balance">
                Some places are meant to be discovered.
              </h1>
              <p className="font-editorial text-xl italic text-[#B8B2D8] sm:text-2xl">
                Find little corners with big personalities.
              </p>
              <p className="max-w-xl text-sm leading-relaxed text-[#B8B2D8]">
                A quiet guide to independent cafés, hidden bakeries, bookstore tea rooms,
                and neighbourhood corners worth lingering in—mapped with verified
                OpenStreetMap coordinates and community notes.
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
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5CE1E6]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={citySearchInput}
                    onChange={(e) => onCitySearchInputChange(e.target.value)}
                    placeholder="Search by city or neighbourhood (e.g. Ballygunge, Darjeeling, Santiniketan)..."
                    aria-label="Search hidden corners by city or neighbourhood"
                    className="w-full rounded-md border border-[#F5EFE6]/20 bg-[#10172B] py-3 pl-10 pr-9 text-sm text-[#F5EFE6] placeholder:text-[#B8B2D8]/55 focus:border-[#5CE1E6] focus:outline-none focus:ring-2 focus:ring-[#5CE1E6]/25"
                  />
                  {citySearchInput && (
                    <button
                      type="button"
                      onClick={() => {
                        onCitySearchInputChange('');
                        onSubmitCitySearch('');
                      }}
                      aria-label="Clear location search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B8B2D8] hover:text-[#F5EFE6]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSearchingOsm}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#5CE1E6] px-4 py-3 text-xs font-semibold text-[#090D1A] hover:bg-[#7ae9ed] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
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
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#FF6B6B]/60 bg-[#FF6B6B]/15 px-4 py-3 text-xs font-semibold text-[#F5EFE6] hover:bg-[#FF6B6B] hover:text-[#090D1A] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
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
                <p className="text-xs text-[#5CE1E6]" role="status">
                  {statusMessage}
                </p>
              )}
              {errorMessage && (
                <p className="text-xs text-[#FF6B6B]" role="alert">
                  {errorMessage}
                </p>
              )}
            </div>
          </motion.div>

          {/* Editorial Framed Hero Photography + Featured Secret Preview */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 border border-[#F5EFE6]/15 bg-[#10172B] flex flex-col overflow-hidden"
          >
            <div className="relative h-56 sm:h-64 lg:h-full min-h-[240px] w-full overflow-hidden bg-[#090D1A]">
              <img
                src={HIDDEN_CORNER_PHOTOS.heroCafe}
                alt="Warmly lit independent corner café at twilight with wooden window frames and pour-over coffee"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090D1A]/90 via-[#090D1A]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[11px] font-medium tracking-widest text-[#5CE1E6] uppercase">
                  Featured Hidden Gems
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {featuredCorners.slice(0, 3).map((corner) => (
                    <button
                      key={corner.id}
                      type="button"
                      onClick={() => onOpenCorner(corner.id)}
                      className="rounded-sm border border-[#F5EFE6]/25 bg-[#090D1A]/80 px-2.5 py-1 text-xs font-medium text-[#F5EFE6] hover:border-[#5CE1E6] hover:text-[#5CE1E6] backdrop-blur-sm transition-colors"
                    >
                      {corner.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
