import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { PlacePhoto } from '../common/PlacePhoto';

interface PolaroidGalleryRailProps {
  corners: HiddenCornerPlace[];
  onOpenDetail: (id: string) => void;
}

const SCATTER_ROTATIONS = [-3.5, 2.4, -1.8, 3.2, -2.6, 1.9, -3.0, 2.7];
const SCATTER_OFFSETS = [0, 14, -8, 18, -4, 12, -10, 8];

export function PolaroidGalleryRail({
  corners,
  onOpenDetail,
}: PolaroidGalleryRailProps) {
  const prefersReduced = useReducedMotion();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragLimit, setDragLimit] = useState(0);
  const [revealedId, setRevealedId] = useState<string | null>(null);

  const featured = corners.slice(0, 10);

  useEffect(() => {
    const measure = () => {
      if (!outerRef.current || !trackRef.current) return;
      const maxDrag = Math.max(
        0,
        trackRef.current.scrollWidth - outerRef.current.clientWidth
      );
      setDragLimit(maxDrag);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [featured.length]);

  const scrollContainerBy = (delta: number) => {
    outerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  if (featured.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
            Draggable Photo Archive
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-normal text-[#F5EFE2] sm:text-3xl">
            Scattered Polaroids from Quiet Corners
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-xs text-[#C6B7E2] mr-1">
            Drag gallery or tap any frame
          </span>
          <button
            type="button"
            onClick={() => scrollContainerBy(-300)}
            aria-label="Scroll Polaroid gallery left"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-md border border-[#F5EFE2]/15 bg-[#143025] text-[#F5EFE2] hover:border-[#D8FF4B]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollContainerBy(300)}
            aria-label="Scroll Polaroid gallery right"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-md border border-[#F5EFE2]/15 bg-[#143025] text-[#F5EFE2] hover:border-[#D8FF4B]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Draggable / Scrollable Track */}
      <div
        ref={outerRef}
        data-cursor="Drag"
        className="relative overflow-x-auto no-scrollbar py-6 cursor-grab active:cursor-grabbing"
      >
        <motion.div
          ref={trackRef}
          drag={prefersReduced || dragLimit <= 0 ? false : 'x'}
          dragConstraints={{ left: -dragLimit, right: 0 }}
          dragElastic={0.08}
          className="flex w-max items-center gap-6 px-2 sm:px-4"
        >
          {featured.map((place, idx) => {
            const baseRotate = prefersReduced
              ? 0
              : SCATTER_ROTATIONS[idx % SCATTER_ROTATIONS.length];
            const baseOffsetY = prefersReduced
              ? 0
              : SCATTER_OFFSETS[idx % SCATTER_OFFSETS.length];
            const isRevealed = revealedId === place.id;

            return (
              <motion.article
                key={place.id}
                initial={
                  prefersReduced
                    ? undefined
                    : { opacity: 0, y: 20, rotate: baseRotate * 1.3 }
                }
                whileInView={{ opacity: 1, y: baseOffsetY, rotate: baseRotate }}
                viewport={{ once: true, amount: 0.25 }}
                whileHover={
                  prefersReduced
                    ? undefined
                    : { rotate: 0, scale: 1.04, y: baseOffsetY - 8 }
                }
                transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                onMouseEnter={() => setRevealedId(place.id)}
                onMouseLeave={() => setRevealedId(null)}
                className="group relative w-[235px] sm:w-[255px] shrink-0 bg-[#F5EFE2] p-3 pb-5 text-[#0E231B] shadow-[0_18px_40px_rgba(0,0,0,0.55)] select-none"
              >
                <div className="relative h-48 w-full overflow-hidden bg-[#143025]">
                  <PlacePhoto
                    placeKey={place.id}
                    name={place.name}
                    city={place.city}
                    address={place.address}
                    coordinates={place.coordinates}
                    googlePlaceId={place.googlePlaceId}
                    categoryHint={place.placeKind}
                    uploadedPhotos={place.photos}
                    showAttribution={false}
                    alt={`${place.name} in ${place.city}`}
                    className="h-full w-full"
                    imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                  />

                  {/* Interactive Image Reveal Curtain */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: isRevealed ? 1 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 flex flex-col justify-between bg-[#0E231B]/82 p-3 text-[#F5EFE2]"
                  >
                    <p className="text-[11px] font-medium tracking-wider text-[#D8FF4B] uppercase">
                      {place.placeKind} · {place.city}
                    </p>
                    <p className="font-editorial italic text-xs leading-relaxed text-[#F5EFE2]/95 line-clamp-3">
                      &ldquo;{place.personality}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(place.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#D8FF4B] px-2.5 py-1.5 text-xs font-semibold text-[#0E231B]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reveal Corner</span>
                    </button>
                  </motion.div>
                </div>

                {/* Polaroid Caption Strip */}
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(place.id)}
                    className="text-left font-editorial italic text-sm font-medium text-[#0E231B] hover:text-[#1B3D30] truncate"
                  >
                    {place.name}
                  </button>
                  <span className="font-mono-tabular text-[10px] text-[#0E231B]/65 shrink-0">
                    {place.neighbourhood}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
