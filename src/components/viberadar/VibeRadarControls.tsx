import { motion } from 'framer-motion';
import {
  Bookmark,
  Compass,
  Loader2,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  RADAR_CATEGORY_META,
  RADAR_RADIUS_PRESETS,
  RADAR_REGIONAL_ANCHORS,
  RADAR_VIBE_META,
} from '../../data/vibeRadarConfig';
import {
  LocationPermissionState,
  RadarAnchor,
  RadarPlaceCategory,
  RadarPreferences,
  RadarVibe,
} from '../../types/vibeRadar';
import { formatCoordinates } from '../../utils/formatters';
import { MagneticButton } from '../motion/MagneticButton';

interface VibeRadarControlsProps {
  anchor: RadarAnchor | null;
  locationState: LocationPermissionState;
  locationError: string | null;
  permissionInstructions: string | null;
  canRetryLocation: boolean;
  manualQuery: string;
  onManualQueryChange: (q: string) => void;
  onDiscoverAroundMe: () => void;
  onSearchManualLocation: (query?: string) => void;
  onSelectRegionalAnchor: (id: string) => void;
  selectedVibes: RadarVibe[];
  onToggleVibe: (vibe: RadarVibe) => void;
  onClearVibes: () => void;
  radiusKm: number;
  isCustomRadius: boolean;
  onUpdateRadius: (km: number, customMode?: boolean) => void;
  selectedCategories: RadarPlaceCategory[];
  onToggleCategory: (cat: RadarPlaceCategory) => void;
  preferences: RadarPreferences;
  onTogglePreference: (key: keyof RadarPreferences) => void;
  filteredCount: number;
  isDiscovering: boolean;
  onTriggerSurprise: () => void;
  collectionCount: number;
  onOpenCollection: () => void;
}

const ALL_CATEGORIES = Object.keys(RADAR_CATEGORY_META) as RadarPlaceCategory[];

export function VibeRadarControls({
  anchor,
  locationState,
  locationError,
  permissionInstructions,
  canRetryLocation,
  manualQuery,
  onManualQueryChange,
  onDiscoverAroundMe,
  onSearchManualLocation,
  onSelectRegionalAnchor,
  selectedVibes,
  onToggleVibe,
  onClearVibes,
  radiusKm,
  isCustomRadius,
  onUpdateRadius,
  selectedCategories,
  onToggleCategory,
  preferences,
  onTogglePreference,
  filteredCount,
  isDiscovering,
  onTriggerSurprise,
  collectionCount,
  onOpenCollection,
}: VibeRadarControlsProps) {
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchManualLocation();
  };

  return (
    <section className="relative overflow-hidden border-b border-[#F5EFE2]/10 bg-[#0E231B] editorial-grain">
      {/* Subtle radar concentric contour backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
      >
        <svg viewBox="0 0 1440 460" className="h-full w-full object-cover" fill="none">
          <circle
            cx="1160"
            cy="210"
            r="140"
            stroke="#D8FF4B"
            strokeOpacity="0.16"
            strokeDasharray="4 6"
          />
          <circle
            cx="1160"
            cy="210"
            r="260"
            stroke="#C6B7E2"
            strokeOpacity="0.12"
          />
          <circle
            cx="1160"
            cy="210"
            r="380"
            stroke="#D8FF4B"
            strokeOpacity="0.11"
            strokeDasharray="3 8"
          />
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1360px] px-4 pt-8 pb-8 sm:px-6 lg:px-8 space-y-6">
        {/* Top Header + Animated Radar Dial + Collection & Surprise Controls */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 max-w-2xl">
            {/* Animated Radar Scanning Dial */}
            <div
              aria-hidden="true"
              className="relative hidden sm:flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#D8FF4B]/45 bg-[#143025] overflow-hidden mt-1"
            >
              <div className="radar-sweep-beam absolute inset-0 rounded-full" />
              <div className="h-9 w-9 rounded-full border border-[#D8FF4B]/30" />
              <div className="absolute h-2 w-2 rounded-full bg-[#D8FF4B]" />
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
                Ethospace · VibeRadar
              </p>
              <h1 className="font-editorial text-3xl font-normal tracking-tight text-[#F5EFE2] sm:text-4xl text-balance">
                Tune the city around your mood right now.
              </h1>
              <p className="text-sm leading-relaxed text-[#C6B7E2]">
                Detect your current coordinates with explicit permission or pick any
                neighbourhood manually to discover nearby cafés, bookstores, libraries,
                gardens, and galleries matched to your selected vibes.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <MagneticButton
              onClick={onTriggerSurprise}
              disabled={!anchor || filteredCount === 0 || isDiscovering}
              cursorLabel="Spin"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#D8FF4B]/60 bg-[#D8FF4B]/15 px-4 py-2 text-xs font-semibold text-[#F5EFE2] hover:bg-[#D8FF4B] hover:text-[#0E231B] disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Surprise Me</span>
            </MagneticButton>

            <button
              type="button"
              onClick={onOpenCollection}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#F5EFE2]/20 bg-[#143025] px-4 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors whitespace-nowrap shrink-0"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
              <span>My Collection</span>
              <span className="font-mono-tabular text-[#D8FF4B]">({collectionCount})</span>
            </button>
          </div>
        </div>

        {/* Location Detection & Manual Fallback Bar */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="border border-[#F5EFE2]/15 bg-[#143025] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <MagneticButton
              onClick={onDiscoverAroundMe}
              disabled={locationState === 'locating'}
              cursorLabel="Scan"
              className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-md bg-[#D8FF4B] px-5 py-2.5 text-sm font-semibold text-[#0E231B] hover:bg-[#e5ff78] disabled:opacity-70 transition-colors whitespace-nowrap shrink-0"
            >
              {locationState === 'locating' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Navigation className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {locationState === 'locating'
                  ? 'Detecting your location...'
                  : 'Discover Around Me'}
              </span>
            </MagneticButton>

            <form
              onSubmit={handleManualSubmit}
              className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6B7E2]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={manualQuery}
                  onChange={(e) => onManualQueryChange(e.target.value)}
                  placeholder="Or search any neighbourhood or city manually (e.g. Ballygunge, Indiranagar, Darjeeling)..."
                  aria-label="Manual location fallback search"
                  className="w-full min-h-[44px] rounded-md border border-[#F5EFE2]/18 bg-[#0E231B] py-2.5 pl-10 pr-9 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/55 focus:border-[#D8FF4B] focus:outline-none focus:ring-2 focus:ring-[#D8FF4B]/25"
                />
                {manualQuery && (
                  <button
                    type="button"
                    onClick={() => onManualQueryChange('')}
                    aria-label="Clear manual location text"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C6B7E2] hover:text-[#F5EFE2]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={locationState === 'locating'}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-4 py-2.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <MapPin className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                <span>Set Location</span>
              </button>
            </form>
          </div>

          {/* Quick Anchors + Active Anchor Summary + Privacy Note */}
          <div className="flex flex-col gap-3 border-t border-[#F5EFE2]/10 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#C6B7E2]">Quick anchors:</span>
              {RADAR_REGIONAL_ANCHORS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectRegionalAnchor(preset.id)}
                  className={`rounded-sm border px-2.5 py-1 text-xs transition-colors whitespace-nowrap ${
                    anchor?.label === preset.label
                      ? 'border-[#D8FF4B] bg-[#D8FF4B]/15 text-[#D8FF4B]'
                      : 'border-[#F5EFE2]/15 bg-[#0E231B] text-[#C6B7E2] hover:text-[#F5EFE2]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-[#C6B7E2]">
              {anchor ? (
                <span className="inline-flex flex-wrap items-center gap-2">
                  <Compass className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                  <span className="text-[#C6B7E2]">
                    {anchor.source === 'gps-live'
                      ? 'Detected location:'
                      : 'Active area:'}
                  </span>
                  <span className="font-medium text-[#F5EFE2]">{anchor.label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {formatCoordinates(anchor.coordinates)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#D8FF4B]">
                    {anchor.source === 'gps-live'
                      ? anchor.accuracyMeters
                        ? `Live GPS (±${anchor.accuracyMeters} m)`
                        : 'One-time live GPS'
                      : 'Manual search area'}
                  </span>
                </span>
              ) : (
                <span>
                  Location permission is requested only when you click Discover Around
                  Me · coordinates are never saved.
                </span>
              )}
            </div>
          </div>

          {locationError && (
            <div
              role="alert"
              className="flex flex-col gap-3 border border-[#F09B8C]/45 bg-[#F09B8C]/12 px-4 py-3 text-xs text-[#F5EFE2] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <p className="font-medium text-[#F5EFE2]">{locationError}</p>
                {permissionInstructions && (
                  <p className="text-[#F5EFE2]/85 leading-relaxed">
                    {permissionInstructions}
                  </p>
                )}
                <p className="text-[#C6B7E2]">
                  You can also type any city or neighbourhood above or pick a quick
                  anchor as a fallback.
                </p>
              </div>
              {canRetryLocation && (
                <button
                  type="button"
                  onClick={onDiscoverAroundMe}
                  disabled={locationState === 'locating'}
                  className="inline-flex min-h-[38px] items-center gap-1.5 self-start rounded-md border border-[#D8FF4B]/70 bg-[#0E231B] px-3.5 py-2 text-xs font-semibold text-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors whitespace-nowrap shrink-0 sm:self-center"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry Location</span>
                </button>
              )}
            </div>
          )}
        </motion.div>

        {/* Vibe Multi-Select + Radius Bar */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* 10 Interactive Vibe Chips */}
          <div className="lg:col-span-8 border border-[#F5EFE2]/12 bg-[#143025] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-medium tracking-widest text-[#C6B7E2] uppercase">
                  Select Your Vibes (Multi-Select)
                </h2>
              </div>
              {selectedVibes.length > 0 && (
                <button
                  type="button"
                  onClick={onClearVibes}
                  className="text-xs text-[#D8FF4B] hover:underline"
                >
                  Clear vibes ({selectedVibes.length})
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {RADAR_VIBE_META.map((vibe) => {
                const active = selectedVibes.includes(vibe.id);
                return (
                  <button
                    key={vibe.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToggleVibe(vibe.id)}
                    title={vibe.hint}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#D8FF4B] bg-[#D8FF4B]/16 text-[#F5EFE2]'
                        : 'border-[#F5EFE2]/15 bg-[#0E231B] text-[#C6B7E2] hover:border-[#F5EFE2]/35 hover:text-[#F5EFE2]'
                    }`}
                  >
                    <span
                      style={{ color: active ? vibe.accentHex : undefined }}
                      aria-hidden="true"
                    >
                      {vibe.glyph}
                    </span>
                    <span>{vibe.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Radius Selector */}
          <div className="lg:col-span-4 border border-[#F5EFE2]/12 bg-[#143025] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium tracking-widest text-[#C6B7E2] uppercase">
                Vibe Radius
              </h2>
              <span className="font-mono-tabular text-xs font-semibold text-[#D8FF4B]">
                {radiusKm} km
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {RADAR_RADIUS_PRESETS.map((km) => {
                const active = !isCustomRadius && radiusKm === km;
                return (
                  <button
                    key={km}
                    type="button"
                    onClick={() => onUpdateRadius(km, false)}
                    className={`min-h-[38px] rounded-md border px-2 py-1.5 font-mono-tabular text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                        : 'border-[#F5EFE2]/15 bg-[#0E231B] text-[#C6B7E2] hover:text-[#F5EFE2]'
                    }`}
                  >
                    {km} km
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => onUpdateRadius(radiusKm, true)}
                className={`min-h-[38px] rounded-md border px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isCustomRadius
                    ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                    : 'border-[#F5EFE2]/15 bg-[#0E231B] text-[#C6B7E2] hover:text-[#F5EFE2]'
                }`}
              >
                Custom
              </button>
            </div>

            {isCustomRadius && (
              <div className="pt-1 space-y-1">
                <input
                  type="range"
                  min={0.5}
                  max={25}
                  step={0.5}
                  value={radiusKm}
                  onChange={(e) => onUpdateRadius(Number(e.target.value), true)}
                  aria-label="Custom discovery radius in kilometres"
                  className="w-full accent-[#D8FF4B]"
                />
                <div className="flex justify-between font-mono-tabular text-[11px] text-[#C6B7E2]">
                  <span>0.5 km</span>
                  <span>12.5 km</span>
                  <span>25 km</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowFiltersPanel((prev) => !prev)}
              className="inline-flex w-full items-center justify-between rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] px-3 py-2 text-xs font-medium text-[#C6B7E2] hover:border-[#D8FF4B] hover:text-[#F5EFE2] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                <span>Categories &amp; Preferences</span>
              </span>
              <span className="font-mono-tabular text-[#D8FF4B]">
                {selectedCategories.length +
                  Object.values(preferences).filter(Boolean).length || 'All'}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible Categories & Practical Preferences */}
        {showFiltersPanel && (
          <div className="border border-[#F5EFE2]/12 bg-[#143025] p-4 sm:p-5 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-widest text-[#C6B7E2] uppercase">
                Place Categories
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_CATEGORIES.map((cat) => {
                  const meta = RADAR_CATEGORY_META[cat];
                  const active = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onToggleCategory(cat)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#D8FF4B] bg-[#D8FF4B]/16 text-[#F5EFE2]'
                          : 'border-[#F5EFE2]/15 bg-[#0E231B] text-[#C6B7E2] hover:text-[#F5EFE2]'
                      }`}
                    >
                      <span aria-hidden="true">{meta.glyph}</span>
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 border-t border-[#F5EFE2]/10 pt-3.5">
              <p className="text-xs font-medium tracking-widest text-[#C6B7E2] uppercase">
                Verified Preference Filters (When Listed on OpenStreetMap)
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['freeEntryOnly', 'Free Entry Listed'],
                    ['wifiListedOnly', 'Wi-Fi Listed'],
                    ['outdoorOnly', 'Outdoor / Garden Space'],
                    ['wheelchairAccessibleOnly', 'Wheelchair Access Listed'],
                    ['openNowOnly', 'Verified Open Now'],
                  ] as [keyof RadarPreferences, string][]
                ).map(([key, label]) => {
                  const active = preferences[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onTogglePreference(key)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#D8FF4B] bg-[#D8FF4B]/18 text-[#F5EFE2]'
                          : 'border-[#F5EFE2]/15 bg-[#0E231B] text-[#C6B7E2] hover:text-[#F5EFE2]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
