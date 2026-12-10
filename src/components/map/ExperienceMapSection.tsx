import { AnimatePresence, motion } from 'framer-motion';
import {
  Accessibility,
  ArrowUpRight,
  Building2,
  List,
  Map as MapIcon,
  MapPin,
  X,
} from 'lucide-react';
import { PLACE_CATEGORIES } from '../../data/westBengalPlaces';
import { getSentimentProfile } from '../../services/placeAnalyticsService';
import { PlaceCategory, PlaceRecord } from '../../types/place';
import { formatCoordinates, formatCount, formatRating } from '../../utils/formatters';
import { LeafletExperienceMap } from './LeafletExperienceMap';

interface ExperienceMapSectionProps {
  places: PlaceRecord[];
  selectedCategory: PlaceCategory | 'All';
  onCategoryChange: (category: PlaceCategory | 'All') => void;
  activePlaceId: string | null;
  onSelectPlaceOnMap: (placeId: string) => void;
  mapViewMode: 'map' | 'list';
  onViewModeChange: (mode: 'map' | 'list') => void;
  onOpenDetail: (placeId: string) => void;
}

export function ExperienceMapSection({
  places,
  selectedCategory,
  onCategoryChange,
  activePlaceId,
  onSelectPlaceOnMap,
  mapViewMode,
  onViewModeChange,
  onOpenDetail,
}: ExperienceMapSectionProps) {
  const activePlace = places.find((p) => p.id === activePlaceId) ?? places[0] ?? null;
  const activeSentiment = activePlace
    ? getSentimentProfile(activePlace.metrics.peiScore)
    : null;

  return (
    <section className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Map/List Toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-50">
            Experience Map
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Explore geographic clusters of emotional comfort, vitality, and sensory load
            across West Bengal using OpenStreetMap.
          </p>
        </div>

        <div
          role="group"
          aria-label="Toggle map or list view"
          className="inline-flex items-center gap-1 self-start rounded-xl border border-slate-800 bg-[#0D121D] p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('map')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mapViewMode === 'map'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Map View</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mapViewMode === 'list'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span>List View</span>
          </button>
        </div>
      </div>

      {/* Category Filter Toolbar + Emotional Legend */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-800/90 bg-[#0D121D] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter map locations by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === category
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  : 'border border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Emotional Indicator Legend */}
        <div
          aria-label="Emotional marker legend"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-800 pt-3 text-xs lg:border-t-0 lg:pt-0"
        >
          <div className="flex items-center gap-2 text-slate-300">
            <span
              className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-teal-400 bg-[#07090E] text-[9px] text-teal-300"
              aria-hidden="true"
            >
              ●
            </span>
            <span>Positive / Restorative (75–100)</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <span
              className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] border border-amber-400 bg-[#07090E] text-[9px] text-amber-300"
              aria-hidden="true"
            >
              ◐
            </span>
            <span>Mixed / Dynamic (55–74)</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <span
              className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border border-rose-400 bg-[#07090E] text-[9px] text-rose-300"
              aria-hidden="true"
            >
              ▲
            </span>
            <span>High Sensory Load (&lt;55)</span>
          </div>
        </div>
      </div>

      {/* Main Content: Interactive Map OR List View */}
      {mapViewMode === 'map' ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="relative lg:col-span-8">
            <LeafletExperienceMap
              places={places}
              activePlaceId={activePlace?.id ?? null}
              onSelectMarker={onSelectPlaceOnMap}
            />
          </div>

          {/* Interactive Location Information Card Panel */}
          <div className="lg:col-span-4 space-y-4">
            <AnimatePresence mode="wait">
              {activePlace && activeSentiment ? (
                <motion.div
                  key={activePlace.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl border border-slate-800/90 bg-[#0D121D] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        {activePlace.category} · {activePlace.city}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-slate-50">
                        {activePlace.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {activePlace.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectPlaceOnMap('')}
                      aria-label="Clear focused marker"
                      className="rounded-md p-1 text-slate-500 hover:text-slate-200 lg:hidden"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-[#07090E] px-4 py-3">
                    <div>
                      <p className="text-xs text-slate-400">Emotional Score (PEI)</p>
                      <p className={`mt-0.5 text-xs font-medium ${activeSentiment.textClass}`}>
                        {activeSentiment.symbol} {activeSentiment.label}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className="font-mono-tabular text-2xl font-semibold"
                        style={{ color: activeSentiment.accentHex }}
                      >
                        {activePlace.metrics.peiScore}
                      </span>
                      <span className="ml-1 font-mono-tabular text-xs text-slate-500">
                        / 100
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-medium text-slate-400">
                      Dominant Emotions
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {activePlace.emotions.dominantEmotions.slice(0, 4).map((emo) => (
                        <div
                          key={emo.label}
                          className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#080B12] px-3 py-1.5 text-xs"
                        >
                          <span className="text-slate-200">{emo.label}</span>
                          <span className="font-mono-tabular text-slate-400">
                            {emo.intensity}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-slate-300">
                    {activePlace.emotionalIdentity}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                    <span className="font-mono-tabular">
                      {formatCoordinates(activePlace.coordinates)}
                    </span>
                    <span className="font-mono-tabular">
                      {formatCount(activePlace.experienceCount)} logs
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDetail(activePlace.id)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-medium text-slate-950 hover:bg-sky-400 transition-colors"
                  >
                    <span>View Full Experience</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </motion.div>
              ) : (
                <div className="rounded-2xl border border-slate-800/90 bg-[#0D121D] p-6 text-center text-sm text-slate-400">
                  No places match this category filter.
                </div>
              )}
            </AnimatePresence>

            {/* Quick Location Selector Strip */}
            <div className="rounded-2xl border border-slate-800/90 bg-[#0D121D] p-4">
              <p className="text-xs font-medium text-slate-400 mb-2.5">
                Jump to Location ({places.length})
              </p>
              <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
                {places.map((place) => {
                  const profile = getSentimentProfile(place.metrics.peiScore);
                  const selected = activePlace?.id === place.id;
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => onSelectPlaceOnMap(place.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        selected
                          ? 'bg-sky-500/15 text-sky-200 border border-sky-400/30'
                          : 'text-slate-300 hover:bg-slate-800/50'
                      }`}
                    >
                      <span className="truncate pr-2 font-medium">{place.name}</span>
                      <span
                        className={`font-mono-tabular shrink-0 ${profile.textClass}`}
                      >
                        {profile.symbol} {place.metrics.peiScore}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Spatial List View Toggle */
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0D121D]">
          <div className="divide-y divide-slate-800/80">
            {places.map((place) => {
              const profile = getSentimentProfile(place.metrics.peiScore);
              return (
                <div
                  key={place.id}
                  className="flex flex-col gap-4 p-5 transition-colors hover:bg-slate-800/25 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span>{place.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{place.city}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {formatCoordinates(place.coordinates)}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-100">
                      {place.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span className={profile.textClass}>
                        {profile.symbol} {profile.label}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Accessibility className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                        Access {formatRating(place.metrics.accessibilityRating)}/5
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                        Infra {formatRating(place.metrics.infrastructureRating)}/5
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right pr-2">
                      <p className="font-mono-tabular text-xl font-semibold text-slate-100">
                        {place.metrics.peiScore}
                      </p>
                      <p className="text-[11px] text-slate-400">PEI Score</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlaceOnMap(place.id);
                        onViewModeChange('map');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#07090E] px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 transition-colors"
                    >
                      <MapPin className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                      <span>Locate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(place.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-medium text-slate-950 hover:bg-sky-400 transition-colors"
                    >
                      <span>View Experience</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
