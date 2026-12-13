import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDownRight, Compass, Navigation } from 'lucide-react';
import { MouseEvent, useRef } from 'react';
import heroLandscape from '../../assets/images/hero_atmospheric_landscape_1796912946040.webp';
import { VERIFIED_HIDDEN_CORNERS } from '../../data/hiddenCornersData';
import { ATLAS_LANDMARK_WIKI_TITLES } from '../../data/landmarkWikiTitles';
import { WEST_BENGAL_PLACES } from '../../data/westBengalPlaces';
import { Coordinates, EmotionCategory, ObservatoryAggregateSummary } from '../../types/place';
import { formatCount } from '../../utils/formatters';
import { PlacePhoto } from '../common/PlacePhoto';
import { MagneticButton } from '../motion/MagneticButton';

interface ObservatoryHeroProps {
  summary: ObservatoryAggregateSummary;
  onExploreEmotions: () => void;
  onFindNearMe: () => void;
  onFilterByEmotion: (emotion: EmotionCategory) => void;
  onOpenHiddenGems: () => void;
}

const HERO_LETTERS = 'ETHOSPACE'.split('');

const MARQUEE_TOKENS = [
  'SOME PLACES JUST FEEL DIFFERENT',
  'SERENE SANCTUARIES & MISTED WINDOWS',
  'LIVE NEARBY DISCOVERY',
  'HIDDEN CAFÉS, GARDENS & ART SPACES',
  'MOOD-GUIDED ATLAS',
];

interface HeroFloatingCard {
  id: string;
  placeKey: string;
  placeName: string;
  city: string;
  coordinates?: Coordinates;
  wikiTitle?: string;
  categoryHint?: string;
  alt: string;
  label: string;
  moodLabel: string;
  emotion: EmotionCategory;
  depth: number;
  rotate: number;
  className: string;
}

const amoliCorner = VERIFIED_HIDDEN_CORNERS.find((c) => c.id === 'osm-12469343131');
const sarobarPlace = WEST_BENGAL_PLACES.find((p) => p.id === 'wb-rabindra-sarobar');
const afterHoursCorner = VERIFIED_HIDDEN_CORNERS.find((c) => c.id === 'osm-10682505618');

const HERO_VIGNETTES: HeroFloatingCard[] = [
  {
    id: 'sanctuary',
    placeKey: amoliCorner?.id ?? 'osm-12469343131',
    placeName: amoliCorner?.name ?? 'Amoli',
    city: amoliCorner?.city ?? 'Santiniketan',
    coordinates: amoliCorner?.coordinates,
    categoryHint: amoliCorner?.placeKind ?? 'Café',
    alt: 'Amoli Courtyard in Santiniketan',
    label: 'Amoli · Santiniketan',
    moodLabel: 'Serene',
    emotion: 'Peaceful',
    depth: 22,
    rotate: -3.5,
    className: 'lg:top-4 lg:right-8 lg:w-52 lg:z-20',
  },
  {
    id: 'garden',
    placeKey: sarobarPlace?.id ?? 'wb-rabindra-sarobar',
    placeName: sarobarPlace?.name ?? 'Rabindra Sarobar Lake & Park',
    city: sarobarPlace?.city ?? 'Kolkata',
    coordinates: sarobarPlace?.coordinates,
    wikiTitle: ATLAS_LANDMARK_WIKI_TITLES['wb-rabindra-sarobar'],
    categoryHint: sarobarPlace?.category ?? 'Parks',
    alt: 'Rabindra Sarobar Lake and Park in Kolkata',
    label: 'Rabindra Sarobar',
    moodLabel: 'Dreamy',
    emotion: 'Lonely',
    depth: -18,
    rotate: 3.2,
    className: 'lg:top-44 lg:right-52 lg:w-44 lg:z-30',
  },
  {
    id: 'afterhours',
    placeKey: afterHoursCorner?.id ?? 'osm-10682505618',
    placeName: afterHoursCorner?.name ?? 'Cheese Cherry Pineapple',
    city: afterHoursCorner?.city ?? 'Kolkata',
    coordinates: afterHoursCorner?.coordinates,
    categoryHint: afterHoursCorner?.placeKind ?? 'Café',
    alt: 'Cheese Cherry Pineapple in Kolkata',
    label: 'Kalighat Evening Spot',
    moodLabel: 'Cozy',
    emotion: 'Nostalgic',
    depth: 16,
    rotate: -2.2,
    className: 'lg:bottom-4 lg:right-14 lg:w-48 lg:z-20',
  },
];

export function ObservatoryHero({
  summary,
  onExploreEmotions,
  onFindNearMe,
  onFilterByEmotion,
  onOpenHiddenGems,
}: ObservatoryHeroProps) {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgScrollY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 100, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 100, damping: 22 });

  const compassX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const compassY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[calc(100vh-64px)] flex flex-col justify-between overflow-hidden border-b border-[#F5EFE2]/12 bg-[#0E231B]"
    >
      {/* Full-Bleed Parallax Atmospheric Landscape */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReduced
            ? undefined
            : {
                y: bgScrollY,
                scale: bgScale,
              }
        }
        className="pointer-events-none absolute inset-0"
      >
        <img
          src={heroLandscape}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-55"
        />
      </motion.div>

      {/* Deep Forest Green & Muted Lavender Atmospheric Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E231B]/82 via-[#0E231B]/52 to-[#0E231B]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 35%, rgba(14, 35, 27, 0.72), transparent 58%), radial-gradient(circle at 82% 24%, rgba(198, 183, 226, 0.18), transparent 48%), radial-gradient(circle at 70% 85%, rgba(216, 255, 75, 0.08), transparent 45%)',
        }}
      />

      {/* Organic Botanical Curves + Animated Compass Decorative Layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-65"
          fill="none"
        >
          <motion.path
            d="M-80 610 C 260 440, 560 660, 910 470 C 1180 325, 1340 460, 1520 310"
            stroke="#C6B7E2"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            initial={prefersReduced ? undefined : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.path
            d="M40 165 C 340 285, 620 95, 950 225 C 1220 330, 1370 165, 1510 120"
            stroke="#D8FF4B"
            strokeOpacity="0.2"
            strokeWidth="1"
            strokeDasharray="5 7"
            initial={prefersReduced ? undefined : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        {/* Floating Animated Compass Rose */}
        <motion.div
          style={prefersReduced ? undefined : { x: compassX, y: compassY }}
          className="hidden md:flex absolute right-[32%] top-14 items-center justify-center opacity-40"
        >
          <motion.svg
            viewBox="0 0 140 140"
            className="h-28 w-28 text-[#D8FF4B]"
            fill="none"
            animate={prefersReduced ? undefined : { rotate: 360 }}
            transition={{ duration: 54, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="70" cy="70" r="56" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 5" />
            <circle cx="70" cy="70" r="34" stroke="#C6B7E2" strokeWidth="0.9" />
            <path d="M70 4 L70 136 M4 70 L136 70" stroke="#F5EFE2" strokeOpacity="0.35" strokeWidth="0.8" />
            <path
              d="M70 18 L79 61 L122 70 L79 79 L70 122 L61 79 L18 70 L61 61 Z"
              stroke="currentColor"
              strokeWidth="1.1"
              fill="rgba(216, 255, 75, 0.06)"
            />
          </motion.svg>
        </motion.div>
      </div>

      {/* Main Full-Screen Hero Content */}
      <div className="relative mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-between px-4 pt-8 pb-8 sm:px-6 sm:pt-12 lg:px-8">
        {/* Top Editorial Masthead Row */}
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE2]/15 pb-4 text-xs tracking-[0.2em] text-[#C6B7E2] uppercase"
        >
          <span>Emotional Atlas · Living Places</span>
          <span className="font-mono-tabular text-[#D8FF4B]">
            {summary.totalPlaces} Mapped Places · {formatCount(summary.totalExperiences)} Feelings
          </span>
        </motion.div>

        {/* Center Asymmetric Split: Expressive ETHOSPACE + Headline + CTAs | Floating Vignettes */}
        <div className="my-auto py-8 lg:py-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            {/* Large Expressive ETHOSPACE Display */}
            <div
              aria-label="ETHOSPACE"
              className="font-display font-bold tracking-[-0.04em] leading-[0.88] text-[#F5EFE2] select-none"
              style={{ fontSize: 'clamp(2.9rem, 7.6vw, 6.2rem)' }}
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
                      delay: 0.03 + idx * 0.038,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`inline-block ${
                      idx >= 4 ? 'text-[#D8FF4B]' : 'text-[#F5EFE2]'
                    }`}
                  >
                    {letter}
                  </motion.span>
                </span>
              ))}
            </div>

            {/* Required Hero Headline */}
            <motion.h1
              initial={prefersReduced ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="font-editorial italic font-normal text-3xl sm:text-4xl lg:text-5xl leading-[1.12] text-[#F5EFE2] text-balance max-w-2xl"
            >
              Some places just feel different.
            </motion.h1>

            {/* Supporting Text Introducing Mood-Based Place Discovery */}
            <motion.p
              initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl text-sm sm:text-base leading-relaxed text-[#F5EFE2]/88"
            >
              Explore an interactive world where places are guided by mood rather than
              stars. Wander into serene gardens, cozy reading windows, artistic corners,
              and live discoveries around where you stand.
            </motion.p>

            {/* Two Animated Magnetic CTA Buttons */}
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <MagneticButton
                onClick={onExploreEmotions}
                cursorLabel="Explore"
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-md bg-[#D8FF4B] px-6 py-3 text-sm font-semibold text-[#0E231B] hover:bg-[#e5ff80] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EFE2]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Explore the World</span>
              </MagneticButton>

              <MagneticButton
                onClick={onFindNearMe}
                cursorLabel="Locate"
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-md border border-[#F5EFE2]/45 bg-[#143025]/85 px-6 py-3 text-sm font-medium text-[#F5EFE2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
              >
                <Navigation className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
                <span>Find Near Me</span>
              </MagneticButton>

              <button
                type="button"
                onClick={onOpenHiddenGems}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-medium text-[#C6B7E2] hover:text-[#D8FF4B] transition-colors whitespace-nowrap"
              >
                <span>Jump to Hidden Gems</span>
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          </div>

          {/* Right 5 Cols: Floating Interactive Parallax Photography Vignettes */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:relative lg:block lg:h-[400px]">
              {HERO_VIGNETTES.map((card, idx) => (
                <FloatingVignette
                  key={card.id}
                  card={card}
                  index={idx}
                  smoothX={smoothX}
                  smoothY={smoothY}
                  prefersReduced={Boolean(prefersReduced)}
                  onSelect={() => onFilterByEmotion(card.emotion)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Moving Editorial Ribbon */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-[#F5EFE2]/12 bg-[#143025]/70 py-2.5 backdrop-blur-sm"
        >
          <div className="editorial-marquee-track items-center gap-8 text-[11px] font-medium tracking-[0.22em] text-[#C6B7E2] uppercase">
            {[...MARQUEE_TOKENS, ...MARQUEE_TOKENS].map((token, idx) => (
              <span
                key={`${token}-${idx}`}
                className="inline-flex items-center gap-8 whitespace-nowrap"
              >
                <span>{token}</span>
                <span className="text-[#D8FF4B]">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

interface FloatingVignetteProps {
  card: HeroFloatingCard;
  index: number;
  smoothX: ReturnType<typeof useSpring>;
  smoothY: ReturnType<typeof useSpring>;
  prefersReduced: boolean;
  onSelect: () => void;
}

function FloatingVignette({
  card,
  index,
  smoothX,
  smoothY,
  prefersReduced,
  onSelect,
}: FloatingVignetteProps) {
  const x = useTransform(smoothX, [-0.5, 0.5], [-card.depth, card.depth]);
  const y = useTransform(smoothY, [-0.5, 0.5], [-card.depth * 0.75, card.depth * 0.75]);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      data-cursor={card.moodLabel}
      initial={
        prefersReduced
          ? undefined
          : { opacity: 0, y: 24, scale: 0.94, rotate: card.rotate * 1.4 }
      }
      animate={
        prefersReduced
          ? { opacity: 1 }
          : {
              opacity: 1,
              y: [0, index % 2 === 0 ? -6 : 6, 0],
              scale: 1,
              rotate: card.rotate,
            }
      }
      transition={{
        opacity: { duration: 0.6, delay: 0.18 + index * 0.1 },
        scale: { duration: 0.6, delay: 0.18 + index * 0.1 },
        y: prefersReduced
          ? undefined
          : {
              duration: 5.5 + index * 0.9,
              repeat: Infinity,
              ease: 'easeInOut',
            },
      }}
      whileHover={prefersReduced ? undefined : { scale: 1.06, rotate: 0, zIndex: 50 }}
      style={prefersReduced ? undefined : { x, y }}
      className={`group relative overflow-hidden border border-[#F5EFE2]/30 bg-[#F5EFE2] p-2 pb-5 text-left shadow-2xl transition-shadow hover:shadow-[0_24px_52px_rgba(0,0,0,0.65)] lg:absolute ${card.className}`}
    >
      <PlacePhoto
        placeKey={card.placeKey}
        name={card.placeName}
        city={card.city}
        coordinates={card.coordinates}
        wikiTitle={card.wikiTitle}
        categoryHint={card.categoryHint}
        lazy={false}
        showAttribution={false}
        alt={card.alt}
        className="h-28 sm:h-32 lg:h-36 w-full"
        imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="font-editorial italic text-[11px] font-medium text-[#0E231B] truncate">
          {card.label}
        </span>
        <span className="font-mono-tabular text-[10px] font-semibold text-[#143025] shrink-0">
          {card.moodLabel}
        </span>
      </div>
    </motion.button>
  );
}
