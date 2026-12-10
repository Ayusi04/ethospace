import { motion } from 'framer-motion';
import {
  Bookmark,
  Compass,
  Loader2,
  MapPin,
  Navigation,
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
    <section className="relative overflow-hidden border-b border-[#FBF7F0]/10 bg-[#130E1E] editorial-grain">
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
            stroke="#F7D97E"
            strokeOpacity="0.16"
            strokeDasharray="4 6"
          />
          <circle
            cx="1160"
            cy="210"
            r="260"
            stroke="#C7B8E8"
            strokeOpacity="0.12"
          />
          <circle
            cx="1160"
            cy="210"
            r="380"
            stroke="#FF6B5A"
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
              className="relative hidden sm:flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#F7D97E]/45 bg-[#1D162B] overflow-hidden mt-1"
            >
              <div className="radar-sweep-beam absolute inset-0 rounded-full" />
              <div className="h-9 w-9 rounded-full border border-[#F7D97E]/30" />
              <div className="absolute h-2 w-2 rounded-full bg-[#F7D97E]" />
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium tracking-widest text-[#F7D97E] uppercase">
                Ethospace · VibeRadar
              </p>
              <h1 className="font-editorial text-3xl font-normal tracking-tight text-[#FBF7F0] sm:text-4xl text-balance">
                Tune the city around your mood right now.
              </h1>
              <p className="text-sm leading-relaxed text-[#C7B8E8]">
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
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#FF6B5A]/60 bg-[#FF6B5A]/15 px-4 py-2 text-xs font-semibold text-[#FBF7F0] hover:bg-[#FF6B5A] hover:text-[#130E1E] disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Surprise Me</span>
            </MagneticButton>

            <button
              type="button"
              onClick={onOpenCollection}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#FBF7F0]/20 bg-[#1D162B] px-4 py-2 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E] transition-colors whitespace-nowrap shrink-0"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#F7D97E]" aria-hidden="true" />
              <span>My Collection</span>
              <span className="font-mono-tabular text-[#F7D97E]">({collectionCount})</span>
            </button>
          </div>
        </div>

        {/* Location Detection & Manual Fallback Bar */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="border border-[#FBF7F0]/15 bg-[#1D162B] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <MagneticButton
              onClick={onDiscoverAroundMe}
              disabled={locationState === 'locating'}
              cursorLabel="Scan"
              className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-md bg-[#F7D97E] px-5 py-2.5 text-sm font-semibold text-[#130E1E] hover:bg-[#fae29c] disabled:opacity-70 transition-colors whitespace-nowrap shrink-0"
            >
              {locationState === 'locating' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Navigation className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {locationState === 'locating'
                  ? 'Detecting Location...'
                  : 'Discover Around Me'}
              </span>
            </MagneticButton>

            <form
              onSubmit={handleManualSubmit}
              className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C7B8E8]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={manualQuery}
                  onChange={(e) => onManualQueryChange(e.target.value)}
                  placeholder="Or search any neighbourhood or city manually (e.g. Ballygunge, Indiranagar, Darjeeling)..."
                  aria-label="Manual location fallback search"
                  className="w-full min-h-[44px] rounded-md border border-[#FBF7F0]/18 bg-[#130E1E] py-2.5 pl-10 pr-9 text-sm text-[#FBF7F0] placeholder:text-[#C7B8E8]/55 focus:border-[#F7D97E] focus:outline-none focus:ring-2 focus:ring-[#F7D97E]/25"
                />
                {manualQuery && (
                  <button
                    type="button"
                    onClick={() => onManualQueryChange('')}
                    aria-label="Clear manual location text"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C7B8E8] hover:text-[#FBF7F0]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={locationState === 'locating'}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-4 py-2.5 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <MapPin className="h-3.5 w-3.5 text-[#FF6B5A]" aria-hidden="true" />
                <span>Set Location</span>
              </button>
            </form>
          </div>

          {/* Quick Anchors + Active Anchor Summary + Privacy Note */}
          <div className="flex flex-col gap-3 border-t border-[#FBF7F0]/10 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#C7B8E8]">Quick anchors:</span>
              {RADAR_REGIONAL_ANCHORS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectRegionalAnchor(preset.id)}
                  className={`rounded-sm border px-2.5 py-1 text-xs transition-colors whitespace-nowrap ${
                    anchor?.label === preset.label
                      ? 'border-[#F7D97E] bg-[#F7D97E]/15 text-[#F7D97E]'
                      : 'border-[#FBF7F0]/15 bg-[#130E1E] text-[#C7B8E8] hover:text-[#FBF7F0]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-[#C7B8E8]">
              {anchor ? (
                <span className="inline-flex flex-wrap items-center gap-2">
                  <Compass className="h-3.5 w-3.5 text-[#F7D97E]" aria-hidden="true" />
                  <span className="font-medium text-[#FBF7F0]">{anchor.label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {formatCoordinates(anchor.coordinates)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#F7D97E]">
                    {anchor.source === 'gps-live'
                      ? 'One-time live GPS (not stored)'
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
              className="border border-[#FF6B5A]/45 bg-[#FF6B5A]/12 px-3.5 py-2.5 text-xs text-[#FBF7F0]"
            >
              {locationError}
            </div>
          )}
        </motion.div>

        {/* Vibe Multi-Select + Radius Bar */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* 10 Interactive Vibe Chips */}
          <div className="lg:col-span-8 border border-[#FBF7F0]/12 bg-[#1D162B] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-medium tracking-widest text-[#C7B8E8] uppercase">
                  Select Your Vibes (Multi-Select)
                </h2>
              </div>
              {selectedVibes.length > 0 && (
                <button
                  type="button"
                  onClick={onClearVibes}
                  className="text-xs text-[#F7D97E] hover:underline"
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
                        ? 'border-[#F7D97E] bg-[#F7D97E]/16 text-[#FBF7F0]'
                        : 'border-[#FBF7F0]/15 bg-[#130E1E] text-[#C7B8E8] hover:border-[#FBF7F0]/35 hover:text-[#FBF7F0]'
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
          <div className="lg:col-span-4 border border-[#FBF7F0]/12 bg-[#1D162B] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium tracking-widest text-[#C7B8E8] uppercase">
                Vibe Radius
              </h2>
              <span className="font-mono-tabular text-xs font-semibold text-[#F7D97E]">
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
                        ? 'border-[#F7D97E] bg-[#F7D97E] text-[#130E1E]'
                        : 'border-[#FBF7F0]/15 bg-[#130E1E] text-[#C7B8E8] hover:text-[#FBF7F0]'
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
                    ? 'border-[#FF6B5A] bg-[#FF6B5A] text-[#130E1E]'
                    : 'border-[#FBF7F0]/15 bg-[#130E1E] text-[#C7B8E8] hover:text-[#FBF7F0]'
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
                  className="w-full accent-[#FF6B5A]"
                />
                <div className="flex justify-between font-mono-tabular text-[11px] text-[#C7B8E8]">
                  <span>0.5 km</span>
                  <span>12.5 km</span>
                  <span>25 km</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowFiltersPanel((prev) => !prev)}
              className="inline-flex w-full items-center justify-between rounded-md border border-[#FBF7F0]/15 bg-[#130E1E] px-3 py-2 text-xs font-medium text-[#C7B8E8] hover:border-[#F7D97E] hover:text-[#FBF7F0] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#F7D97E]" aria-hidden="true" />
                <span>Categories &amp; Preferences</span>
              </span>
              <span className="font-mono-tabular text-[#F7D97E]">
                {selectedCategories.length +
                  Object.values(preferences).filter(Boolean).length || 'All'}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible Categories & Practical Preferences */}
        {showFiltersPanel && (
          <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-4 sm:p-5 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-widest text-[#C7B8E8] uppercase">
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
                          ? 'border-[#F7D97E] bg-[#F7D97E]/16 text-[#FBF7F0]'
                          : 'border-[#FBF7F0]/15 bg-[#130E1E] text-[#C7B8E8] hover:text-[#FBF7F0]'
                      }`}
                    >
                      <span aria-hidden="true">{meta.glyph}</span>
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 border-t border-[#FBF7F0]/10 pt-3.5">
              <p className="text-xs font-medium tracking-widest text-[#C7B8E8] uppercase">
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
                          ? 'border-[#FF6B5A] bg-[#FF6B5A]/18 text-[#FBF7F0]'
                          : 'border-[#FBF7F0]/15 bg-[#130E1E] text-[#C7B8E8] hover:text-[#FBF7F0]'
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
