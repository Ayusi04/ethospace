import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  Clock,
  ExternalLink,
  MapPin,
  Star,
} from 'lucide-react';
import { RADAR_CATEGORY_META } from '../../data/vibeRadarConfig';
import { formatDistance } from '../../services/vibeRadarService';
import { Coordinates } from '../../types/place';
import { RadarPlaceRecord } from '../../types/vibeRadar';
import { sanitizeExternalUrl } from '../../utils/security';
import { PlacePhoto } from '../common/PlacePhoto';

interface VibeRadarCardProps {
  place: RadarPlaceRecord;
  anchorCoordinates: Coordinates;
  isSaved: boolean;
  index: number;
  onToggleSave: (place: RadarPlaceRecord) => void;
  onOpenDetail: (id: string) => void;
  onLocateOnMap: (id: string) => void;
}

export function VibeRadarCard({
  place,
  anchorCoordinates,
  isSaved,
  index,
  onToggleSave,
  onOpenDetail,
  onLocateOnMap,
}: VibeRadarCardProps) {
  const catMeta = RADAR_CATEGORY_META[place.category];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{
        duration: 0.32,
        delay: Math.min(index * 0.045, 0.28),
        ease: [0.16, 1, 0.3, 1],
      }}
      data-cursor="Inspect"
      className="group flex flex-col justify-between rounded-xl border border-[#F5EFE2]/12 bg-[#143025] hover:border-[#D8FF4B]/50 transition-colors overflow-hidden"
    >
      <div>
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
              wikiPageId={place.wikiPageId}
              wikiTitle={place.wikiTitle}
              categoryHint={place.category}
              alt={place.name}
              variant="preview"
              className="h-44 w-full"
              imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/90 via-[#0E231B]/20 to-transparent" />

              <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#F5EFE2]">
                  {catMeta.glyph} {place.category}
                </span>
                <div className="flex items-center gap-2">
                  {typeof place.rating === 'number' && (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-[#0E231B]/85 px-1.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#F5EFE2] backdrop-blur-sm">
                      <Star className="h-3 w-3 fill-[#D8FF4B] text-[#D8FF4B]" aria-hidden="true" />
                      <span>{place.rating.toFixed(1)}</span>
                    </span>
                  )}
                  <span className="font-mono-tabular font-semibold text-[#D8FF4B]">
                    {formatDistance(place.distanceKm)}
                  </span>
                </div>
              </div>
            </PlacePhoto>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(place)}
            aria-label={
              isSaved ? 'Remove from My Collection' : 'Save to My Collection'
            }
            className={`absolute right-3 top-3 z-20 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md border p-2 backdrop-blur-sm transition-colors ${
              isSaved
                ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                : 'border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] hover:border-[#D8FF4B]'
            }`}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F5EFE2] leading-snug">
              {place.name}
            </h3>
            <p className="mt-1 text-xs text-[#C6B7E2] line-clamp-1">
              {place.address}
            </p>
          </div>

          <p className="text-xs leading-relaxed text-[#F5EFE2]/88">
            <span className="font-medium text-[#D8FF4B]">Why it matches: </span>
            {place.matchReasons.join(' · ')}
          </p>

          {/* Unboxed Metadata */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#C6B7E2]">
            <span>{place.priceCategory}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#D8FF4B]" aria-hidden="true" />
              <span>{place.openingStatus.label}</span>
            </span>
          </div>

          <div className="text-[11px] text-[#C6B7E2]/85">
            {place.atmosphereTags.slice(0, 4).join(' · ')}
            {place.isEstimatedAtmosphere && ' · Estimated from category'}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#F5EFE2]/10 px-5 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onLocateOnMap(place.id)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#C6B7E2] hover:text-[#D8FF4B] transition-colors"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Map</span>
          </button>
          <a
            href={
              sanitizeExternalUrl(place.googleMapsUri) ??
              `https://www.openstreetmap.org/directions?from=${anchorCoordinates.lat}%2C${anchorCoordinates.lng}&to=${place.coordinates.lat}%2C${place.coordinates.lng}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#C6B7E2] hover:text-[#F5EFE2] transition-colors"
          >
            <span>Directions</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(place.id)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#D8FF4B] hover:text-[#F5EFE2] transition-colors"
        >
          <span>Details</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}
