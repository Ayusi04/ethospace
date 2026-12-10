import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDownRight, Compass, Feather, Radar, Sparkles } from 'lucide-react';
import { MouseEvent, useRef, useState } from 'react';
import afterHoursPhoto from '../../assets/images/corner_after_hours_tea_window_1796910111280.jpg';
import greenCourtyardPhoto from '../../assets/images/corner_green_courtyard_cafe_1796910108521.jpg';
import artGalleryPhoto from '../../assets/images/viberadar_art_gallery_1796910956092.jpg';
import botanicalGardenPhoto from '../../assets/images/viberadar_botanical_garden_1796910954960.jpg';
import indieBookstorePhoto from '../../assets/images/viberadar_indie_bookstore_1796910955365.jpg';
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
import {
  EmotionCategory,
  ObservatoryAggregateSummary,
  PlaceRecord,
} from '../../types/place';
import { formatCoordinates, formatCount } from '../../utils/formatters';
import { MagneticButton } from '../motion/MagneticButton';

interface ObservatoryHeroProps {
  summary: ObservatoryAggregateSummary;
  places: PlaceRecord[];
  onExploreEmotions: () => void;
  onShareExperience: () => void;
  onFilterByEmotion: (emotion: EmotionCategory) => void;
  onSelectPlace: (placeId: string) => void;
  onOpenVibeRadar?: () => void;
  onOpenHiddenCorners?: () => void;
}

interface FloatingPhotoItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  emotion: EmotionCategory;
  rotate: number;
  depth: number;
  positionClass: string;
  accentHex: string;
}

const FLOATING_GALLERY: FloatingPhotoItem[] = [
  {
    id: 'garden',
    src: botanicalGardenPhoto,
    alt: 'Shaded botanical conservatory pathway at dusk',
    caption: 'Quiet canopies · Peaceful',
    emotion: 'Peaceful',
    rotate: -5.2,
    depth: 24,
    positionClass: 'lg:top-0 lg:left-4 lg:w-52 lg:z-20',
    accentHex: '#A9DFC9',
  },
  {
    id: 'bookstore',
    src: indieBookstorePhoto,
    alt: 'Misted window inside an independent neighbourhood bookstore',
    caption: 'Rainlit stacks · Nostalgic',
    emotion: 'Nostalgic',
    rotate: 3.8,
    depth: -20,
    positionClass: 'lg:top-6 lg:right-2 lg:w-56 lg:z-10',
    accentHex: '#F6AE8D',
  },
  {
    id: 'courtyard',
    src: greenCourtyardPhoto,
    alt: 'Sunlit courtyard café framed by potted ferns',
    caption: 'Courtyard sun · Joyful',
    emotion: 'Joyful',
    rotate: -2.2,
    depth: 14,
    positionClass: 'lg:top-36 lg:left-1/3 lg:w-44 lg:z-30',
    accentHex: '#F7D97E',
  },
  {
    id: 'gallery',
    src: artGalleryPhoto,
    alt: 'Warmly lit plaster walls in an intimate art studio gallery',
    caption: 'Studio stillness · Inspiring',
    emotion: 'Inspiring',
    rotate: 2.6,
    depth: 18,
    positionClass: 'lg:bottom-2 lg:left-8 lg:w-48 lg:z-20',
    accentHex: '#FBF7F0',
  },
  {
    id: 'twilight',
    src: afterHoursPhoto,
    alt: 'Evening lamp reflection at a quiet tea window',
    caption: 'Amber twilight · Energetic',
    emotion: 'Energetic',
    rotate: -3.4,
    depth: -24,
    positionClass: 'lg:bottom-4 lg:right-8 lg:w-48 lg:z-20',
    accentHex: '#FF6B5A',
  },
];

const HERO_LETTERS = 'ETHOSPACE'.split('');

const MARQUEE_TOKENS = [
  'EVERY PLACE HAS A FEELING',
  'MISTED WINDOWS & QUIET BENCHES',
  'VIBERADAR LIVE DISCOVERY',
  'HIDDEN CORNERS COLLECTION',
  'ARCHITECTURAL MEMORY',
  'BOTANICAL SHELTER',
];

export function ObservatoryHero({
  summary,
  places,
  onExploreEmotions,
  onShareExperience,
  onFilterByEmotion,
  onSelectPlace,
  onOpenVibeRadar,
  onOpenHiddenCorners,
}: ObservatoryHeroProps) {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const illustrationY = useTransform(scrollYProgress, [0, 1], [0, 56]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const [spotlightEmotion, setSpotlightEmotion] = useState<EmotionCategory>('Peaceful');
  const spotlightMeta =
    EMOTION_CATEGORIES.find((e) => e.id === spotlightEmotion) ?? EMOTION_CATEGORIES[0];

  const spotlightPlace =
    places.find((p) => p.primaryEmotion === spotlightEmotion) ??
    places.find((p) => p.secondaryEmotion === spotlightEmotion) ??
    places[0];

  const handlePointerMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(normX);
    mouseY.set(normY);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative overflow-hidden border-b border-[#FBF7F0]/10 bg-[#130E1E] editorial-grain"
    >
      {/* Animated Botanical & Cartographic Illustrations */}
      <motion.div
        style={prefersReduced ? undefined : { y: illustrationY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 820"
          className="h-full w-full object-cover opacity-70"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <motion.path
            d="M-80 540 C 210 380, 480 610, 780 440 C 1070 280, 1260 490, 1520 330"
            stroke="#C7B8E8"
            strokeOpacity="0.2"
            strokeWidth="1.3"
            initial={prefersReduced ? undefined : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.path
            d="M30 165 C 320 275, 580 75, 900 215 C 1170 330, 1360 155, 1510 115"
            stroke="#FF6B5A"
            strokeOpacity="0.2"
            strokeWidth="1.1"
            strokeDasharray="6 7"
            initial={prefersReduced ? undefined : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          />
          {/* Compass Rose + Location Pin Illustration */}
          <g transform="translate(1220, 110)" opacity="0.26" stroke="#F7D97E" strokeWidth="1.2">
            <circle cx="0" cy="0" r="46" strokeDasharray="3 5" />
            <circle cx="0" cy="0" r="24" />
            <path d="M0 -58 L0 58 M-58 0 L58 0" />
            <path d="M-12 -12 L0 -32 L12 -12 L32 0 L12 12 L0 32 L-12 12 L-32 0 Z" />
          </g>
          {/* Decorative Botanical Sprig */}
          <g transform="translate(76, 560)" opacity="0.28" stroke="#F6AE8D" strokeWidth="1.25">
            <path d="M0 120 C 16 70, 46 34, 82 0" />
            <path d="M24 82 C 4 66, 2 46, 26 48 C 40 50, 36 72, 24 82 Z" />
            <path d="M48 52 C 72 48, 84 26, 58 20 C 46 16, 38 38, 48 52 Z" />
          </g>
        </svg>
      </motion.div>

      <div className="relative mx-auto max-w-[1360px] px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8">
        {/* Asymmetric Exhibition Header Line */}
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#FBF7F0]/12 pb-4 text-xs tracking-widest text-[#C7B8E8] uppercase"
        >
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#FF6B5A]" aria-hidden="true" />
            <span>Interactive Discovery Universe</span>
          </span>
          <span className="font-mono-tabular text-[#F7D97E]">
            Issue No. 04 · Every place has a feeling
          </span>
        </motion.div>

        {/* Monumental Asymmetric ETHOSPACE Title Block */}
        <div className="mt-8 lg:mt-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-9">
              <h1
                aria-label="ETHOSPACE — Every place has a feeling"
                className="font-display font-bold tracking-[-0.04em] leading-[0.88] text-[#FBF7F0] select-none"
                style={{ fontSize: 'clamp(3.2rem, 9.2vw, 7.6rem)' }}
              >
                {HERO_LETTERS.map((letter, idx) => (
                  <span
                    key={`${letter}-${idx}`}
                    className="inline-block overflow-hidden align-bottom"
                  >
                    <motion.span
                      initial={prefersReduced ? undefined : { y: '112%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.62,
                        delay: 0.04 + idx * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`inline-block ${
                        idx >= 4 ? 'text-[#F7D97E]' : 'text-[#FBF7F0]'
                      }`}
                    >
                      {letter}
                    </motion.span>
                  </span>
                ))}
              </h1>
            </div>

            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-3 lg:pb-2"
            >
              <p className="font-editorial italic text-xl sm:text-2xl leading-snug text-[#F6AE8D]">
                Every place has a feeling.
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#C7B8E8]">
                Not pins on a grid—living atmospheres shaped by quiet windows, crowds,
                memory, and light.
              </p>
            </motion.div>
          </div>
        </div>

        {/* Asymmetric Split: Floating Photo Montage (offset left/top) & Action Deck (offset right) */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left 7 Cols: Layered Floating Destination Photographs */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:relative lg:block lg:h-[430px]">
              {FLOATING_GALLERY.map((photo, idx) => (
                <FloatingHeroPhoto
                  key={photo.id}
                  photo={photo}
                  index={idx}
                  smoothX={smoothX}
                  smoothY={smoothY}
                  prefersReduced={Boolean(prefersReduced)}
                  onSelect={() => onFilterByEmotion(photo.emotion)}
                />
              ))}

              {/* Floating Orbital Stamp Prompt */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReduced
                    ? undefined
                    : { rotate: [0, 8, -4, 0], y: [0, -7, 0] }
                }
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none hidden lg:flex absolute right-14 top-1/2 -translate-y-1/2 h-24 w-24 items-center justify-center rounded-full border border-[#F7D97E]/45 bg-[#1D162B]/90 backdrop-blur-sm z-40 shadow-xl"
              >
                <span className="font-editorial italic text-xs text-[#F7D97E] text-center leading-tight px-2">
                  Tap a frame to filter mood
                </span>
              </motion.div>
            </div>
          </div>

          {/* Right 5 Cols: Editorial Lead, Magnetic CTAs, Universe Jumps */}
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-6">
            <motion.p
              initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm sm:text-base leading-relaxed text-[#FBF7F0]/88"
            >
              Wander an interactive atlas where emotions become navigation. Drift through
              curated hidden corners, scan nearby creative sanctuaries on VibeRadar, and
              uncover how neighbourhoods make real people feel.
            </motion.p>

            {/* Primary Magnetic Action Buttons */}
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3"
            >
              <MagneticButton
                onClick={onExploreEmotions}
                cursorLabel="Enter"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#FF6B5A] px-5 py-3 text-sm font-semibold text-[#130E1E] hover:bg-[#ff8375] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D97E]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Enter the Universe</span>
              </MagneticButton>

              <MagneticButton
                onClick={onShareExperience}
                cursorLabel="Write"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-[#F7D97E]/55 bg-[#1D162B] px-5 py-3 text-sm font-medium text-[#FBF7F0] hover:border-[#F7D97E] hover:bg-[#261E3A] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D97E]"
              >
                <Feather className="h-4 w-4 text-[#F7D97E]" aria-hidden="true" />
                <span>Share a Feeling</span>
              </MagneticButton>
            </motion.div>

            {/* Quick Portal Links to VibeRadar & Hidden Corners */}
            {(onOpenVibeRadar || onOpenHiddenCorners) && (
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#C7B8E8]">
                {onOpenVibeRadar && (
                  <button
                    type="button"
                    onClick={onOpenVibeRadar}
                    className="inline-flex items-center gap-1.5 font-medium text-[#F7D97E] hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Launch VibeRadar</span>
                  </button>
                )}
                {onOpenHiddenCorners && (
                  <button
                    type="button"
                    onClick={onOpenHiddenCorners}
                    className="inline-flex items-center gap-1.5 font-medium text-[#F6AE8D] hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Explore Hidden Corners</span>
                  </button>
                )}
              </div>
            )}

            {/* Quiet Field Figures Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#FBF7F0]/12 pt-5 text-xs text-[#C7B8E8]">
              <span>
                <strong className="font-mono-tabular text-[#FBF7F0]">
                  {summary.totalPlaces}
                </strong>{' '}
                mapped places
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="font-mono-tabular text-[#FBF7F0]">
                  {formatCount(summary.totalExperiences)}
                </strong>{' '}
                shared impressions
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Mean resonance{' '}
                <strong className="font-mono-tabular text-[#F7D97E]">
                  {summary.averagePei}/100
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Moving Editorial Marquee Strip */}
        <div
          aria-hidden="true"
          className="mt-12 overflow-hidden border-y border-[#FBF7F0]/12 bg-[#1D162B]/65 py-3"
        >
          <div className="editorial-marquee-track items-center gap-8 text-[11px] font-medium tracking-[0.22em] text-[#C7B8E8] uppercase">
            {[...MARQUEE_TOKENS, ...MARQUEE_TOKENS].map((token, idx) => (
              <span key={`${token}-${idx}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{token}</span>
                <span className="text-[#FF6B5A]">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Storytelling Spotlight Band */}
        <div className="mt-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-medium tracking-widest text-[#FF6B5A] uppercase">
                Spatial Philosophy
              </p>
              <h2 className="font-editorial text-2xl font-normal leading-snug text-[#FBF7F0] sm:text-3xl text-balance">
                Two people can stand at the exact same latitude—one finds quiet sanctuary,
                another feels sensory rush.
              </h2>
              <p className="text-sm leading-relaxed text-[#C7B8E8] max-w-lg">
                Select an emotion below to shift the specimen lens and preview a living
                atmosphere from the atlas.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {EMOTION_CATEGORIES.map((emo) => {
                  const active = emo.id === spotlightEmotion;
                  return (
                    <motion.button
                      key={emo.id}
                      type="button"
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      onClick={() => setSpotlightEmotion(emo.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#F7D97E]/70 bg-[#261E3A] text-[#FBF7F0]'
                          : 'border-[#FBF7F0]/12 bg-[#1D162B] text-[#C7B8E8] hover:border-[#FBF7F0]/30 hover:text-[#FBF7F0]'
                      }`}
                    >
                      <span style={{ color: emo.hex }} aria-hidden="true">
                        {emo.glyph}
                      </span>
                      <span>{emo.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Spotlight Specimen Card */}
            <div className="lg:col-span-6">
              {spotlightPlace && (
                <motion.div
                  key={`${spotlightEmotion}-${spotlightPlace.id}`}
                  initial={prefersReduced ? undefined : { opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative overflow-hidden border border-[#FBF7F0]/15 bg-[#1D162B] p-6"
                  style={{
                    backgroundImage: `radial-gradient(circle at 88% 18%, ${spotlightMeta.atmosphereBg}, transparent 58%)`,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C7B8E8]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#FBF7F0]">
                      <span style={{ color: spotlightMeta.hex }} aria-hidden="true">
                        {spotlightMeta.glyph}
                      </span>
                      <span>{spotlightMeta.label} Resonance</span>
                    </span>
                    <span className="font-mono-tabular">
                      {formatCoordinates(spotlightPlace.coordinates)}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row gap-4 sm:items-center">
                    <img
                      src={greenCourtyardPhoto}
                      alt={spotlightPlace.name}
                      referrerPolicy="no-referrer"
                      className="h-20 w-full sm:w-24 object-cover border border-[#FBF7F0]/15 shrink-0"
                    />
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#FBF7F0]">
                        {spotlightPlace.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#C7B8E8]">
                        {spotlightPlace.location} · {spotlightPlace.city}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 font-editorial text-base italic leading-relaxed text-[#FBF7F0]/90">
                    &ldquo;{spotlightPlace.emotionalIdentity}&rdquo;
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#C7B8E8]">
                    {spotlightPlace.relatedImpressions.map((imp, idx) => (
                      <span key={imp} className="inline-flex items-center gap-2">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-[#FBF7F0]/25">
                            /
                          </span>
                        )}
                        <span>{imp}</span>
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#FBF7F0]/12 pt-4">
                    <button
                      type="button"
                      onClick={() => onFilterByEmotion(spotlightEmotion)}
                      className="text-xs font-medium text-[#F7D97E] hover:underline underline-offset-4"
                    >
                      Filter universe by {spotlightEmotion}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPlace(spotlightPlace.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FBF7F0] hover:text-[#FF6B5A] transition-colors"
                    >
                      <span>Open Place Story</span>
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

interface FloatingHeroPhotoProps {
  photo: FloatingPhotoItem;
  index: number;
  smoothX: ReturnType<typeof useSpring>;
  smoothY: ReturnType<typeof useSpring>;
  prefersReduced: boolean;
  onSelect: () => void;
}

function FloatingHeroPhoto({
  photo,
  index,
  smoothX,
  smoothY,
  prefersReduced,
  onSelect,
}: FloatingHeroPhotoProps) {
  const x = useTransform(smoothX, [-0.5, 0.5], [-photo.depth, photo.depth]);
  const y = useTransform(smoothY, [-0.5, 0.5], [-photo.depth * 0.75, photo.depth * 0.75]);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      data-cursor={photo.emotion}
      initial={
        prefersReduced
          ? undefined
          : { opacity: 0, y: 26, scale: 0.94, rotate: photo.rotate * 1.35 }
      }
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: photo.rotate,
      }}
      transition={{
        duration: 0.65,
        delay: 0.14 + index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={prefersReduced ? undefined : { scale: 1.06, rotate: 0, zIndex: 50 }}
      style={prefersReduced ? undefined : { x, y }}
      className={`group relative overflow-hidden border border-[#FBF7F0]/25 bg-[#FBF7F0] p-2 pb-6 text-left shadow-2xl transition-shadow hover:shadow-[0_24px_52px_rgba(0,0,0,0.68)] lg:absolute ${photo.positionClass}`}
    >
      <div className="relative h-28 sm:h-32 lg:h-36 w-full overflow-hidden bg-[#130E1E]">
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="font-editorial italic text-[11px] text-[#130E1E] truncate">
          {photo.caption}
        </span>
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: photo.accentHex }}
          aria-hidden="true"
        />
      </div>
    </motion.button>
  );
}
