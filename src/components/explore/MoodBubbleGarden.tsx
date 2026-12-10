import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { EmotionCategory, PlaceRecord } from '../../types/place';

export interface MoodObjectConfig {
  id: 'serene' | 'cozy' | 'energetic' | 'dreamy' | 'artistic' | 'adventurous';
  label: string;
  mappedEmotion: EmotionCategory;
  poeticLine: string;
  shapeRadius: string;
  accentHex: string;
  glowBg: string;
  glyph: string;
  motionVariant: 'breathe' | 'sway' | 'pulse' | 'float' | 'tilt' | 'compass';
}

export const MOOD_OBJECTS: MoodObjectConfig[] = [
  {
    id: 'serene',
    label: 'Serene',
    mappedEmotion: 'Peaceful',
    poeticLine: 'Leaf-filtered quiet, river breeze, and space to hear yourself think.',
    shapeRadius: '54% 46% 62% 38% / 46% 58% 42% 54%',
    accentHex: '#9BE0B8',
    glowBg: 'rgba(155, 224, 184, 0.2)',
    glyph: '◯',
    motionVariant: 'breathe',
  },
  {
    id: 'cozy',
    label: 'Cozy',
    mappedEmotion: 'Nostalgic',
    poeticLine: 'Warm timber corners, steam rising over porcelain, and familiar murmurs.',
    shapeRadius: '34% 66% 48% 52% / 58% 42% 58% 42%',
    accentHex: '#F5EFE2',
    glowBg: 'rgba(245, 239, 226, 0.16)',
    glyph: '◇',
    motionVariant: 'sway',
  },
  {
    id: 'energetic',
    label: 'Energetic',
    mappedEmotion: 'Energetic',
    poeticLine: 'Electric street rhythm, vivid conversation, and kinetic urban pulse.',
    shapeRadius: '22% 78% 28% 72% / 68% 24% 76% 32%',
    accentHex: '#D8FF4B',
    glowBg: 'rgba(216, 255, 75, 0.18)',
    glyph: '◈',
    motionVariant: 'pulse',
  },
  {
    id: 'dreamy',
    label: 'Dreamy',
    mappedEmotion: 'Lonely',
    poeticLine: 'Twilight lavender haze, rain-softened glass, and unhurried solitude.',
    shapeRadius: '64% 36% 44% 56% / 38% 62% 38% 62%',
    accentHex: '#C6B7E2',
    glowBg: 'rgba(198, 183, 226, 0.22)',
    glyph: '☾',
    motionVariant: 'float',
  },
  {
    id: 'artistic',
    label: 'Artistic',
    mappedEmotion: 'Inspiring',
    poeticLine: 'Plaster galleries, ink-stained booktables, and architectural wonder.',
    shapeRadius: '28% 72% 60% 40% / 44% 36% 64% 56%',
    accentHex: '#E2D8F3',
    glowBg: 'rgba(226, 216, 243, 0.18)',
    glyph: '✧',
    motionVariant: 'tilt',
  },
  {
    id: 'adventurous',
    label: 'Adventurous',
    mappedEmotion: 'Joyful',
    poeticLine: 'Open lawns, winding alleys, and spontaneous neighbourhood discoveries.',
    shapeRadius: '46% 54% 32% 68% / 62% 34% 66% 38%',
    accentHex: '#D8FF4B',
    glowBg: 'rgba(216, 255, 75, 0.16)',
    glyph: '✦',
    motionVariant: 'compass',
  },
];

interface MoodBubbleGardenProps {
  allPlaces: PlaceRecord[];
  selectedEmotion: EmotionCategory | 'All';
  onSelectEmotion: (emotion: EmotionCategory | 'All') => void;
  onInspectPlace: (placeId: string) => void;
}

export function MoodBubbleGarden({
  allPlaces,
  selectedEmotion,
  onSelectEmotion,
  onInspectPlace,
}: MoodBubbleGardenProps) {
  const prefersReduced = useReducedMotion();
  const [hoveredMoodId, setHoveredMoodId] = useState<MoodObjectConfig['id'] | null>(null);

  const selectedMoodObj =
    selectedEmotion === 'All'
      ? null
      : MOOD_OBJECTS.find((m) => m.mappedEmotion === selectedEmotion) ?? null;

  const previewMoodObj =
    (hoveredMoodId ? MOOD_OBJECTS.find((m) => m.id === hoveredMoodId) : null) ??
    selectedMoodObj;

  const effectiveEmotion: EmotionCategory | 'All' =
    previewMoodObj?.mappedEmotion ?? selectedEmotion;

  const matchingPlaces =
    effectiveEmotion === 'All'
      ? allPlaces.slice(0, 3)
      : allPlaces
          .filter(
            (p) =>
              p.primaryEmotion === effectiveEmotion ||
              p.secondaryEmotion === effectiveEmotion ||
              (p.emotionWeights[effectiveEmotion] ?? 0) >= 60
          )
          .sort(
            (a, b) =>
              (b.emotionWeights[effectiveEmotion] ?? 0) -
              (a.emotionWeights[effectiveEmotion] ?? 0)
          )
          .slice(0, 3);

  const activeAccent = previewMoodObj ? previewMoodObj.accentHex : '#D8FF4B';
  const activeGlow = previewMoodObj
    ? previewMoodObj.glowBg
    : 'rgba(198, 183, 226, 0.12)';

  const getIdleAnimate = (variant: MoodObjectConfig['motionVariant'], active: boolean) => {
    if (prefersReduced) {
      return { scale: active ? 1.05 : 1 };
    }
    switch (variant) {
      case 'breathe':
        return {
          scale: active ? [1.08, 1.12, 1.08] : [1, 1.03, 1],
          y: [0, -5, 0],
        };
      case 'sway':
        return {
          rotate: active ? [-2, 2, -2] : [-3, 3, -3],
          scale: active ? 1.08 : 1,
        };
      case 'pulse':
        return {
          scale: active ? [1.08, 1.14, 1.08] : [1, 1.04, 1],
          rotate: [0, 3, 0],
        };
      case 'float':
        return {
          y: [0, -8, 0],
          x: [0, 3, 0],
          scale: active ? 1.08 : 1,
        };
      case 'tilt':
        return {
          rotate: active ? [0, -4, 0] : [2, -2, 2],
          y: [0, -4, 0],
          scale: active ? 1.08 : 1,
        };
      case 'compass':
        return {
          rotate: active ? [0, 6, 0] : [-4, 4, -4],
          y: [0, -6, 0],
          scale: active ? 1.08 : 1,
        };
    }
  };

  return (
    <motion.section
      id="mood-discovery"
      initial={prefersReduced ? undefined : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative mb-12 overflow-hidden border border-[#F5EFE2]/14 bg-[#143025] p-5 sm:p-8 transition-colors duration-500"
      style={{
        borderColor: previewMoodObj ? `${previewMoodObj.accentHex}66` : undefined,
      }}
    >
      {/* Background Transformation Layer triggered on Hover & Click */}
      <motion.div
        aria-hidden="true"
        key={previewMoodObj?.id ?? 'default'}
        initial={prefersReduced ? undefined : { opacity: 0.25, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 28%, ${activeGlow}, transparent 56%), radial-gradient(circle at 86% 78%, rgba(198, 183, 226, 0.14), transparent 52%)`,
        }}
      />

      {/* Organic Morphing Botanical Contour SVG */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 600 320"
        className="pointer-events-none absolute -right-10 -top-8 h-72 w-72 opacity-30"
        fill="none"
      >
        <motion.path
          d="M90 155 C 120 75, 220 45, 310 85 C 405 128, 490 78, 520 155 C 555 245, 435 280, 310 250 C 185 220, 62 232, 90 155 Z"
          stroke={activeAccent}
          strokeWidth="1.5"
          animate={
            prefersReduced
              ? undefined
              : {
                  rotate: previewMoodObj ? 22 : 0,
                  scale: previewMoodObj ? 1.09 : 1,
                }
          }
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        />
        <circle
          cx="310"
          cy="160"
          r="88"
          stroke="#C6B7E2"
          strokeOpacity="0.32"
          strokeDasharray="4 6"
        />
      </motion.svg>

      {/* Header */}
      <div className="relative flex flex-wrap items-end justify-between gap-3 border-b border-[#F5EFE2]/12 pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mood Discovery</span>
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-normal text-[#F5EFE2] sm:text-3xl">
            How do you want a place to feel?
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden sm:inline text-xs text-[#C6B7E2]">
            Hover or choose a mood object to reshape the world below
          </span>
          {selectedEmotion !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectEmotion('All')}
              className="text-xs font-semibold text-[#D8FF4B] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Reset mood
            </button>
          )}
        </div>
      </div>

      {/* 6 Distinctive Interactive Mood Objects + Live Place Preview */}
      <div className="relative mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {MOOD_OBJECTS.map((mood, idx) => {
            const isSelected = selectedEmotion === mood.mappedEmotion;
            const isHovered = hoveredMoodId === mood.id;
            const matchCount = allPlaces.filter(
              (p) =>
                p.primaryEmotion === mood.mappedEmotion ||
                p.secondaryEmotion === mood.mappedEmotion ||
                (p.emotionWeights[mood.mappedEmotion] ?? 0) >= 60
            ).length;

            return (
              <motion.button
                key={mood.id}
                type="button"
                aria-pressed={isSelected}
                onMouseEnter={() => setHoveredMoodId(mood.id)}
                onMouseLeave={() => setHoveredMoodId(null)}
                onFocus={() => setHoveredMoodId(mood.id)}
                onBlur={() => setHoveredMoodId(null)}
                onClick={() =>
                  onSelectEmotion(isSelected ? 'All' : mood.mappedEmotion)
                }
                data-cursor={mood.label}
                animate={getIdleAnimate(mood.motionVariant, isSelected || isHovered)}
                transition={{
                  duration: 3.4 + idx * 0.4,
                  repeat: prefersReduced ? 0 : Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={prefersReduced ? undefined : { scale: 1.07 }}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                style={{
                  borderRadius: mood.shapeRadius,
                  borderColor:
                    isSelected || isHovered
                      ? mood.accentHex
                      : 'rgba(245, 239, 226, 0.2)',
                  backgroundColor: isSelected ? '#1B3D30' : '#0E231B',
                  boxShadow:
                    isSelected || isHovered
                      ? `0 16px 36px ${mood.accentHex}2C`
                      : '0 8px 20px rgba(0, 0, 0, 0.32)',
                }}
                className="flex min-h-[126px] flex-col items-center justify-center border p-4 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
              >
                <span
                  className="text-xl leading-none"
                  style={{ color: mood.accentHex }}
                  aria-hidden="true"
                >
                  {mood.glyph}
                </span>
                <span className="mt-2 font-display text-sm font-semibold text-[#F5EFE2] whitespace-nowrap">
                  {mood.label}
                </span>
                <span className="mt-0.5 font-mono-tabular text-[11px] text-[#C6B7E2]">
                  {matchCount} places
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Live Atmospheric Match Drawer */}
        <div className="lg:col-span-5 border border-[#F5EFE2]/16 bg-[#0E231B]/92 p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={previewMoodObj?.id ?? 'all'}
              initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className="text-xs font-semibold tracking-wider uppercase"
                  style={{ color: activeAccent }}
                >
                  {previewMoodObj
                    ? `${previewMoodObj.glyph} ${previewMoodObj.label} Mood`
                    : '✦ All Six Mood Realms'}
                </p>
                <span className="font-mono-tabular text-[11px] text-[#C6B7E2]">
                  {selectedEmotion !== 'All' ? 'Filter active' : 'Previewing'}
                </span>
              </div>

              <p className="font-editorial italic text-sm leading-relaxed text-[#F5EFE2]/90">
                {previewMoodObj
                  ? previewMoodObj.poeticLine
                  : 'Every mood reshapes the surrounding atmosphere and reveals places tuned to that feeling.'}
              </p>

              <div className="divide-y divide-[#F5EFE2]/10">
                {matchingPlaces.map((place) => {
                  const weight =
                    effectiveEmotion !== 'All'
                      ? place.emotionWeights[effectiveEmotion] ?? place.metrics.peiScore
                      : place.metrics.peiScore;
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => onInspectPlace(place.id)}
                      className="group flex w-full items-center justify-between gap-3 py-3 text-left transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] truncate">
                          {place.name}
                        </p>
                        <p className="text-xs text-[#C6B7E2] truncate">
                          {place.city} · {place.category} · PEI {place.metrics.peiScore}
                        </p>
                      </div>
                      <span
                        className="font-mono-tabular text-xs font-semibold shrink-0"
                        style={{ color: activeAccent }}
                      >
                        {weight}%
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#C6B7E2] group-hover:text-[#D8FF4B] shrink-0"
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
