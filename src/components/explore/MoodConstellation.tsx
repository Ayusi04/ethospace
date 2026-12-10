import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, MapPin, Sparkles } from 'lucide-react';
import { MouseEvent, useMemo, useRef, useState } from 'react';
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
import { EmotionCategory, PlaceRecord } from '../../types/place';

interface MoodConstellationProps {
  places: PlaceRecord[];
  activeEmotion: EmotionCategory | 'All';
  onSelectEmotion: (emotion: EmotionCategory | 'All') => void;
  onSelectPlace: (placeId: string) => void;
  onLocateOnMap: (placeId: string) => void;
}

const STAR_COORDS: Record<EmotionCategory, { x: number; y: number }> = {
  Peaceful: { x: 18, y: 26 },
  Nostalgic: { x: 35, y: 18 },
  Inspiring: { x: 52, y: 28 },
  Joyful: { x: 70, y: 20 },
  Energetic: { x: 84, y: 42 },
  Lonely: { x: 30, y: 66 },
  Overwhelming: { x: 64, y: 72 },
};

const PLACE_STAR_SLOTS = [
  { x: 12, y: 48 },
  { x: 24, y: 44 },
  { x: 44, y: 46 },
  { x: 56, y: 52 },
  { x: 76, y: 56 },
  { x: 88, y: 68 },
  { x: 48, y: 78 },
  { x: 18, y: 82 },
];

export function MoodConstellation({
  places,
  activeEmotion,
  onSelectEmotion,
  onSelectPlace,
  onLocateOnMap,
}: MoodConstellationProps) {
  const prefersReduced = useReducedMotion();
  const skyRef = useRef<HTMLDivElement | null>(null);
  const [hoveredStar, setHoveredStar] = useState<EmotionCategory | null>(null);

  const selectedStar: EmotionCategory =
    hoveredStar ?? (activeEmotion !== 'All' ? activeEmotion : 'Peaceful');

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 22 });

  const layerOffsetX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const layerOffsetY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !skyRef.current) return;
    const rect = skyRef.current.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    setHoveredStar(null);
  };

  const constellationPlaces = useMemo(() => {
    return [...places]
      .sort(
        (a, b) =>
          (b.emotionWeights[selectedStar] ?? 0) -
          (a.emotionWeights[selectedStar] ?? 0)
      )
      .slice(0, 8)
      .map((place, index) => ({
        place,
        pos: PLACE_STAR_SLOTS[index % PLACE_STAR_SLOTS.length],
        weight: place.emotionWeights[selectedStar] ?? 0,
      }));
  }, [places, selectedStar]);

  const matchedPlaces = constellationPlaces
    .filter((item) => item.weight >= 52)
    .slice(0, 4);

  const selectedMeta =
    EMOTION_CATEGORIES.find((e) => e.id === selectedStar) ?? EMOTION_CATEGORIES[0];

  const originPos = STAR_COORDS[selectedStar];

  return (
    <section className="mt-10 border border-[#FBF7F0]/12 bg-[#130E1E] p-5 sm:p-8">
      <div className="flex flex-col gap-3 border-b border-[#FBF7F0]/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#C7B8E8] uppercase">
            Mood Constellation
          </p>
          <h3 className="mt-1 font-editorial text-2xl font-normal text-[#FBF7F0] sm:text-3xl">
            Navigate by Emotional Stars
          </h3>
        </div>
        <p className="text-xs text-[#C7B8E8] max-w-md leading-relaxed">
          Move across the sky or tap any emotion star to illuminate connecting filaments
          and reveal the West Bengal places resonating with that feeling.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Interactive Sky Canvas */}
        <div
          ref={skyRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          data-cursor="Star"
          className="relative lg:col-span-7 h-[340px] sm:h-[400px] overflow-hidden border border-[#FBF7F0]/12 bg-[#0D0916]"
          style={{
            backgroundImage: `radial-gradient(circle at ${originPos.x}% ${originPos.y}%, ${selectedMeta.atmosphereBg}, transparent 55%)`,
          }}
        >
          {/* Connecting SVG Constellation Lines */}
          <motion.svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={prefersReduced ? undefined : { x: layerOffsetX, y: layerOffsetY }}
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {/* Subtle structural sky links between emotion stars */}
            <path
              d="M18 26 L35 18 L52 28 L70 20 L84 42 M30 66 L52 28 M64 72 L52 28"
              stroke="rgba(199, 184, 232, 0.18)"
              strokeWidth="0.25"
              strokeDasharray="1.2 1.2"
              fill="none"
            />

            {/* Animated filaments to matching places */}
            {constellationPlaces.map(({ place, pos, weight }) => {
              const isBright = weight >= 58;
              return (
                <motion.line
                  key={`${selectedStar}-${place.id}`}
                  x1={originPos.x}
                  y1={originPos.y}
                  x2={pos.x}
                  y2={pos.y}
                  stroke={isBright ? selectedMeta.hex : 'rgba(251, 247, 240, 0.12)'}
                  strokeWidth={isBright ? '0.45' : '0.2'}
                  strokeOpacity={isBright ? 0.8 : 0.3}
                  initial={prefersReduced ? undefined : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
              );
            })}
          </motion.svg>

          {/* Place Satellite Stars */}
          <motion.div
            style={prefersReduced ? undefined : { x: layerOffsetX, y: layerOffsetY }}
            className="absolute inset-0"
          >
            {constellationPlaces.map(({ place, pos, weight }) => {
              const isHighlighted = weight >= 58;
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => onSelectPlace(place.id)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D97E] rounded-sm"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-150 ${
                      isHighlighted ? 'bg-[#FBF7F0]' : 'bg-[#C7B8E8]/45'
                    }`}
                    style={
                      isHighlighted
                        ? { boxShadow: `0 0 12px ${selectedMeta.hex}` }
                        : undefined
                    }
                  />
                  <span className="mt-1 max-w-[100px] truncate text-[10px] text-[#C7B8E8] group-hover:text-[#FBF7F0]">
                    {place.name}
                  </span>
                </button>
              );
            })}

            {/* 7 Primary Emotion Stars */}
            {EMOTION_CATEGORIES.map((emo) => {
              const pos = STAR_COORDS[emo.id];
              const isSelected = selectedStar === emo.id;
              return (
                <motion.button
                  key={emo.id}
                  type="button"
                  onMouseEnter={() => setHoveredStar(emo.id)}
                  onClick={() =>
                    onSelectEmotion(activeEmotion === emo.id ? 'All' : emo.id)
                  }
                  aria-pressed={isSelected}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  animate={
                    prefersReduced
                      ? undefined
                      : { scale: isSelected ? 1.24 : 1 }
                  }
                  whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D97E] rounded-full p-1"
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full border bg-[#130E1E]/95 text-sm transition-shadow"
                    style={{
                      borderColor: isSelected ? emo.hex : 'rgba(251, 247, 240, 0.25)',
                      color: emo.hex,
                      boxShadow: isSelected ? `0 0 20px ${emo.hex}66` : 'none',
                    }}
                    aria-hidden="true"
                  >
                    {emo.glyph}
                  </span>
                  <span
                    className={`mt-1 text-[11px] font-medium whitespace-nowrap ${
                      isSelected ? 'text-[#FBF7F0]' : 'text-[#C7B8E8]'
                    }`}
                  >
                    {emo.label}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* Selected Star Matching Places Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between border border-[#FBF7F0]/12 bg-[#1D162B] p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedStar}
              initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#FBF7F0]/10 pb-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7D97E]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Selected Star Resonance</span>
                  </p>
                  <h4 className="mt-1 flex items-center gap-2 font-display text-xl font-semibold text-[#FBF7F0]">
                    <span style={{ color: selectedMeta.hex }} aria-hidden="true">
                      {selectedMeta.glyph}
                    </span>
                    <span>{selectedMeta.label}</span>
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSelectEmotion(
                      activeEmotion === selectedStar ? 'All' : selectedStar
                    )
                  }
                  className="rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-2.5 py-1 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E]"
                >
                  {activeEmotion === selectedStar ? 'Clear filter' : 'Apply filter'}
                </button>
              </div>

              <p className="font-editorial italic text-sm text-[#C7B8E8]">
                {selectedMeta.description}
              </p>

              <div className="space-y-2.5">
                {matchedPlaces.map(({ place, weight }) => (
                  <div
                    key={place.id}
                    className="flex items-center justify-between gap-3 border border-[#FBF7F0]/10 bg-[#130E1E] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectPlace(place.id)}
                        className="text-left text-sm font-medium text-[#FBF7F0] hover:text-[#F7D97E] truncate block max-w-full"
                      >
                        {place.name}
                      </button>
                      <p className="text-xs text-[#C7B8E8]">
                        {place.city} · {place.category}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className="font-mono-tabular text-xs font-semibold"
                        style={{ color: selectedMeta.hex }}
                      >
                        {weight}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onLocateOnMap(place.id)}
                        aria-label={`Locate ${place.name} on map`}
                        className="rounded-sm border border-[#FBF7F0]/15 p-1.5 text-[#C7B8E8] hover:text-[#F7D97E]"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectPlace(place.id)}
                        aria-label={`Open ${place.name}`}
                        className="rounded-sm border border-[#FBF7F0]/15 p-1.5 text-[#C7B8E8] hover:text-[#FF6B5A]"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
