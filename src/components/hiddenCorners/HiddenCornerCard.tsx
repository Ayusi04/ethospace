import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { ArrowUpRight, Bookmark, Clock, MapPin } from 'lucide-react';
import { MouseEvent, useRef } from 'react';
import { formatDistance } from '../../services/vibeRadarService';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { PlacePhoto } from '../common/PlacePhoto';

interface HiddenCornerCardProps {
  place: HiddenCornerPlace;
  matchedTraits?: string[];
  distanceKm?: number;
  isSaved: boolean;
  index: number;
  onToggleSave: (placeId: string) => void;
  onOpenDetail: (placeId: string) => void;
  onLocateOnMap?: (placeId: string) => void;
}

export function HiddenCornerCard({
  place,
  matchedTraits = [],
  distanceKm,
  isSaved,
  index,
  onToggleSave,
  onOpenDetail,
  onLocateOnMap,
}: HiddenCornerCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLElement | null>(null);
  const isVerified = place.listingSource === 'osm-verified';

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 22 });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced || !cardRef.current) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateX.set(-yPct * 8);
    rawRotateY.set(xPct * 8);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      layout={!prefersReduced}
      initial={prefersReduced ? undefined : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.04, 0.22),
        ease: [0.16, 1, 0.3, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor="Tilt"
      style={
        prefersReduced
          ? undefined
          : {
              transformPerspective: 950,
              rotateX,
              rotateY,
            }
      }
      className="group flex flex-col justify-between rounded-xl border border-[#F5EFE2]/14 bg-[#143025] overflow-hidden transition-colors hover:border-[#D8FF4B]/50"
    >
      <div>
        {/* Real-World Place Photo with Reveal Scale */}
        <div className="relative">
          <div
            onClick={() => onOpenDetail(place.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenDetail(place.id);
              }
            }}
            className="cursor-pointer"
          >
            <PlacePhoto
              placeKey={place.id}
              name={place.name}
              city={place.city}
              address={place.address}
              coordinates={place.coordinates}
              googlePlaceId={place.googlePlaceId}
              categoryHint={place.placeKind}
              uploadedPhotos={place.photos}
              alt={`${place.name} in ${place.neighbourhood}, ${place.city}`}
              variant="preview"
              className="h-48 w-full"
              imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E231B]/88 via-transparent to-transparent pointer-events-none" />

              <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-[#F5EFE2]/90 font-medium">
                  {place.placeKind} · {place.city}
                </span>
                <span
                  className={
                    distanceKm !== undefined || isVerified
                      ? 'font-mono-tabular text-[#D8FF4B] font-medium'
                      : 'text-[#C6B7E2] font-medium'
                  }
                >
                  {distanceKm !== undefined
                    ? `${formatDistance(distanceKm)} away`
                    : isVerified
                      ? 'Verified OSM'
                      : 'Community'}
                </span>
              </div>
            </PlacePhoto>
          </div>

          {/* Save to My Hidden Places Button */}
          <button
            type="button"
            onClick={() => onToggleSave(place.id)}
            aria-label={
              isSaved
                ? `Remove ${place.name} from My Hidden Places`
                : `Save ${place.name} to My Hidden Places`
            }
            aria-pressed={isSaved}
            className={`absolute right-3 top-3 z-20 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md border p-2 backdrop-blur-sm transition-colors ${
              isSaved
                ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                : 'border-[#F5EFE2]/25 bg-[#0E231B]/75 text-[#F5EFE2] hover:border-[#D8FF4B]'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
              {place.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#C6B7E2] truncate">{place.address}</p>
          </div>

          <p className="font-editorial italic text-sm leading-relaxed text-[#F5EFE2]/90">
            &ldquo;{place.personality}&rdquo;
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#C6B7E2]">
            {place.categories.map((cat, idx) => (
              <span key={cat} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#F5EFE2]/25">
                    ·
                  </span>
                )}
                <span>{cat}</span>
              </span>
            ))}
          </div>

          {matchedTraits.length > 0 && (
            <p className="text-[11px] text-[#D8FF4B]">
              Matched atmosphere: {matchedTraits.join(' · ')}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F5EFE2]/10 pt-3 text-xs text-[#C6B7E2]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
              <span>
                {place.openingHours ? place.openingHours : 'Hours not listed in OSM'}
              </span>
            </span>
            <span className="font-mono-tabular text-[11px]">{place.noiseLevel}</span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-2 border-t border-[#F5EFE2]/10 px-5 py-3.5 bg-[#0E231B]">
        {onLocateOnMap ? (
          <button
            type="button"
            onClick={() => onLocateOnMap(place.id)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C6B7E2] hover:text-[#D8FF4B] transition-colors"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Map Pin</span>
          </button>
        ) : (
          <span className="text-xs text-[#C6B7E2]">{place.neighbourhood}</span>
        )}

        <button
          type="button"
          onClick={() => onOpenDetail(place.id)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#D8FF4B]/45 bg-[#D8FF4B]/12 px-3 py-1.5 text-xs font-medium text-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors whitespace-nowrap"
        >
          <span>Open Corner</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}
