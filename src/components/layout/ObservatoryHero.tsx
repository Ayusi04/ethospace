import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDownRight, Compass, Feather } from 'lucide-react';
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
}

const FLOATING_GALLERY: FloatingPhotoItem[] = [
  {
    id: 'garden',
    src: botanicalGardenPhoto,
    alt: 'Shaded botanical conservatory pathway at dusk',
    caption: 'Quiet canopies · Peaceful',
    emotion: 'Peaceful',
    rotate: -4.5,
    depth: 22,
    positionClass: 'lg:top-2 lg:left-2 lg:w-52 lg:z-20',
  },
  {
    id: 'bookstore',
    src: indieBookstorePhoto,
    alt: 'Misted window inside an independent neighbourhood bookstore',
    caption: 'Rainlit stacks · Nostalgic',
    emotion: 'Nostalgic',
    rotate: 3.5,
    depth: -18,
    positionClass: 'lg:top-10 lg:right-2 lg:w-56 lg:z-10',
  },
  {
    id: 'gallery',
    src: artGalleryPhoto,
    alt: 'Warmly lit plaster walls in an intimate art studio gallery',
    caption: 'Studio stillness · Inspiring',
    emotion: 'Inspiring',
    rotate: 2.2,
    depth: 15,
    positionClass: 'lg:bottom-2 lg:left-10 lg:w-48 lg:z-30',
  },
  {
    id: 'twilight',
    src: afterHoursPhoto,
    alt: 'Evening lamp reflection at a quiet tea window',
    caption: 'Amber twilight · Joyful',
    emotion: 'Joyful',
    rotate: -2.8,
    depth: -24,
    positionClass: 'lg:bottom-6 lg:right-8 lg:w-48 lg:z-20',
  },
];

const HERO_WORDS = ['Every', 'place', 'leaves', 'an', 'emotional', 'echo.'];

export function ObservatoryHero({
  summary,
  places,
  onExploreEmotions,
  onShareExperience,
  onFilterByEmotion,
  onSelectPlace,
}: ObservatoryHeroProps) {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const illustrationY = useTransform(scrollYProgress, [0, 1], [0, 48]);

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
      className="relative overflow-hidden border-b border-[#F5EFE6]/10 bg-[#090D1A] editorial-grain"
    >
      {/* Floating Decorative Botanical & Celestial Illustrations */}
      <motion.div
        style={prefersReduced ? undefined : { y: illustrationY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Organic flowing ink ribbons */}
        <svg
          viewBox="0 0 1440 760"
          className="h-full w-full object-cover opacity-55"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path
            d="M-80 510 C 200 370, 470 590, 770 430 C 1060 280, 1250 470, 1520 320"
            stroke="#B8B2D8"
            strokeOpacity="0.16"
            strokeWidth="1.2"
          />
          <path
            d="M40 160 C 310 260, 560 70, 890 210 C 1150 320, 1340 160, 1500 120"
            stroke="#FF6B6B"
            strokeOpacity="0.14"
            strokeWidth="1"
            strokeDasharray="5 7"
          />
          {/* Decorative botanical sprig silhouette */}
          <g transform="translate(80, 520)" opacity="0.22" stroke="#6EE7B7" strokeWidth="1.2">
            <path d="M0 110 C 15 65, 42 32, 74 0" />
            <path d="M22 76 C 2 62, 0 42, 24 44 C 36 45, 34 66, 22 76 Z" />
            <path d="M44 48 C 66 44, 78 24, 54 18 C 42 15, 34 36, 44 48 Z" />
          </g>
        </svg>
      </motion.div>

      <div className="relative mx-auto max-w-[1360px] px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8">
        {/* Main Hero Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Staggered Typography & Magnetic CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3 text-xs tracking-widest text-[#B8B2D8] uppercase"
            >
              <span>ETHOSPACE</span>
              <span aria-hidden="true" className="text-[#FF6B6B]">
                ·
              </span>
              <span>Living Atlas of Human Feeling</span>
            </motion.div>

            {/* Staggered Masked Headline */}
            <h1 className="font-editorial text-4xl font-normal tracking-tight text-[#F5EFE6] sm:text-5xl lg:text-[4rem] lg:leading-[1.03] text-balance">
              {HERO_WORDS.map((word, idx) => (
                <span key={word} className="inline-block overflow-hidden mr-[0.26em] align-bottom">
                  <motion.span
                    initial={prefersReduced ? undefined : { y: '110%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: 0.55,
                      delay: 0.06 + idx * 0.065,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`inline-block ${
                      word === 'emotional' ? 'italic text-[#FF6B6B]' : ''
                    }`}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl text-sm sm:text-base leading-relaxed text-[#B8B2D8]"
            >
              Instead of reducing physical spaces to pins and street names, ETHOSPACE
              gathers how neighbourhoods, quiet rooms, gardens, and stations make real
              people feel—pairing expressive storytelling with live local discovery.
            </motion.p>

            {/* Magnetic Action Buttons */}
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <MagneticButton
                onClick={onExploreEmotions}
                cursorLabel="Explore"
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-md bg-[#FF6B6B] px-5 py-3 text-sm font-semibold text-[#090D1A] hover:bg-[#ff8585] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Explore the Emotions</span>
              </MagneticButton>

              <MagneticButton
                onClick={onShareExperience}
                cursorLabel="Write"
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-md border border-[#5CE1E6]/50 bg-[#10172B]/80 px-5 py-3 text-sm font-medium text-[#F5EFE6] hover:border-[#5CE1E6] hover:bg-[#151E36] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6]"
              >
                <Feather className="h-4 w-4 text-[#5CE1E6]" aria-hidden="true" />
                <span>Share Your Experience</span>
              </MagneticButton>
            </motion.div>

            {/* Quiet Field Figures Strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#F5EFE6]/10 pt-5 text-xs text-[#B8B2D8]">
              <span>
                <strong className="font-mono-tabular text-[#F5EFE6]">
                  {summary.totalPlaces}
                </strong>{' '}
                mapped places
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="font-mono-tabular text-[#F5EFE6]">
                  {formatCount(summary.totalExperiences)}
                </strong>{' '}
                shared impressions
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Mean resonance{' '}
                <strong className="font-mono-tabular text-[#5CE1E6]">
                  {summary.averagePei}/100
                </strong>
              </span>
            </div>
          </div>

          {/* Right Column: Floating Mouse-Responsive Destination Photographs */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4 lg:relative lg:block lg:h-[440px]">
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

              {/* Subtle floating archival frame ornament on desktop */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReduced
                    ? undefined
                    : { rotate: [0, 6, 0], y: [0, -6, 0] }
                }
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-24 w-24 items-center justify-center rounded-full border border-[#F5EFE6]/15 bg-[#090D1A]/75 backdrop-blur-sm z-40"
              >
                <span className="font-editorial italic text-xs text-[#F5EFE6]/85 text-center leading-tight px-2">
                  Click any frame
                </span>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Interactive Storytelling Band */}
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
                quiet sanctuary, another feels sensory overwhelm. Tap an emotion to
                reveal how a single region transforms.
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
                          ? 'border-[#F5EFE6]/50 bg-[#151E36] text-[#F5EFE6]'
                          : 'border-[#F5EFE6]/10 bg-[#0D1324] text-[#B8B2D8] hover:border-[#F5EFE6]/25 hover:text-[#F5EFE6]'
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
                  className="relative overflow-hidden border border-[#F5EFE6]/15 bg-[#10172B] p-6"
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

                  <div className="mt-4 flex flex-col sm:flex-row gap-4 sm:items-center">
                    <img
                      src={greenCourtyardPhoto}
                      alt={spotlightPlace.name}
                      referrerPolicy="no-referrer"
                      className="h-20 w-full sm:w-24 object-cover border border-[#F5EFE6]/15 shrink-0"
                    />
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#F5EFE6]">
                        {spotlightPlace.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#B8B2D8]">
                        {spotlightPlace.location} · {spotlightPlace.city}
                      </p>
                    </div>
                  </div>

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
          : { opacity: 0, y: 24, scale: 0.94, rotate: photo.rotate * 1.4 }
      }
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: photo.rotate,
      }}
      transition={{
        duration: 0.65,
        delay: 0.14 + index * 0.09,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={prefersReduced ? undefined : { scale: 1.05, rotate: 0, zIndex: 50 }}
      style={prefersReduced ? undefined : { x, y }}
      className={`group relative overflow-hidden border border-[#F5EFE6]/20 bg-[#F5EFE6] p-2 pb-7 text-left shadow-2xl transition-shadow hover:shadow-[0_24px_48px_rgba(0,0,0,0.65)] lg:absolute ${photo.positionClass}`}
    >
      <div className="relative h-32 sm:h-36 lg:h-40 w-full overflow-hidden bg-[#090D1A]">
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <span className="mt-2 block font-editorial italic text-xs text-[#090D1A] truncate">
        {photo.caption}
      </span>
    </motion.button>
  );
}
