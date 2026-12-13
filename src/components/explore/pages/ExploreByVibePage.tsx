import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  MapPin,
  Sparkles,
  Stars,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { VERIFIED_HIDDEN_CORNERS } from '../../../data/hiddenCornersData';
import { ATLAS_LANDMARK_WIKI_TITLES } from '../../../data/landmarkWikiTitles';
import { getPlaceEmotionMeta } from '../../../services/placeAnalyticsService';
import { HiddenCornerPlace } from '../../../types/hiddenCorners';
import { EmotionCategory, PlaceRecord } from '../../../types/place';
import { PlacePhoto } from '../../common/PlacePhoto';

const MoodConstellation = lazy(() =>
  import('../MoodConstellation').then((m) => ({ default: m.MoodConstellation }))
);

export type VibeDiscoveryId =
  | 'dreamy'
  | 'peaceful'
  | 'cosy'
  | 'adventurous'
  | 'lively'
  | 'creative';

interface VibeDefinition {
  id: VibeDiscoveryId;
  label: string;
  emotionMatch: EmotionCategory;
  secondaryEmotionMatch?: EmotionCategory;
  tagKeywords: string[];
  poeticLine: string;
  shapeRadius: string;
  accentHex: string;
  glowBg: string;
  glyph: string;
  motionVariant: 'float' | 'breathe' | 'sway' | 'compass' | 'pulse' | 'tilt';
}

export const DISCOVERY_VIBES: VibeDefinition[] = [
  {
    id: 'dreamy',
    label: 'Dreamy',
    emotionMatch: 'Lonely',
    secondaryEmotionMatch: 'Nostalgic',
    tagKeywords: ['mist', 'window', 'view', 'contemplative', 'quiet', 'twilight'],
    poeticLine: 'Twilight mist, quiet window tables, and unhurried daydreaming.',
    shapeRadius: '64% 36% 44% 56% / 38% 62% 38% 62%',
    accentHex: '#C6B7E2',
    glowBg: 'rgba(198, 183, 226, 0.22)',
    glyph: '☾',
    motionVariant: 'float',
  },
  {
    id: 'peaceful',
    label: 'Peaceful',
    emotionMatch: 'Peaceful',
    secondaryEmotionMatch: 'Inspiring',
    tagKeywords: ['peaceful', 'quiet', 'calm', 'greenery', 'garden', 'tea'],
    poeticLine: 'Leaf-filtered shade, still water, and gentle acoustic calm.',
    shapeRadius: '54% 46% 62% 38% / 46% 58% 42% 54%',
    accentHex: '#9BE0B8',
    glowBg: 'rgba(155, 224, 184, 0.2)',
    glyph: '◯',
    motionVariant: 'breathe',
  },
  {
    id: 'cosy',
    label: 'Cosy',
    emotionMatch: 'Nostalgic',
    secondaryEmotionMatch: 'Peaceful',
    tagKeywords: ['cozy', 'bakery', 'books', 'warm', 'intimate', 'tiny', 'read'],
    poeticLine: 'Warm timber nooks, fresh sourdough steam, and soft lamp glow.',
    shapeRadius: '34% 66% 48% 52% / 58% 42% 58% 42%',
    accentHex: '#F5EFE2',
    glowBg: 'rgba(245, 239, 226, 0.16)',
    glyph: '◇',
    motionVariant: 'sway',
  },
  {
    id: 'adventurous',
    label: 'Adventurous',
    emotionMatch: 'Joyful',
    secondaryEmotionMatch: 'Energetic',
    tagKeywords: ['view', 'neighbourhood', 'local', 'late', 'heritage'],
    poeticLine: 'Open promenades, ridge trails, and spontaneous city turns.',
    shapeRadius: '46% 54% 32% 68% / 62% 34% 66% 38%',
    accentHex: '#D8FF4B',
    glowBg: 'rgba(216, 255, 75, 0.18)',
    glyph: '↗',
    motionVariant: 'compass',
  },
  {
    id: 'lively',
    label: 'Lively',
    emotionMatch: 'Energetic',
    secondaryEmotionMatch: 'Joyful',
    tagKeywords: ['hangout', 'evening', 'after hours', 'late', 'retro', 'coffee'],
    poeticLine: 'Electric street rhythm, vivid conversation, and kinetic urban pulse.',
    shapeRadius: '22% 78% 28% 72% / 68% 24% 76% 32%',
    accentHex: '#D8FF4B',
    glowBg: 'rgba(216, 255, 75, 0.2)',
    glyph: '◈',
    motionVariant: 'pulse',
  },
  {
    id: 'creative',
    label: 'Creative',
    emotionMatch: 'Inspiring',
    secondaryEmotionMatch: 'Nostalgic',
    tagKeywords: ['creative', 'artistic', 'books', 'independent', 'artisan', 'sourdough'],
    poeticLine: 'Studio courtyards, independent roasteries, and ink-stained tables.',
    shapeRadius: '28% 72% 60% 40% / 44% 36% 64% 56%',
    accentHex: '#E2D8F3',
    glowBg: 'rgba(226, 216, 243, 0.2)',
    glyph: '✧',
    motionVariant: 'tilt',
  },
];

interface ExploreByVibePageProps {
  allPlaces: PlaceRecord[];
  allCorners: HiddenCornerPlace[];
  selectedEmotion: EmotionCategory | 'All';
  onSelectEmotion: (emotion: EmotionCategory | 'All') => void;
  savedAtlasIds: string[];
  onToggleSaveAtlasPlace: (placeId: string) => void;
  savedCornerIds: string[];
  onToggleSaveCorner: (cornerId: string) => void;
  onInspectPlace: (placeId: string) => void;
  onInspectCorner: (cornerId: string) => void;
  onLocateOnMap: (placeId: string) => void;
}

export function ExploreByVibePage({
  allPlaces,
  allCorners,
  selectedEmotion,
  onSelectEmotion,
  savedAtlasIds,
  onToggleSaveAtlasPlace,
  savedCornerIds,
  onToggleSaveCorner,
  onInspectPlace,
  onInspectCorner,
  onLocateOnMap,
}: ExploreByVibePageProps) {
  const prefersReduced = useReducedMotion();
  const [selectedVibeId, setSelectedVibeId] = useState<VibeDiscoveryId>(() => {
    const matched = DISCOVERY_VIBES.find(
      (v) => v.emotionMatch === selectedEmotion
    );
    return matched?.id ?? 'dreamy';
  });

  useEffect(() => {
    if (selectedEmotion === 'All') return;
    const matched =
      DISCOVERY_VIBES.find((v) => v.emotionMatch === selectedEmotion) ??
      DISCOVERY_VIBES.find((v) => v.secondaryEmotionMatch === selectedEmotion);
    if (matched) {
      setSelectedVibeId(matched.id);
    }
  }, [selectedEmotion]);
  const [hoveredVibeId, setHoveredVibeId] = useState<VibeDiscoveryId | null>(null);
  const [showConstellation, setShowConstellation] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'landmarks' | 'corners'>(
    'all'
  );

  const visualVibe =
    DISCOVERY_VIBES.find((v) => v.id === (hoveredVibeId ?? selectedVibeId)) ??
    DISCOVERY_VIBES[0];

  const activeVibe =
    DISCOVERY_VIBES.find((v) => v.id === selectedVibeId) ?? DISCOVERY_VIBES[0];

  const handleSelectVibe = (vibe: VibeDefinition) => {
    setSelectedVibeId(vibe.id);
    onSelectEmotion(vibe.emotionMatch);
  };

  const matchingLandmarks = useMemo(() => {
    return [...allPlaces]
      .sort(
        (a, b) =>
          (b.emotionWeights[activeVibe.emotionMatch] ?? 0) -
          (a.emotionWeights[activeVibe.emotionMatch] ?? 0)
      )
      .slice(0, 6);
  }, [allPlaces, activeVibe]);

  const matchingCorners = useMemo(() => {
    const pool = allCorners.length > 0 ? allCorners : VERIFIED_HIDDEN_CORNERS;
    const scored = pool.map((corner) => {
      const hay = [
        corner.personality,
        ...corner.atmosphereTags,
        ...corner.categories,
      ]
        .join(' ')
        .toLowerCase();
      const hits = activeVibe.tagKeywords.filter((kw) => hay.includes(kw)).length;
      return { corner, hits };
    });

    return scored
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 6)
      .map((item) => item.corner);
  }, [allCorners, activeVibe]);

  const getMotionForVariant = (
    variant: VibeDefinition['motionVariant'],
    isSelected: boolean
  ) => {
    if (prefersReduced) {
      return { scale: isSelected ? 1.03 : 1 };
    }
    const baseScale = isSelected ? 1.04 : 1;
    switch (variant) {
      case 'breathe':
        return { scale: [baseScale, baseScale * 1.03, baseScale], y: [0, -5, 0] };
      case 'sway':
        return { rotate: [-1.5, 1.5, -1.5], y: [0, -4, 0], scale: baseScale };
      case 'pulse':
        return { scale: [baseScale, baseScale * 1.05, baseScale] };
      case 'float':
        return { y: [0, -9, 0], scale: baseScale };
      case 'tilt':
        return { rotate: [1.5, -1.5, 1.5], scale: baseScale };
      case 'compass':
        return { y: [0, -6, 0], rotate: [0, 2.5, 0], scale: baseScale };
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Interactive 6-Vibe Canvas */}
      <section
        aria-label="Mood-based discovery canvas"
        className="relative overflow-hidden border border-[#F5EFE2]/14 bg-[#143025] p-6 sm:p-9 transition-all duration-700"
        style={{
          backgroundImage: `radial-gradient(circle at 22% 24%, ${visualVibe.glowBg}, transparent 54%), radial-gradient(circle at 82% 76%, ${visualVibe.glowBg}, transparent 58%)`,
        }}
      >
        <div className="flex flex-col gap-4 border-b border-[#F5EFE2]/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl space-y-1.5">
            <p className="inline-flex items-center gap-2 font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#D8FF4B]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Select a Mood Atmosphere</span>
            </p>
            <h2
              className="font-display text-2xl font-normal text-[#F5EFE2] sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              How would you like your surroundings to feel?
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowConstellation((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-full border border-[#F5EFE2]/20 bg-[#0E231B] px-4 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors whitespace-nowrap lg:self-end"
          >
            <Stars className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
            <span>
              {showConstellation ? 'Hide Star Constellation' : 'View Mood Constellation'}
            </span>
          </button>
        </div>

        {/* Six Mood Discovery Objects */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {DISCOVERY_VIBES.map((vibe, idx) => {
            const isSelected = selectedVibeId === vibe.id;
            return (
              <motion.button
                key={vibe.id}
                type="button"
                onClick={() => handleSelectVibe(vibe)}
                onMouseEnter={() => setHoveredVibeId(vibe.id)}
                onMouseLeave={() => setHoveredVibeId(null)}
                aria-pressed={isSelected}
                animate={getMotionForVariant(vibe.motionVariant, isSelected)}
                transition={
                  prefersReduced
                    ? { duration: 0.2 }
                    : {
                        duration: 4.5 + idx * 0.45,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                }
                whileHover={prefersReduced ? undefined : { scale: 1.06, y: -4 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                className="group relative flex flex-col items-center text-center p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
              >
                <div
                  className="relative flex h-28 w-28 sm:h-32 sm:w-32 flex-col items-center justify-center border transition-all duration-300"
                  style={{
                    borderRadius: vibe.shapeRadius,
                    borderColor: isSelected
                      ? vibe.accentHex
                      : 'rgba(245, 239, 226, 0.22)',
                    backgroundColor: isSelected
                      ? 'rgba(14, 35, 27, 0.96)'
                      : 'rgba(14, 35, 27, 0.68)',
                    boxShadow: isSelected
                      ? `0 0 34px ${vibe.glowBg}, inset 0 0 18px ${vibe.glowBg}`
                      : '0 10px 24px rgba(0, 0, 0, 0.24)',
                  }}
                >
                  <span
                    className="text-xl leading-none transition-transform duration-300 group-hover:scale-110"
                    style={{ color: vibe.accentHex }}
                    aria-hidden="true"
                  >
                    {vibe.glyph}
                  </span>
                  <span className="mt-2 font-display text-base font-medium text-[#F5EFE2]">
                    {vibe.label}
                  </span>
                  {isSelected && (
                    <span className="mt-0.5 font-mono-tabular text-[10px] uppercase tracking-wider text-[#D8FF4B]">
                      Selected
                    </span>
                  )}
                </div>

                <p className="mt-2.5 text-[11px] leading-snug text-[#C6B7E2] line-clamp-2 max-w-[16ch]">
                  {vibe.poeticLine}
                </p>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Optional Interactive Mood Constellation */}
      <AnimatePresence>
        {showConstellation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
          >
            <Suspense
              fallback={
                <div className="border border-[#F5EFE2]/12 bg-[#143025] p-8 text-center text-xs text-[#C6B7E2]">
                  Loading mood constellation...
                </div>
              }
            >
              <MoodConstellation
                places={allPlaces}
                activeEmotion={selectedEmotion}
                onSelectEmotion={onSelectEmotion}
                onSelectPlace={onInspectPlace}
                onLocateOnMap={onLocateOnMap}
              />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Curated Vibe Results Drawer */}
      <section className="space-y-6">
        <div className="flex flex-col gap-3 border-b border-[#F5EFE2]/12 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#D8FF4B]">
              {activeVibe.label} Atmosphere Matches
            </p>
            <h3 className="mt-1 font-display text-2xl font-normal text-[#F5EFE2]">
              Places Resonating as {activeVibe.label}
            </h3>
            <p className="mt-1 text-xs text-[#C6B7E2]">{activeVibe.poeticLine}</p>
          </div>

          <div
            role="group"
            aria-label="Filter vibe results by place type"
            className="inline-flex items-center gap-1 self-start rounded-md border border-[#F5EFE2]/14 bg-[#143025] p-1 shrink-0"
          >
            {(
              [
                { id: 'all', label: 'All Spots' },
                { id: 'landmarks', label: 'Atlas Landmarks' },
                { id: 'corners', label: 'Cafés & Corners' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSourceFilter(tab.id)}
                className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  sourceFilter === tab.id
                    ? 'bg-[#D8FF4B] text-[#0E231B]'
                    : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Landmarks Grid */}
        {sourceFilter !== 'corners' && (
          <div className="space-y-4">
            <h4 className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#C6B7E2]">
              West Bengal Cultural &amp; Public Places
            </h4>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {matchingLandmarks.map((place) => {
                const score = place.emotionWeights[activeVibe.emotionMatch] ?? 0;
                const emotionMeta = getPlaceEmotionMeta(place.primaryEmotion);
                const isSaved = savedAtlasIds.includes(place.id);
                return (
                  <article
                    key={place.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#F5EFE2]/12 bg-[#143025] hover:border-[#D8FF4B]/50 transition-colors"
                  >
                    <div>
                      <div className="relative">
                        <PlacePhoto
                          placeKey={place.id}
                          name={place.name}
                          city={place.city}
                          address={place.location}
                          coordinates={place.coordinates}
                          googlePlaceId={place.googlePlaceId}
                          supabasePlaceId={place.supabasePlaceId}
                          wikiTitle={place.wikiTitle ?? ATLAS_LANDMARK_WIKI_TITLES[place.id]}
                          categoryHint={place.supabaseCategory ?? place.category}
                          alt={`${place.name} in ${place.city}`}
                          variant="preview"
                          className="h-40 w-full"
                          imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        >
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/88 via-[#0E231B]/20 to-transparent" />
                          <span className="pointer-events-none absolute bottom-2.5 left-4 text-[11px] font-medium text-[#F5EFE2]">
                            {place.supabaseCategory ?? place.category} · {place.city}
                          </span>
                        </PlacePhoto>
                        <button
                          type="button"
                          onClick={() => onToggleSaveAtlasPlace(place.id)}
                          aria-label={
                            isSaved
                              ? `Remove ${place.name} from Saved`
                              : `Save ${place.name}`
                          }
                          aria-pressed={isSaved}
                          className={`absolute right-3 top-3 z-20 flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border transition-colors ${
                            isSaved
                              ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                              : 'border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] hover:border-[#D8FF4B]'
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isSaved ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>

                      <div className="p-5 pb-0">
                        <h5 className="font-display text-lg font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                          {place.name}
                        </h5>
                        <p className="mt-2 text-xs leading-relaxed text-[#F5EFE2]/85 line-clamp-2">
                          {place.emotionalIdentity}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F5EFE2]/10 px-5 py-3.5">
                      <span className="font-mono-tabular text-xs text-[#C6B7E2]">
                        <span style={{ color: emotionMeta.hex }}>{emotionMeta.glyph}</span>{' '}
                        {activeVibe.label} affinity:{' '}
                        <strong className="text-[#D8FF4B]">{score}%</strong>
                      </span>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onLocateOnMap(place.id)}
                          aria-label={`View ${place.name} on map`}
                          className="rounded-md border border-[#F5EFE2]/16 p-1.5 text-[#C6B7E2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] transition-colors"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onInspectPlace(place.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#D8FF4B]/45 bg-[#D8FF4B]/12 px-3 py-1.5 text-xs font-medium text-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors whitespace-nowrap"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Independent Cafés & Corners Matching Mood */}
        {sourceFilter !== 'landmarks' && (
          <div className="space-y-4 pt-2">
            <h4 className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#C6B7E2]">
              Cafés, Bookstores &amp; Atmospheric Rooms
            </h4>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {matchingCorners.map((corner) => {
                const isSaved = savedCornerIds.includes(corner.id);
                return (
                  <article
                    key={corner.id}
                    className="group flex flex-col justify-between rounded-xl border border-[#F5EFE2]/12 bg-[#143025] overflow-hidden hover:border-[#D8FF4B]/50 transition-colors"
                  >
                    <div>
                      <div className="relative">
                        <PlacePhoto
                          placeKey={corner.id}
                          name={corner.name}
                          city={corner.city}
                          address={corner.address}
                          coordinates={corner.coordinates}
                          googlePlaceId={corner.googlePlaceId}
                          categoryHint={corner.placeKind}
                          uploadedPhotos={corner.photos}
                          alt={`${corner.name} in ${corner.neighbourhood}`}
                          variant="preview"
                          className="h-40 w-full"
                          imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        >
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/85 via-transparent to-transparent" />
                          <span className="pointer-events-none absolute bottom-2.5 left-3.5 text-[11px] font-medium text-[#F5EFE2]">
                            {corner.placeKind} · {corner.city}
                          </span>
                        </PlacePhoto>
                        <button
                          type="button"
                          onClick={() => onToggleSaveCorner(corner.id)}
                          aria-label={
                            isSaved ? `Unsave ${corner.name}` : `Save ${corner.name}`
                          }
                          aria-pressed={isSaved}
                          className={`absolute right-3 top-3 z-20 flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border transition-colors ${
                            isSaved
                              ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                              : 'border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] hover:border-[#D8FF4B]'
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isSaved ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <h5 className="font-display text-base font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                          {corner.name}
                        </h5>
                        <p className="text-xs leading-relaxed text-[#C6B7E2] line-clamp-2">
                          {corner.personality}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#F5EFE2]/10 px-4 py-3 text-xs">
                      <span className="text-[#C6B7E2]">{corner.neighbourhood}</span>
                      <button
                        type="button"
                        onClick={() => onInspectCorner(corner.id)}
                        className="inline-flex items-center gap-1 font-semibold text-[#D8FF4B] hover:underline underline-offset-4"
                      >
                        <span>Open Corner</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
