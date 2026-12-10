import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, Compass, Feather } from 'lucide-react';
import { useRef, useState } from 'react';
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
import {
  EmotionCategory,
  ObservatoryAggregateSummary,
  PlaceRecord,
} from '../../types/place';
import { formatCoordinates, formatCount } from '../../utils/formatters';

interface ObservatoryHeroProps {
  summary: ObservatoryAggregateSummary;
  places: PlaceRecord[];
  onExploreEmotions: () => void;
  onShareExperience: () => void;
  onFilterByEmotion: (emotion: EmotionCategory) => void;
  onSelectPlace: (placeId: string) => void;
}

const FLOATING_COORDS = [
  { label: '22.5448° N', x: '8%', y: '18%', delay: 0 },
  { label: '88.3636° E', x: '82%', y: '22%', delay: 0.4 },
  { label: '23.6788° N', x: '76%', y: '74%', delay: 0.8 },
  { label: '27.0439° N', x: '12%', y: '78%', delay: 1.1 },
];

export function ObservatoryHero({
  summary,
  places,
  onExploreEmotions,
  onShareExperience,
  onFilterByEmotion,
  onSelectPlace,
}: ObservatoryHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const contourY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const particleY = useTransform(scrollYProgress, [0, 1], [0, -32]);

  const [spotlightEmotion, setSpotlightEmotion] = useState<EmotionCategory>('Peaceful');
  const spotlightMeta =
    EMOTION_CATEGORIES.find((e) => e.id === spotlightEmotion) ?? EMOTION_CATEGORIES[0];

  const spotlightPlace =
    places.find((p) => p.primaryEmotion === spotlightEmotion) ??
    places.find((p) => p.secondaryEmotion === spotlightEmotion) ??
    places[0];

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden border-b border-[#F5EFE6]/10 bg-[#090D1A] atlas-grid"
    >
      {/* Atmospheric Geographical SVG Contours + Subtle Parallax */}
      <motion.div
        style={{ y: contourY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-55"
      >
        <svg
          viewBox="0 0 1440 760"
          className="h-full w-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <radialGradient id="etho-aurora-cyan" cx="25%" cy="30%" r="48%">
              <stop offset="0%" stopColor="#5CE1E6" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#090D1A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="etho-aurora-coral" cx="80%" cy="62%" r="46%">
              <stop offset="0%" stopColor="#FF6B6B" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#090D1A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="etho-aurora-lavender" cx="55%" cy="20%" r="42%">
              <stop offset="0%" stopColor="#B8B2D8" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#090D1A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1440" height="760" fill="url(#etho-aurora-cyan)" />
          <rect width="1440" height="760" fill="url(#etho-aurora-coral)" />
          <rect width="1440" height="760" fill="url(#etho-aurora-lavender)" />

          {/* Topographic contour paths */}
          <path
            d="M-80 490 C 180 380, 420 580, 740 440 C 1020 320, 1220 470, 1520 350"
            stroke="#B8B2D8"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <path
            d="M-60 540 C 210 430, 460 630, 780 485 C 1060 360, 1260 520, 1520 400"
            stroke="#5CE1E6"
            strokeOpacity="0.14"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
          <path
            d="M-40 240 C 260 150, 510 310, 820 200 C 1100 100, 1290 240, 1500 150"
            stroke="#F5EFE6"
            strokeOpacity="0.09"
            strokeWidth="1"
          />
          <circle
            cx="1050"
            cy="270"
            r="220"
            stroke="#B8B2D8"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="3 7"
          />
          <circle
            cx="1050"
            cy="270"
            r="145"
            stroke="#5CE1E6"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
        </svg>
      </motion.div>

      {/* Floating Atmospheric Coordinate Markers */}
      <motion.div
        style={{ y: particleY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden md:block"
      >
        {FLOATING_COORDS.map((node) => (
          <motion.div
            key={node.label}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0.32, 0.72, 0.32],
              y: [0, -8, 0],
            }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              delay: node.delay,
              ease: 'easeInOut',
            }}
            style={{ left: node.x, top: node.y }}
            className="absolute flex items-center gap-2 font-mono-tabular text-[11px] text-[#B8B2D8]/65"
          >
            <span className="text-[#5CE1E6]">+</span>
            <span>{node.label}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Hero Core Content */}
      <div className="relative mx-auto max-w-[1360px] px-4 pt-14 pb-12 sm:px-6 sm:pt-20 sm:pb-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-3 text-xs tracking-widest text-[#B8B2D8] uppercase">
              <span>Interactive Emotional Atlas</span>
              <span aria-hidden="true" className="text-[#FF6B6B]">
                ·
              </span>
              <span>West Bengal Prototype</span>
            </div>

            <h1 className="font-display text-5xl font-bold tracking-tight text-[#F5EFE6] sm:text-6xl lg:text-[5.25rem] lg:leading-[0.98]">
              ETHOSPACE
            </h1>

            <p className="font-editorial text-2xl italic text-[#F5EFE6]/90 sm:text-3xl lg:text-[2.1rem] text-balance">
              &ldquo;Every place has a feeling.&rdquo;
            </p>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#B8B2D8]">
              Instead of reducing physical spaces to pins and street names, ETHOSPACE maps
              the lived emotional atmosphere created by the people who walk, wait, study,
              and gather inside them.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onExploreEmotions}
                className="inline-flex items-center gap-2.5 rounded-md bg-[#FF6B6B] px-5 py-3 text-sm font-semibold text-[#090D1A] hover:bg-[#ff8585] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Explore the Emotions</span>
              </button>

              <button
                type="button"
                onClick={onShareExperience}
                className="inline-flex items-center gap-2.5 rounded-md border border-[#5CE1E6]/50 bg-[#10172B]/70 px-5 py-3 text-sm font-medium text-[#F5EFE6] hover:border-[#5CE1E6] hover:bg-[#151E36] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6]"
              >
                <Feather className="h-4 w-4 text-[#5CE1E6]" aria-hidden="true" />
                <span>Share Your Experience</span>
              </button>
            </div>
          </motion.div>

          {/* Right Editorial Coordinate Specimen */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 border border-[#F5EFE6]/12 bg-[#10172B]/80 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F5EFE6]/10 pb-3 text-xs text-[#B8B2D8]">
              <span>Atlas Field Ledger</span>
              <span className="font-mono-tabular text-[#5CE1E6]">
                {summary.totalPlaces} Sites
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#B8B2D8]">Recorded Reflections</p>
                <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[#F5EFE6]">
                  {formatCount(summary.totalExperiences)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#B8B2D8]">Mean Resonance</p>
                <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[#5CE1E6]">
                  {summary.averagePei}
                  <span className="text-xs text-[#B8B2D8] font-normal"> / 100</span>
                </p>
              </div>
            </div>

            <p className="mt-4 border-t border-[#F5EFE6]/10 pt-3 text-[11px] leading-relaxed text-[#B8B2D8]/85">
              Demonstration dataset across West Bengal paired with voluntary browser-saved
              visitor reflections. Sample scores are illustrative, not empirical
              measurements.
            </p>
          </motion.div>
        </div>

        {/* Creative Editorial Storytelling Band */}
        <div className="mt-14 border-t border-[#F5EFE6]/12 pt-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-medium tracking-widest text-[#FF6B6B] uppercase">
                Spatial Philosophy
              </p>
              <h2 className="font-editorial text-2xl font-normal leading-snug text-[#F5EFE6] sm:text-3xl text-balance">
                Places are more than coordinates. They are memories, emotions, and
                experiences.
              </h2>
              <p className="text-sm leading-relaxed text-[#B8B2D8] max-w-lg">
                Two people can stand at the exact same latitude and longitude—one finds
                quiet sanctuary, another feels sensory overwhelm. Select an emotion below
                to preview how West Bengal transforms across human perception.
              </p>

              {/* 7 Emotion Selector Strip */}
              <div className="flex flex-wrap gap-2 pt-1">
                {EMOTION_CATEGORIES.map((emo) => {
                  const active = emo.id === spotlightEmotion;
                  return (
                    <button
                      key={emo.id}
                      type="button"
                      onClick={() => setSpotlightEmotion(emo.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#F5EFE6]/45 bg-[#151E36] text-[#F5EFE6]'
                          : 'border-[#F5EFE6]/10 bg-[#0D1324] text-[#B8B2D8] hover:border-[#F5EFE6]/25 hover:text-[#F5EFE6]'
                      }`}
                    >
                      <span style={{ color: emo.hex }} aria-hidden="true">
                        {emo.glyph}
                      </span>
                      <span>{emo.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Spotlight Specimen Card */}
            <div className="lg:col-span-6">
              {spotlightPlace && (
                <motion.div
                  key={`${spotlightEmotion}-${spotlightPlace.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="border border-[#F5EFE6]/15 bg-[#10172B] p-6 transition-colors"
                  style={{
                    backgroundImage: `radial-gradient(circle at 88% 18%, ${spotlightMeta.atmosphereBg}, transparent 58%)`,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B2D8]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#F5EFE6]">
                      <span style={{ color: spotlightMeta.hex }} aria-hidden="true">
                        {spotlightMeta.glyph}
                      </span>
                      <span>{spotlightMeta.label} Resonance</span>
                    </span>
                    <span className="font-mono-tabular">
                      {formatCoordinates(spotlightPlace.coordinates)}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-semibold text-[#F5EFE6]">
                    {spotlightPlace.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#B8B2D8]">
                    {spotlightPlace.location} · {spotlightPlace.city}
                  </p>

                  <p className="mt-4 font-editorial text-base italic leading-relaxed text-[#F5EFE6]/90">
                    &ldquo;{spotlightPlace.emotionalIdentity}&rdquo;
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#B8B2D8]">
                    {spotlightPlace.relatedImpressions.map((imp, idx) => (
                      <span key={imp} className="inline-flex items-center gap-2">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-[#F5EFE6]/25">
                            /
                          </span>
                        )}
                        <span>{imp}</span>
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5EFE6]/10 pt-4">
                    <button
                      type="button"
                      onClick={() => onFilterByEmotion(spotlightEmotion)}
                      className="text-xs font-medium text-[#5CE1E6] hover:underline underline-offset-4"
                    >
                      Filter atlas by {spotlightEmotion}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPlace(spotlightPlace.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5EFE6] hover:text-[#FF6B6B] transition-colors"
                    >
                      <span>Open Place Dossier</span>
                      <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
