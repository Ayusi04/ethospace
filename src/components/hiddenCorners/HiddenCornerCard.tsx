import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { ArrowUpRight, Bookmark, Clock, MapPin } from 'lucide-react';
import { MouseEvent, useRef } from 'react';
import { HiddenCornerPlace } from '../../types/hiddenCorners';

interface HiddenCornerCardProps {
  place: HiddenCornerPlace;
  matchedTraits?: string[];
  isSaved: boolean;
  index: number;
  onToggleSave: (placeId: string) => void;
  onOpenDetail: (placeId: string) => void;
  onLocateOnMap?: (placeId: string) => void;
}

export function HiddenCornerCard({
  place,
  matchedTraits = [],
  isSaved,
  index,
  onToggleSave,
  onOpenDetail,
  onLocateOnMap,
}: HiddenCornerCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLElement | null>(null);
  const isVerified = place.listingSource === 'osm-verified';
  const coverPhoto = place.photos[0];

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
      className="group flex flex-col justify-between border border-[#FBF7F0]/14 bg-[#1D162B] overflow-hidden transition-colors hover:border-[#F7D97E]/50"
    >
      <div>
        {/* Editorial Photo with Reveal Scale */}
        <div className="relative h-48 w-full overflow-hidden bg-[#130E1E]">
          {coverPhoto ? (
            <img
              src={coverPhoto}
              alt={`${place.name} in ${place.neighbourhood}, ${place.city}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1D162B] to-[#130E1E] p-4 text-center">
              <span className="text-2xl text-[#C7B8E8]" aria-hidden="true">
                ◇
              </span>
              <p className="mt-2 font-editorial italic text-sm text-[#FBF7F0]/85">
                {place.name}
              </p>
              <p className="mt-0.5 text-[11px] text-[#C7B8E8]">
                Community-contributed corner
              </p>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#130E1E]/88 via-transparent to-transparent pointer-events-none" />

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
            className={`absolute right-3 top-3 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md border p-2 backdrop-blur-sm transition-colors ${
              isSaved
                ? 'border-[#FF6B5A] bg-[#FF6B5A] text-[#130E1E]'
                : 'border-[#FBF7F0]/25 bg-[#130E1E]/75 text-[#FBF7F0] hover:border-[#F7D97E]'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>

          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#FBF7F0]/90 font-medium">
              {place.placeKind} · {place.city}
            </span>
            <span
              className={
                isVerified ? 'text-[#F7D97E] font-medium' : 'text-[#F6AE8D] font-medium'
              }
            >
              {isVerified ? 'Verified OSM' : 'Community'}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#FBF7F0] group-hover:text-[#F7D97E] transition-colors">
              {place.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#C7B8E8] truncate">{place.address}</p>
          </div>

          <p className="font-editorial italic text-sm leading-relaxed text-[#FBF7F0]/90">
            &ldquo;{place.personality}&rdquo;
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#C7B8E8]">
            {place.categories.map((cat, idx) => (
              <span key={cat} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#FBF7F0]/25">
                    ·
                  </span>
                )}
                <span>{cat}</span>
              </span>
            ))}
          </div>

          {matchedTraits.length > 0 && (
            <p className="text-[11px] text-[#F7D97E]">
              Matched atmosphere: {matchedTraits.join(' · ')}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#FBF7F0]/10 pt-3 text-xs text-[#C7B8E8]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#F7D97E]" aria-hidden="true" />
              <span>
                {place.openingHours ? place.openingHours : 'Hours not listed in OSM'}
              </span>
            </span>
            <span className="font-mono-tabular text-[11px]">{place.noiseLevel}</span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-2 border-t border-[#FBF7F0]/10 px-5 py-3.5 bg-[#130E1E]">
        {onLocateOnMap ? (
          <button
            type="button"
            onClick={() => onLocateOnMap(place.id)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C7B8E8] hover:text-[#F7D97E] transition-colors"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Map Pin</span>
          </button>
        ) : (
          <span className="text-xs text-[#C7B8E8]">{place.neighbourhood}</span>
        )}

        <button
          type="button"
          onClick={() => onOpenDetail(place.id)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#F7D97E]/45 bg-[#F7D97E]/12 px-3 py-1.5 text-xs font-medium text-[#F7D97E] hover:bg-[#F7D97E] hover:text-[#130E1E] transition-colors whitespace-nowrap"
        >
          <span>Open Corner</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}
