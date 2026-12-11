import { motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Compass, Loader2, Navigation, Plus, RotateCcw, Search, X } from 'lucide-react';
import { FormEvent } from 'react';
import { HiddenCornersSubTab } from '../../hooks/useHiddenCorners';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { PlacePhoto } from '../common/PlacePhoto';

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
  detectedLocationLabel: string | null;
  permissionHelp: string | null;
  canRetryNearby: boolean;
  onClearNearbyFilter: () => void;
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
  detectedLocationLabel,
  permissionHelp,
  canRetryNearby,
  onClearNearbyFilter,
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
    <section className="relative overflow-hidden border-b border-[#F5EFE2]/10 bg-[#0E231B] editorial-grain">
      {/* Subtle organic botanical contour backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
      >
        <svg viewBox="0 0 1440 520" className="h-full w-full object-cover" fill="none">
          <path
            d="M-60 410 C 260 280, 520 460, 880 310 C 1140 200, 1320 340, 1500 220"
            stroke="#C6B7E2"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <path
            d="M120 90 C 340 210, 620 40, 960 190 C 1180 290, 1340 160, 1490 120"
            stroke="#D8FF4B"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="5 6"
          />
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1360px] px-4 pt-10 pb-12 sm:px-6 lg:px-8">
        {/* Sub-Navigation Bar for Hidden Corners */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE2]/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectSubTab('discover')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === 'discover'
                  ? 'bg-[#F5EFE2] text-[#0E231B]'
                  : 'border border-[#F5EFE2]/15 bg-[#143025] text-[#C6B7E2] hover:text-[#F5EFE2]'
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
                  ? 'bg-[#D8FF4B] text-[#0E231B]'
                  : 'border border-[#F5EFE2]/15 bg-[#143025] text-[#C6B7E2] hover:text-[#F5EFE2]'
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
                  ? 'bg-[#D8FF4B] text-[#0E231B]'
                  : 'border border-[#F5EFE2]/15 bg-[#143025] text-[#C6B7E2] hover:text-[#F5EFE2]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Suggest a Hidden Gem</span>
            </button>
          </div>

          <p className="text-xs text-[#C6B7E2]">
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
              <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
                Ethospace · Hidden Corners
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F5EFE2] sm:text-5xl lg:leading-[1.05] text-balance">
                Some places are meant to be discovered.
              </h1>
              <p className="font-editorial text-xl italic text-[#C6B7E2] sm:text-2xl">
                Find little corners with big personalities.
              </p>
              <p className="max-w-xl text-sm leading-relaxed text-[#C6B7E2]">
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
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D8FF4B]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={citySearchInput}
                    onChange={(e) => onCitySearchInputChange(e.target.value)}
                    placeholder="Search by city or neighbourhood (e.g. Ballygunge, Darjeeling, Santiniketan)..."
                    aria-label="Search hidden corners by city or neighbourhood"
                    className="w-full rounded-md border border-[#F5EFE2]/20 bg-[#143025] py-3 pl-10 pr-9 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/55 focus:border-[#D8FF4B] focus:outline-none focus:ring-2 focus:ring-[#D8FF4B]/25"
                  />
                  {citySearchInput && (
                    <button
                      type="button"
                      onClick={() => {
                        onCitySearchInputChange('');
                        onSubmitCitySearch('');
                      }}
                      aria-label="Clear location search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C6B7E2] hover:text-[#F5EFE2]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSearchingOsm}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#D8FF4B] px-4 py-3 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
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
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#D8FF4B]/60 bg-[#D8FF4B]/15 px-4 py-3 text-xs font-semibold text-[#F5EFE2] hover:bg-[#D8FF4B] hover:text-[#0E231B] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  {isLocatingNearby ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {isLocatingNearby ? 'Detecting your location...' : 'Explore nearby'}
                  </span>
                </button>
              </form>

              {statusMessage && (
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#D8FF4B]" role="status">
                  <span>{statusMessage}</span>
                  {detectedLocationLabel && !isLocatingNearby && (
                    <button
                      type="button"
                      onClick={onClearNearbyFilter}
                      className="underline underline-offset-4 text-[#C6B7E2] hover:text-[#F5EFE2]"
                    >
                      Show all curated corners
                    </button>
                  )}
                </div>
              )}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex flex-col gap-2 border border-[#F09B8C]/40 bg-[#F09B8C]/10 p-3 text-xs text-[#F5EFE2] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <p className="font-medium text-[#F09B8C]">{errorMessage}</p>
                    {permissionHelp && (
                      <p className="text-[#F5EFE2]/85">{permissionHelp}</p>
                    )}
                  </div>
                  {canRetryNearby && (
                    <button
                      type="button"
                      onClick={onExploreNearby}
                      disabled={isLocatingNearby}
                      className="inline-flex items-center gap-1.5 self-start rounded-md border border-[#D8FF4B]/60 bg-[#0E231B] px-3 py-1.5 text-xs font-semibold text-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors whitespace-nowrap shrink-0 sm:self-center"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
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
            <div className="relative lg:w-[78%] overflow-hidden rounded-xl border border-[#F5EFE2]/18 bg-[#143025] shadow-2xl">
              {featuredCorners[0] ? (
                <PlacePhoto
                  placeKey={featuredCorners[0].id}
                  name={featuredCorners[0].name}
                  city={featuredCorners[0].city}
                  address={featuredCorners[0].address}
                  coordinates={featuredCorners[0].coordinates}
                  googlePlaceId={featuredCorners[0].googlePlaceId}
                  categoryHint={featuredCorners[0].placeKind}
                  uploadedPhotos={featuredCorners[0].photos}
                  lazy={false}
                  variant="preview"
                  alt={featuredCorners[0].name}
                  className="h-52 sm:h-60 w-full"
                >
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/90 via-[#0E231B]/25 to-transparent" />
                </PlacePhoto>
              ) : (
                <div className="h-56 w-full bg-[#143025]" />
              )}
              <div className="border-t border-[#F5EFE2]/10 bg-[#143025] px-4 py-3">
                <p className="text-[11px] font-medium tracking-widest text-[#D8FF4B] uppercase">
                  Featured Hidden Gems
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {featuredCorners.slice(0, 3).map((corner) => (
                    <button
                      key={corner.id}
                      type="button"
                      onClick={() => onOpenCorner(corner.id)}
                      className="rounded-md border border-[#F5EFE2]/25 bg-[#0E231B]/85 px-2.5 py-1 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] backdrop-blur-sm transition-colors"
                    >
                      {corner.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Overlapping Secondary Polaroid Frame */}
            {featuredCorners[1] && (
              <motion.button
                type="button"
                onClick={() => onOpenCorner(featuredCorners[1].id)}
                whileHover={prefersReduced ? undefined : { rotate: 0, scale: 1.04 }}
                style={prefersReduced ? undefined : { rotate: 4.5 }}
                className="hidden lg:block absolute right-0 bottom-0 rounded-lg border border-[#F5EFE2]/25 bg-[#F5EFE2] p-2 pb-5 text-left shadow-2xl z-20 w-48"
              >
                <PlacePhoto
                  placeKey={featuredCorners[1].id}
                  name={featuredCorners[1].name}
                  city={featuredCorners[1].city}
                  address={featuredCorners[1].address}
                  coordinates={featuredCorners[1].coordinates}
                  googlePlaceId={featuredCorners[1].googlePlaceId}
                  categoryHint={featuredCorners[1].placeKind}
                  uploadedPhotos={featuredCorners[1].photos}
                  lazy={false}
                  showAttribution={false}
                  alt={featuredCorners[1].name}
                  className="h-32 w-full"
                />
                <span className="mt-2 block font-editorial italic text-[11px] text-[#0E231B] truncate">
                  {featuredCorners[1].name}
                </span>
              </motion.button>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
