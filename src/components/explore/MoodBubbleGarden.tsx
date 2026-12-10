import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
import { EmotionCategory, PlaceRecord } from '../../types/place';

interface MoodBubbleGardenProps {
  allPlaces: PlaceRecord[];
  selectedEmotion: EmotionCategory | 'All';
  onSelectEmotion: (emotion: EmotionCategory | 'All') => void;
  onInspectPlace: (placeId: string) => void;
}

const ORGANIC_SHAPES = [
  '48% 52% 44% 56% / 52% 46% 54% 48%',
  '54% 46% 52% 48% / 44% 56% 46% 54%',
  '44% 56% 48% 52% / 56% 44% 52% 48%',
];

export function MoodBubbleGarden({
  allPlaces,
  selectedEmotion,
  onSelectEmotion,
  onInspectPlace,
}: MoodBubbleGardenProps) {
  const prefersReduced = useReducedMotion();

  const activeMeta =
    selectedEmotion !== 'All'
      ? EMOTION_CATEGORIES.find((e) => e.id === selectedEmotion) ?? null
      : null;

  const matchingPlaces =
    selectedEmotion === 'All'
      ? allPlaces.slice(0, 3)
      : allPlaces
          .filter(
            (p) =>
              p.primaryEmotion === selectedEmotion ||
              p.secondaryEmotion === selectedEmotion ||
              (p.emotionWeights[selectedEmotion] ?? 0) >= 62
          )
          .sort(
            (a, b) =>
              (b.emotionWeights[selectedEmotion] ?? 0) -
              (a.emotionWeights[selectedEmotion] ?? 0)
          )
          .slice(0, 3);

  const canvasGlow = activeMeta ? activeMeta.atmosphereBg : 'rgba(247, 217, 126, 0.08)';
  const accentHex = activeMeta ? activeMeta.hex : '#F7D97E';

  return (
    <motion.section
      layout={!prefersReduced}
      animate={{
        borderColor: activeMeta ? `${activeMeta.hex}55` : 'rgba(251, 247, 240, 0.12)',
      }}
      transition={{ duration: 0.45 }}
      className="relative mb-8 overflow-hidden border bg-[#1D162B] p-5 sm:p-7"
    >
      {/* Dynamic Mood-Transforming Atmospheric Backdrop */}
      <motion.div
        aria-hidden="true"
        key={selectedEmotion}
        initial={prefersReduced ? undefined : { opacity: 0.2, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 18% 22%, ${canvasGlow}, transparent 54%), radial-gradient(circle at 86% 78%, rgba(255, 107, 90, 0.1), transparent 52%)`,
        }}
      />

      {/* Morphing Organic SVG Contour Motif */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 600 320"
        className="pointer-events-none absolute -right-12 -top-10 h-72 w-72 opacity-25"
        fill="none"
      >
        <motion.path
          d="M90 155 C 120 75, 220 45, 310 85 C 405 128, 490 78, 520 155 C 555 245, 435 280, 310 250 C 185 220, 62 232, 90 155 Z"
          stroke={accentHex}
          strokeWidth="1.5"
          animate={
            prefersReduced
              ? undefined
              : {
                  rotate: activeMeta ? 18 : 0,
                  scale: activeMeta ? 1.08 : 1,
                }
          }
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        />
        <circle cx="310" cy="160" r="88" stroke="#C7B8E8" strokeOpacity="0.3" strokeDasharray="4 6" />
      </motion.svg>

      <div className="relative flex flex-wrap items-end justify-between gap-3 border-b border-[#FBF7F0]/12 pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-widest text-[#FF6B5A] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Mood Transformation</span>
          </p>
          <h3 className="mt-1 font-editorial text-2xl font-normal text-[#FBF7F0] sm:text-3xl">
            How do you want a place to feel?
          </h3>
        </div>

        {selectedEmotion !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectEmotion('All')}
            className="text-xs font-medium text-[#F7D97E] hover:underline underline-offset-4"
          >
            Release mood transformation
          </button>
        )}
      </div>

      <div className="relative mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Expanding Organic Mood Bubbles */}
        <div className="lg:col-span-7 flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4">
          {EMOTION_CATEGORIES.map((emo, idx) => {
            const isSelected = selectedEmotion === emo.id;
            const matchCount = allPlaces.filter(
              (p) =>
                p.primaryEmotion === emo.id ||
                p.secondaryEmotion === emo.id ||
                (p.emotionWeights[emo.id] ?? 0) >= 65
            ).length;

            return (
              <motion.button
                key={emo.id}
                type="button"
                layout={!prefersReduced}
                aria-pressed={isSelected}
                onClick={() => onSelectEmotion(isSelected ? 'All' : emo.id)}
                data-cursor={emo.label}
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        scale: isSelected ? 1.1 : 1,
                        borderRadius: isSelected
                          ? ORGANIC_SHAPES[idx % ORGANIC_SHAPES.length]
                          : '9999px',
                      }
                }
                whileHover={prefersReduced ? undefined : { scale: isSelected ? 1.12 : 1.07 }}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{
                  borderColor: isSelected ? emo.hex : 'rgba(251, 247, 240, 0.16)',
                  backgroundColor: isSelected ? '#261E3A' : '#130E1E',
                  boxShadow: isSelected
                    ? `0 14px 34px ${emo.hex}2E`
                    : '0 4px 14px rgba(0,0,0,0.35)',
                }}
                className={`flex flex-col items-center justify-center border text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D97E] ${
                  isSelected
                    ? 'min-h-[112px] min-w-[138px] px-5 py-4'
                    : 'min-h-[88px] min-w-[94px] px-3.5 py-3'
                }`}
              >
                <span
                  className="text-lg leading-none"
                  style={{ color: emo.hex }}
                  aria-hidden="true"
                >
                  {emo.glyph}
                </span>
                <span className="mt-1.5 text-xs font-semibold text-[#FBF7F0] whitespace-nowrap">
                  {emo.label}
                </span>
                <span className="mt-0.5 font-mono-tabular text-[11px] text-[#C7B8E8]">
                  {matchCount} places
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Live Transforming Atmospheric Preview */}
        <div className="lg:col-span-5 border border-[#FBF7F0]/14 bg-[#130E1E]/90 p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedEmotion}
              initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24 }}
              className="space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className="text-xs font-semibold tracking-wide"
                  style={{ color: accentHex }}
                >
                  {activeMeta
                    ? `${activeMeta.glyph} ${activeMeta.label} Atmosphere`
                    : '✦ All Emotional Atmospheres'}
                </p>
                <span className="font-mono-tabular text-[11px] text-[#C7B8E8]">
                  Top {matchingPlaces.length} matches
                </span>
              </div>

              {activeMeta && (
                <p className="font-editorial italic text-sm leading-relaxed text-[#FBF7F0]/90">
                  {activeMeta.description}
                </p>
              )}

              <div className="divide-y divide-[#FBF7F0]/10">
                {matchingPlaces.map((place) => {
                  const weight =
                    selectedEmotion !== 'All'
                      ? place.emotionWeights[selectedEmotion] ?? place.metrics.peiScore
                      : place.metrics.peiScore;
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => onInspectPlace(place.id)}
                      className="group flex w-full items-center justify-between gap-3 py-3 text-left transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#FBF7F0] group-hover:text-[#F7D97E] truncate">
                          {place.name}
                        </p>
                        <p className="text-xs text-[#C7B8E8] truncate">
                          {place.city} · {place.primaryEmotion} · PEI {place.metrics.peiScore}
                        </p>
                      </div>
                      <span
                        className="font-mono-tabular text-xs font-semibold shrink-0"
                        style={{ color: accentHex }}
                      >
                        {weight}%
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#C7B8E8] group-hover:text-[#F7D97E] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}
