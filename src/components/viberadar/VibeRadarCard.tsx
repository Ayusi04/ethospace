import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  Clock,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { RADAR_CATEGORY_META } from '../../data/vibeRadarConfig';
import { formatDistance } from '../../services/vibeRadarService';
import { VenuePhoto } from '../common/VenuePhoto';
import { Coordinates } from '../../types/place';
import { RadarPlaceRecord } from '../../types/vibeRadar';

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
      className="group flex flex-col justify-between border border-[#F5EFE2]/12 bg-[#143025] hover:border-[#D8FF4B]/50 transition-colors overflow-hidden"
    >
      <div>
        <div className="relative h-44 w-full overflow-hidden bg-[#0E231B]">
          <VenuePhoto
            src={place.image}
            alt={place.name}
            fallbackLabel="Location photo unavailable"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E231B]/90 via-[#0E231B]/20 to-transparent" />

          <button
            type="button"
            onClick={() => onToggleSave(place)}
            aria-label={
              isSaved ? 'Remove from My Collection' : 'Save to My Collection'
            }
            className={`absolute right-3 top-3 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md border p-2 backdrop-blur-sm transition-colors ${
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

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#F5EFE2]">
              {catMeta.glyph} {place.category}
            </span>
            <span className="font-mono-tabular font-semibold text-[#D8FF4B]">
              {formatDistance(place.distanceKm)}
            </span>
          </div>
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
            href={`https://www.openstreetmap.org/directions?from=${anchorCoordinates.lat}%2C${anchorCoordinates.lng}&to=${place.coordinates.lat}%2C${place.coordinates.lng}`}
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
