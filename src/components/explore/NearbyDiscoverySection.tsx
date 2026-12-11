import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  Compass,
  Loader2,
  MapPin,
  Navigation,
  Radar,
  Search,
  Sparkles,
} from 'lucide-react';
import { FormEvent } from 'react';
import {
  RADAR_CATEGORY_META,
  RADAR_RADIUS_PRESETS,
  RADAR_REGIONAL_ANCHORS,
  RADAR_VIBE_META,
} from '../../data/vibeRadarConfig';
import { useVibeRadar } from '../../hooks/useVibeRadar';
import { formatDistance } from '../../services/vibeRadarService';
import { EmotionCategory } from '../../types/place';
import { RadarVibe } from '../../types/vibeRadar';
import { PlacePhoto } from '../common/PlacePhoto';
import { VibeRadarDetailModal } from '../viberadar/VibeRadarDetailModal';
import { VibeRadarMap } from '../viberadar/VibeRadarMap';

interface NearbyDiscoverySectionProps {
  radar: ReturnType<typeof useVibeRadar>;
  selectedMood: EmotionCategory | 'All';
  onOpenFullVibeRadar: () => void;
}

const LANDING_VIBE_CHIPS: RadarVibe[] = [
  'Peaceful',
  'Cozy',
  'Creative',
  'Dreamy',
  'Adventurous',
  'Nature Lover',
];

export function NearbyDiscoverySection({
  radar,
  selectedMood,
  onOpenFullVibeRadar,
}: NearbyDiscoverySectionProps) {
  const prefersReducedMotion = useReducedMotion();

  const {
    anchor,
    locationState,
    locationError,
    manualQuery,
    setManualQuery,
    discoverAroundMe,
    searchManualLocation,
    selectRegionalAnchor,
    selectedVibes,
    toggleVibe,
    radiusKm,
    updateRadius,
    viewMode,
    setViewMode,
    filteredPlaces,
    isDiscovering,
    discoveryError,
    activePlaceId,
    setActivePlaceId,
    detailPlace,
    setDetailPlaceId,
    savedIds,
    toggleSavePlace,
  } = radar;

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    searchManualLocation();
  };

  return (
    <section
      id="nearby-discovery"
      aria-labelledby="nearby-discovery-heading"
      className="relative border-t border-[#F5EFE2]/10 bg-[#0E231B] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header + Controls */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.22em] text-[#D8FF4B]">
              Live Coordinate Radar · 03
            </p>
            <h2
              id="nearby-discovery-heading"
              className="font-display text-3xl font-normal tracking-tight text-[#F5EFE2] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              Discover what feels right around you now.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#C6B7E2]">
              Location access is only requested when you click{' '}
              <strong className="font-medium text-[#F5EFE2]">Discover Around Me</strong>—or
              anchor manually by neighbourhood to map real cafés, bookstores, gardens, and
              galleries via OpenStreetMap.
              {selectedMood !== 'All' && (
                <span className="ml-1 text-[#D8FF4B]">
                  Active mood bias: {selectedMood}.
                </span>
              )}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3 sm:flex-row lg:justify-end">
            <button
              type="button"
              onClick={discoverAroundMe}
              disabled={locationState === 'locating'}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#D8FF4B] px-6 py-2.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] disabled:opacity-65 transition-colors whitespace-nowrap shrink-0"
            >
              {locationState === 'locating' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Navigation className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {locationState === 'locating'
                  ? 'Requesting Location...'
                  : 'Discover Around Me'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenFullVibeRadar}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#F5EFE2]/22 bg-[#143025] px-5 py-2.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors whitespace-nowrap shrink-0"
            >
              <Radar className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
              <span>Open Full VibeRadar</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Manual Search + Regional Quick Anchors + Mood Selector */}
        <div className="grid grid-cols-1 gap-4 border border-[#F5EFE2]/12 bg-[#143025] p-5 lg:grid-cols-12 lg:items-center">
          <form onSubmit={handleManualSubmit} className="lg:col-span-5 flex gap-2">
            <label htmlFor="landing-nearby-search" className="sr-only">
              Search city or neighbourhood
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6B7E2]"
                aria-hidden="true"
              />
              <input
                id="landing-nearby-search"
                type="text"
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                placeholder="Search neighbourhood (e.g., Ballygunge, Darjeeling)..."
                className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] pl-9 pr-3 text-xs text-[#F5EFE2] placeholder:text-[#C6B7E2]/65 focus:border-[#D8FF4B] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-[42px] rounded-md border border-[#D8FF4B]/45 bg-[#1B3D30] px-4 text-xs font-semibold text-[#F5EFE2] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors whitespace-nowrap"
            >
              Scan Area
            </button>
          </form>

          <div className="lg:col-span-4 flex flex-wrap items-center gap-1.5">
            {LANDING_VIBE_CHIPS.map((vibe) => {
              const meta = RADAR_VIBE_META.find((v) => v.id === vibe);
              const active = selectedVibes.includes(vibe);
              return (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => toggleVibe(vibe)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                      : 'border-[#F5EFE2]/16 bg-[#0E231B] text-[#C6B7E2] hover:border-[#C6B7E2]/45 hover:text-[#F5EFE2]'
                  }`}
                >
                  <span aria-hidden="true">{meta?.glyph}</span>
                  <span>{vibe}</span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-3 flex flex-wrap items-center gap-1.5 lg:justify-end">
            <span className="text-[11px] font-mono-tabular text-[#C6B7E2] mr-1">
              Radius:
            </span>
            {RADAR_RADIUS_PRESETS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => updateRadius(r, false)}
                className={`min-h-[32px] rounded-md px-2.5 text-[11px] font-mono-tabular font-medium transition-colors ${
                  radiusKm === r
                    ? 'bg-[#D8FF4B] text-[#0E231B]'
                    : 'border border-[#F5EFE2]/15 bg-[#0E231B] text-[#C6B7E2] hover:text-[#F5EFE2]'
                }`}
              >
                {r}km
              </button>
            ))}
          </div>
        </div>

        {/* Regional Quick Anchors & Errors */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#C6B7E2]">
            Quick Anchors:
          </span>
          {RADAR_REGIONAL_ANCHORS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectRegionalAnchor(preset.id)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors ${
                anchor?.label === preset.label
                  ? 'border-[#D8FF4B] bg-[#1B3D30] text-[#D8FF4B]'
                  : 'border-[#F5EFE2]/15 bg-[#143025] text-[#F5EFE2]/85 hover:border-[#D8FF4B]/55'
              }`}
            >
              <MapPin className="h-3 w-3 text-[#D8FF4B]" aria-hidden="true" />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        {(locationError || discoveryError) && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-[#F09B8C]/45 bg-[#F09B8C]/10 px-4 py-3 text-xs text-[#F5EFE2]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F09B8C]" aria-hidden="true" />
            <span>{locationError ?? discoveryError}</span>
          </div>
        )}

        {/* Active Live State / Pre-Scan Dial */}
        <AnimatePresence mode="wait">
          {locationState === 'locating' || isDiscovering ? (
            <motion.div
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="status"
              className="flex flex-col items-center justify-center border border-[#D8FF4B]/30 bg-[#143025] px-6 py-14 text-center space-y-4"
            >
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-[#D8FF4B]/45 bg-[#0E231B] overflow-hidden">
                <div className="radar-sweep-beam absolute inset-0 rounded-full" />
                <div className="h-14 w-14 rounded-full border border-[#D8FF4B]/30" />
                <Loader2 className="relative h-6 w-6 animate-spin text-[#D8FF4B]" aria-hidden="true" />
              </div>
              <p className="font-display text-xl text-[#F5EFE2]">
                {locationState === 'locating'
                  ? 'Listening for your coordinates...'
                  : `Mapping OpenStreetMap spots within ${radiusKm} km...`}
              </p>
              <p className="max-w-md text-xs text-[#C6B7E2]">
                Your coordinates stay strictly in your browser session and are never stored.
              </p>
            </motion.div>
          ) : anchor ? (
            <motion.div
              key="results"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-6"
            >
              <VibeRadarMap
                anchor={anchor}
                radiusKm={radiusKm}
                places={filteredPlaces}
                activePlaceId={activePlaceId}
                onSelectPlace={setActivePlaceId}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                savedIds={savedIds}
                onToggleSave={toggleSavePlace}
                onOpenDetail={setDetailPlaceId}
              />

              {filteredPlaces.length > 0 && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {filteredPlaces.slice(0, 3).map((place) => {
                    const catMeta = RADAR_CATEGORY_META[place.category];
                    return (
                      <article
                        key={place.id}
                        className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#F5EFE2]/12 bg-[#143025] hover:border-[#D8FF4B]/60 transition-colors"
                      >
                        <div
                          onClick={() => setDetailPlaceId(place.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setDetailPlaceId(place.id);
                            }
                          }}
                          className="cursor-pointer text-left"
                        >
                          <PlacePhoto
                            placeKey={place.id}
                            name={place.name}
                            city={place.city}
                            address={place.address}
                            coordinates={place.coordinates}
                            googlePlaceId={place.googlePlaceId}
                            wikiPageId={place.wikiPageId}
                            wikiTitle={place.wikiTitle}
                            categoryHint={place.category}
                            alt={place.name}
                            variant="preview"
                            className="h-36 w-full"
                            imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          >
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/88 via-transparent to-transparent" />
                            <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono-tabular uppercase tracking-wider text-[#D8FF4B]">
                              <span className="text-[#F5EFE2]">{catMeta.label}</span>
                              <span>{formatDistance(place.distanceKm)}</span>
                            </div>
                          </PlacePhoto>

                          <div className="p-4">
                            <h3 className="truncate font-display text-base font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                              {place.name}
                            </h3>
                            <p className="mt-1 text-[11px] text-[#C6B7E2] line-clamp-2">
                              {place.matchReasons[0] ?? place.address}
                            </p>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="grid grid-cols-1 gap-6 border border-[#F5EFE2]/12 bg-[#143025] p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-5 flex items-center justify-center py-4">
                <div className="relative flex h-52 w-52 items-center justify-center rounded-full border border-[#D8FF4B]/30 bg-[#0E231B]">
                  <div className="radar-sweep-beam absolute inset-2 rounded-full opacity-75" />
                  <div className="h-36 w-36 rounded-full border border-[#C6B7E2]/20" />
                  <div className="absolute h-20 w-20 rounded-full border border-[#D8FF4B]/40" />
                  <Compass className="relative h-7 w-7 text-[#D8FF4B]" aria-hidden="true" />
                  <span className="absolute -top-2.5 bg-[#0E231B] px-2 font-mono-tabular text-[10px] text-[#C6B7E2]">
                    {radiusKm}.0 KM HORIZON
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[#D8FF4B]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Permission-First Nearby Discovery</span>
                </div>
                <h3 className="font-display text-2xl font-normal text-[#F5EFE2] sm:text-3xl">
                  Ready whenever you invite the radar.
                </h3>
                <p className="text-sm leading-relaxed text-[#C6B7E2]">
                  Tap <strong className="text-[#F5EFE2]">Discover Around Me</strong> to
                  locate independent cafés, bookstores, parks, libraries, and galleries
                  near your current position—or pick a West Bengal anchor below to preview
                  the live map immediately.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={discoverAroundMe}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#D8FF4B] px-5 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
                  >
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Discover Around Me</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectRegionalAnchor('kolkata-south')}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#F5EFE2]/22 bg-[#0E231B] px-5 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                    <span>Preview South Kolkata</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <VibeRadarDetailModal
        place={detailPlace}
        anchorCoordinates={anchor?.coordinates ?? null}
        isSaved={detailPlace ? savedIds.includes(detailPlace.id) : false}
        onToggleSave={toggleSavePlace}
        onClose={() => setDetailPlaceId(null)}
      />
    </section>
  );
}
