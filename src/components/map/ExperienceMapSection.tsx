import { AnimatePresence, motion } from 'framer-motion';
import {
  Accessibility,
  ArrowUpRight,
  Building2,
  Feather,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { EMOTION_CATEGORIES, PLACE_CATEGORIES } from '../../data/westBengalPlaces';
import {
  getObservationBadgeStyle,
  getPlaceEmotionMeta,
  getSentimentProfile,
} from '../../services/placeAnalyticsService';
import { EmotionCategory, PlaceCategory, PlaceRecord } from '../../types/place';
import { formatCoordinates, formatCount, formatRating } from '../../utils/formatters';
import { LeafletExperienceMap } from './LeafletExperienceMap';

interface ExperienceMapSectionProps {
  places: PlaceRecord[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: PlaceCategory | 'All';
  onCategoryChange: (category: PlaceCategory | 'All') => void;
  selectedEmotion: EmotionCategory | 'All';
  onEmotionChange: (emotion: EmotionCategory | 'All') => void;
  activePlaceId: string | null;
  onSelectPlaceOnMap: (placeId: string) => void;
  mapViewMode: 'map' | 'list';
  onViewModeChange: (mode: 'map' | 'list') => void;
  onOpenDetail: (placeId: string) => void;
  onShareForPlace: (placeId: string) => void;
}

export function ExperienceMapSection({
  places,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedEmotion,
  onEmotionChange,
  activePlaceId,
  onSelectPlaceOnMap,
  mapViewMode,
  onViewModeChange,
  onOpenDetail,
  onShareForPlace,
}: ExperienceMapSectionProps) {
  const activePlace = places.find((p) => p.id === activePlaceId) ?? places[0] ?? null;
  const activeSentiment = activePlace
    ? getSentimentProfile(activePlace.metrics.peiScore)
    : null;
  const activeEmotionMeta = activePlace
    ? getPlaceEmotionMeta(activePlace.primaryEmotion)
    : null;

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Map/List Toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#F7D97E] uppercase">
            Interactive Geographical Atlas
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#FBF7F0] sm:text-3xl">
            Experience Map
          </h2>
          <p className="mt-1 text-sm text-[#C7B8E8]">
            Click any emotion-coded marker to read how a place feels to people on the
            ground.
          </p>
        </div>

        <div
          role="group"
          aria-label="Toggle map or list view"
          className="inline-flex items-center gap-1 self-start rounded-md border border-[#FBF7F0]/15 bg-[#1D162B] p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('map')}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mapViewMode === 'map'
                ? 'bg-[#F7D97E] text-[#130E1E]'
                : 'text-[#C7B8E8] hover:text-[#FBF7F0]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Map View</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mapViewMode === 'list'
                ? 'bg-[#F7D97E] text-[#130E1E]'
                : 'text-[#C7B8E8] hover:text-[#FBF7F0]'
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span>List View</span>
          </button>
        </div>
      </div>

      {/* Map Search + Emotion & Category Filter Toolbar */}
      <div className="mt-6 space-y-3 border border-[#FBF7F0]/12 bg-[#1D162B] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F7D97E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search city, location, or place..."
              aria-label="Search map locations"
              className="w-full rounded-md border border-[#FBF7F0]/15 bg-[#130E1E] py-2 pl-10 pr-8 text-xs text-[#FBF7F0] placeholder:text-[#C7B8E8]/60 focus:border-[#F7D97E] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear map search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#C7B8E8] hover:text-[#FBF7F0]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter map by place category"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => onCategoryChange('All')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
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
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === category
                    ? 'bg-[#FBF7F0] text-[#130E1E]'
                    : 'text-[#C7B8E8] hover:text-[#FBF7F0]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* 7 Emotional Category Filters & Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#FBF7F0]/10 pt-3">
          <div
            role="group"
            aria-label="Filter map markers by emotion"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => onEmotionChange('All')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedEmotion === 'All'
                  ? 'border border-[#F7D97E]/60 bg-[#F7D97E]/15 text-[#F7D97E]'
                  : 'border border-[#FBF7F0]/10 bg-[#130E1E] text-[#C7B8E8] hover:text-[#FBF7F0]'
              }`}
            >
              All Emotions
            </button>
            {EMOTION_CATEGORIES.map((emo) => (
              <button
                key={emo.id}
                type="button"
                onClick={() => onEmotionChange(emo.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedEmotion === emo.id
                    ? 'border border-[#FBF7F0]/60 bg-[#261E3A] text-[#FBF7F0]'
                    : 'border border-[#FBF7F0]/10 bg-[#130E1E] text-[#C7B8E8] hover:text-[#FBF7F0]'
                }`}
              >
                <span style={{ color: emo.hex }} aria-hidden="true">
                  {emo.glyph}
                </span>
                <span>{emo.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content: Interactive Map OR List View */}
      {mapViewMode === 'map' ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="relative lg:col-span-7">
            <LeafletExperienceMap
              places={places}
              activePlaceId={activePlace?.id ?? null}
              onSelectMarker={onSelectPlaceOnMap}
            />
          </div>

          {/* Rich Experience Panel for Selected Place */}
          <div className="lg:col-span-5 space-y-4">
            <AnimatePresence mode="wait">
              {activePlace && activeSentiment && activeEmotionMeta ? (
                <motion.div
                  key={activePlace.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="border border-[#FBF7F0]/15 bg-[#1D162B] p-5 sm:p-6"
                  style={{
                    backgroundImage: `radial-gradient(circle at 90% 10%, ${activeEmotionMeta.atmosphereBg}, transparent 55%)`,
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#C7B8E8]">
                        {activePlace.category} · {activePlace.city}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-semibold text-[#FBF7F0]">
                        {activePlace.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#C7B8E8]/80">
                        {activePlace.location}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className="font-mono-tabular text-2xl font-semibold"
                        style={{ color: activeEmotionMeta.hex }}
                      >
                        {activePlace.metrics.peiScore}
                      </span>
                      <p className="font-mono-tabular text-[11px] text-[#C7B8E8]">
                        PEI / 100
                      </p>
                    </div>
                  </div>

                  {/* Emotional Identity */}
                  <div className="mt-4 border-y border-[#FBF7F0]/10 py-3">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#FBF7F0]">
                        <span style={{ color: activeEmotionMeta.hex }} aria-hidden="true">
                          {activeEmotionMeta.glyph}
                        </span>
                        <span>{activePlace.primaryEmotion} Identity</span>
                      </span>
                      <span className="font-mono-tabular text-[#C7B8E8]">
                        {formatCount(activePlace.experienceCount)} experiences
                      </span>
                    </div>
                    <p className="font-editorial italic text-sm leading-relaxed text-[#FBF7F0]/90">
                      &ldquo;{activePlace.emotionalIdentity}&rdquo;
                    </p>
                  </div>

                  {/* Overview + Related Impressions */}
                  <p className="mt-3.5 text-xs leading-relaxed text-[#C7B8E8]">
                    {activePlace.overview}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#FBF7F0]/85">
                    <span className="text-[#C7B8E8]">Impressions:</span>
                    {activePlace.relatedImpressions.map((imp, idx) => (
                      <span key={imp} className="inline-flex items-center gap-2">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-[#FBF7F0]/25">
                            ·
                          </span>
                        )}
                        <span>{imp}</span>
                      </span>
                    ))}
                  </div>

                  {/* Emotion Distribution Bar */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex h-2 w-full overflow-hidden bg-[#130E1E]">
                      <div
                        className="bg-[#F7D97E]"
                        style={{ width: `${activePlace.emotions.positive}%` }}
                      />
                      <div
                        className="bg-[#C7B8E8]"
                        style={{ width: `${activePlace.emotions.neutral}%` }}
                      />
                      <div
                        className="bg-[#FF6B5A]"
                        style={{ width: `${activePlace.emotions.negative}%` }}
                      />
                    </div>
                    <div className="flex justify-between font-mono-tabular text-[11px] text-[#C7B8E8]">
                      <span>Positive {activePlace.emotions.positive}%</span>
                      <span>Neutral {activePlace.emotions.neutral}%</span>
                      <span>Load {activePlace.emotions.negative}%</span>
                    </div>
                  </div>

                  {/* Community-Submitted Experiences Preview */}
                  <div className="mt-4 space-y-2 border-t border-[#FBF7F0]/10 pt-3.5">
                    <p className="text-xs font-medium text-[#C7B8E8]">
                      Community Experiences
                    </p>
                    <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                      {activePlace.observations.slice(0, 3).map((obs) => {
                        const badge = getObservationBadgeStyle(obs.sentiment);
                        return (
                          <div
                            key={obs.id}
                            className="border border-[#FBF7F0]/10 bg-[#130E1E]/85 p-3 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-[#FBF7F0]">
                                {obs.visitorProfile}
                                {obs.emotion ? ` · ${obs.emotion}` : ''}
                              </span>
                              <span className={badge.textClass}>
                                {badge.symbol} {badge.label}
                              </span>
                            </div>
                            <p className="text-[#C7B8E8] leading-relaxed">
                              &ldquo;{obs.excerpt}&rdquo;
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => onShareForPlace(activePlace.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-3 py-2.5 text-xs font-medium text-[#FBF7F0] hover:border-[#FF6B5A] hover:text-[#FF6B5A] transition-colors whitespace-nowrap"
                    >
                      <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Experience</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(activePlace.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#F7D97E] px-3 py-2.5 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] transition-colors whitespace-nowrap"
                    >
                      <span>Open Dossier</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-6 text-center text-sm text-[#C7B8E8]">
                  No places match the current filters.
                </div>
              )}
            </AnimatePresence>

            {/* Quick Location Jump List */}
            <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-4">
              <p className="text-xs font-medium text-[#C7B8E8] mb-2">
                Atlas Markers ({places.length})
              </p>
              <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                {places.map((place) => {
                  const meta = getPlaceEmotionMeta(place.primaryEmotion);
                  const selected = activePlace?.id === place.id;
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => onSelectPlaceOnMap(place.id)}
                      className={`flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-xs transition-colors ${
                        selected
                          ? 'bg-[#261E3A] text-[#FBF7F0] border border-[#F7D97E]/40'
                          : 'text-[#C7B8E8] hover:bg-[#130E1E]/60 hover:text-[#FBF7F0]'
                      }`}
                    >
                      <span className="truncate pr-2">{place.name}</span>
                      <span className="font-mono-tabular shrink-0" style={{ color: meta.hex }}>
                        {meta.glyph} {place.primaryEmotion}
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
        <div className="mt-6 overflow-hidden border border-[#FBF7F0]/12 bg-[#1D162B]">
          <div className="divide-y divide-[#FBF7F0]/10">
            {places.map((place) => {
              const meta = getPlaceEmotionMeta(place.primaryEmotion);
              return (
                <div
                  key={place.id}
                  className="flex flex-col gap-4 p-5 transition-colors hover:bg-[#261E3A]/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7B8E8]">
                      <span>{place.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{place.city}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {formatCoordinates(place.coordinates)}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#FBF7F0]">
                      {place.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#C7B8E8]">
                      <span style={{ color: meta.hex }}>
                        {meta.glyph} {place.primaryEmotion}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Accessibility className="h-3.5 w-3.5 text-[#F7D97E]" aria-hidden="true" />
                        Access {formatRating(place.metrics.accessibilityRating)}/5
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-[#F6AE8D]" aria-hidden="true" />
                        Infra {formatRating(place.metrics.infrastructureRating)}/5
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right pr-2">
                      <p className="font-mono-tabular text-xl font-semibold text-[#FBF7F0]">
                        {place.metrics.peiScore}
                      </p>
                      <p className="text-[11px] text-[#C7B8E8]">PEI Score</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlaceOnMap(place.id);
                        onViewModeChange('map');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-3 py-2 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E] transition-colors whitespace-nowrap shrink-0"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#F7D97E]" aria-hidden="true" />
                      <span>Locate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(place.id)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#F7D97E] px-3.5 py-2 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] transition-colors whitespace-nowrap shrink-0"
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
