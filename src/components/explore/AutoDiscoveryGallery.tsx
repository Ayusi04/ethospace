import { useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import botanicalGardenPhoto from '../../assets/images/viberadar_botanical_garden_1796910954960.jpg';
import indieBookstorePhoto from '../../assets/images/viberadar_indie_bookstore_1796910955365.jpg';
import librarySanctuaryPhoto from '../../assets/images/viberadar_library_sanctuary_1796910954364.jpg';
import heroLandscapePhoto from '../../assets/images/hero_atmospheric_landscape_1796912946040.jpg';
import { VERIFIED_HIDDEN_CORNERS } from '../../data/hiddenCornersData';
import { WEST_BENGAL_PLACES } from '../../data/westBengalPlaces';

interface AutoDiscoveryGalleryProps {
  onOpenHiddenCorner: (cornerId: string) => void;
  onOpenPlaceDossier: (placeId: string) => void;
}

interface DiscoveryReelItem {
  key: string;
  targetType: 'corner' | 'place';
  targetId: string;
  title: string;
  location: string;
  category: string;
  moodLabel: string;
  caption: string;
  image: string;
  coordinates: string;
}

export function AutoDiscoveryGallery({
  onOpenHiddenCorner,
  onOpenPlaceDossier,
}: AutoDiscoveryGalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pauseTimeoutRef = useRef<number | null>(null);

  const [isUserPlaying, setIsUserPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  const items: DiscoveryReelItem[] = useMemo(() => {
    const cornerHighlights: DiscoveryReelItem[] = VERIFIED_HIDDEN_CORNERS.slice(0, 6).map(
      (c) => ({
        key: `corner-${c.id}`,
        targetType: 'corner',
        targetId: c.id,
        title: c.name,
        location: `${c.neighbourhood}, ${c.city}`,
        category: c.placeKind,
        moodLabel: c.categories[0] ?? 'Hidden Corner',
        caption: c.personality,
        image: c.photos[0],
        coordinates: `${c.coordinates.lat.toFixed(2)}°N, ${c.coordinates.lng.toFixed(2)}°E`,
      })
    );

    const placePhotos: Record<string, string> = {
      'wb-presidency-university': librarySanctuaryPhoto,
      'wb-rabindra-sarobar': botanicalGardenPhoto,
      'wb-college-street-boi-para': indieBookstorePhoto,
      'wb-darjeeling-chowrasta': heroLandscapePhoto,
    };

    const atlasHighlights: DiscoveryReelItem[] = WEST_BENGAL_PLACES.filter((p) =>
      Boolean(placePhotos[p.id])
    ).map((p) => ({
      key: `place-${p.id}`,
      targetType: 'place',
      targetId: p.id,
      title: p.name,
      location: `${p.location}, ${p.city}`,
      category: p.category,
      moodLabel: p.primaryEmotion,
      caption: p.overview,
      image: placePhotos[p.id],
      coordinates: `${p.coordinates.lat.toFixed(2)}°N, ${p.coordinates.lng.toFixed(2)}°E`,
    }));

    return [
      cornerHighlights[0],
      atlasHighlights[0],
      cornerHighlights[1],
      atlasHighlights[1],
      cornerHighlights[2],
      atlasHighlights[2],
      cornerHighlights[4],
      atlasHighlights[3],
      cornerHighlights[5],
    ].filter(Boolean);
  }, []);

  const loopItems = useMemo(() => [...items, ...items], [items]);

  const shouldAutoScroll =
    !prefersReducedMotion &&
    isUserPlaying &&
    !isHovered &&
    !isFocusWithin &&
    !isInteracting;

  const pauseTemporarily = (ms = 2600) => {
    setIsInteracting(true);
    if (pauseTimeoutRef.current !== null) {
      window.clearTimeout(pauseTimeoutRef.current);
    }
    pauseTimeoutRef.current = window.setTimeout(() => {
      setIsInteracting(false);
    }, ms);
  };

  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current !== null) {
        window.clearTimeout(pauseTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!shouldAutoScroll) return;

    let rafId = 0;
    let lastTs = performance.now();
    let carry = 0;

    const tick = (now: number) => {
      const el = trackRef.current;
      const dt = Math.min(now - lastTs, 48);
      lastTs = now;

      if (el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          carry += dt * 0.055; // smooth ~55px/sec drift
          if (carry >= 1) {
            const step = Math.floor(carry);
            carry -= step;
            el.scrollLeft += step;
            if (el.scrollLeft >= halfWidth) {
              el.scrollLeft -= halfWidth;
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [shouldAutoScroll]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    pauseTemporarily(3200);
    el.scrollBy({
      left: direction * 340,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleOpenItem = (item: DiscoveryReelItem) => {
    if (item.targetType === 'corner') {
      onOpenHiddenCorner(item.targetId);
    } else {
      onOpenPlaceDossier(item.targetId);
    }
  };

  return (
    <section
      id="discovery-experience-reel"
      aria-labelledby="discovery-reel-heading"
      className="border-t border-[#F5EFE2]/10 bg-[#0A1A14] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.22em] text-[#D8FF4B]">
              Continuous Discovery Experience · 04
            </p>
            <h2
              id="discovery-reel-heading"
              className="mt-1.5 font-display text-3xl font-normal tracking-tight text-[#F5EFE2] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Drift through living places.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#C6B7E2]">
              An automatically moving gallery of cafés, heritage libraries, gardens, and
              mountain ridges. Hover, focus, or swipe anytime to pause and inspect.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-end shrink-0">
            <button
              type="button"
              onClick={() => setIsUserPlaying((prev) => !prev)}
              aria-pressed={!isUserPlaying}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#F5EFE2]/20 bg-[#143025] px-4 py-1.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors whitespace-nowrap"
            >
              {isUserPlaying && !prefersReducedMotion ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                  <span>{isHovered || isInteracting ? 'Paused on Hover' : 'Pause Drift'}</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                  <span>Resume Drift</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              aria-label="Scroll discovery gallery left"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F5EFE2]/20 bg-[#143025] text-[#F5EFE2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              aria-label="Scroll discovery gallery right"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F5EFE2]/20 bg-[#143025] text-[#F5EFE2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] transition-colors"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Full-bleed horizontal touch + auto-drift rail */}
      <div
        ref={trackRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocusWithin(true)}
        onBlurCapture={() => setIsFocusWithin(false)}
        onTouchStart={() => pauseTemporarily(3600)}
        onPointerDown={() => pauseTemporarily(3000)}
        onWheel={() => pauseTemporarily(2600)}
        tabIndex={0}
        aria-label="Automatically moving gallery of atmospheric places. Swipe or use arrow controls to browse."
        className="no-scrollbar flex gap-5 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-8 touch-pan-x scroll-smooth focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
      >
        {loopItems.map((item, idx) => (
          <button
            key={`${item.key}-${idx}`}
            type="button"
            onClick={() => handleOpenItem(item)}
            className="group relative flex w-[78vw] max-w-[340px] shrink-0 flex-col overflow-hidden border border-[#F5EFE2]/12 bg-[#143025] text-left transition-transform duration-300 hover:-translate-y-1 hover:border-[#D8FF4B]/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E231B]">
              <img
                src={item.image}
                alt={item.title}
                referrerPolicy="no-referrer"
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E231B]/90 via-[#0E231B]/20 to-transparent" />
              <div className="absolute left-3.5 right-3.5 top-3 flex items-center justify-between text-[10px] font-mono-tabular uppercase tracking-wider">
                <span className="bg-[#0E231B]/85 px-2 py-0.5 text-[#D8FF4B]">
                  {item.moodLabel}
                </span>
                <span className="text-[#F5EFE2]/80">{item.category}</span>
              </div>
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-medium leading-snug text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#C6B7E2]">
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.location}</span>
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5EFE2]/12 text-[#F5EFE2] group-hover:bg-[#D8FF4B] group-hover:text-[#0E231B] transition-colors">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
              <p className="text-xs leading-relaxed text-[#F5EFE2]/85 line-clamp-2">
                {item.caption}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-[#F5EFE2]/10 pt-2.5 text-[11px] font-mono-tabular text-[#C6B7E2]">
                <span>{item.coordinates}</span>
                <span className="text-[#D8FF4B]">Inspect →</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
