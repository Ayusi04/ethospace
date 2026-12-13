import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  ExternalLink,
  Shuffle,
  X,
} from 'lucide-react';
import { RADAR_CATEGORY_META } from '../../data/vibeRadarConfig';
import { formatDistance } from '../../services/vibeRadarService';
import { Coordinates } from '../../types/place';
import { RadarPlaceRecord } from '../../types/vibeRadar';
import { sanitizeExternalUrl } from '../../utils/security';
import { PlacePhoto } from '../common/PlacePhoto';

interface SurpriseRecommendationCardProps {
  place: RadarPlaceRecord;
  reason: string;
  anchorCoordinates: Coordinates;
  isSaved: boolean;
  onToggleSave: (place: RadarPlaceRecord) => void;
  onOpenDetail: (id: string) => void;
  onPickAnother: () => void;
  onDismiss: () => void;
}

export function SurpriseRecommendationCard({
  place,
  reason,
  anchorCoordinates,
  isSaved,
  onToggleSave,
  onOpenDetail,
  onPickAnother,
  onDismiss,
}: SurpriseRecommendationCardProps) {
  const catMeta = RADAR_CATEGORY_META[place.category];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="rounded-xl border border-[#D8FF4B]/45 bg-[#143025] overflow-hidden"
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="relative md:col-span-5 bg-[#0A1A14]">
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
            lazy={false}
            alt={place.name}
            variant="preview"
            className="h-52 w-full"
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/88 via-transparent to-transparent" />
            <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
              <span className="text-[#F5EFE2] font-medium">
                {catMeta.glyph} {place.category}
              </span>
              <span className="font-mono-tabular text-[#D8FF4B] font-semibold">
                {formatDistance(place.distanceKm)}
              </span>
            </div>
          </PlacePhoto>
        </div>

        <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
                  Surprise Selection
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#F5EFE2]">
                  {place.name}
                </h3>
                <p className="text-xs text-[#C6B7E2]">{place.address}</p>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss surprise recommendation"
                className="rounded-md border border-[#F5EFE2]/15 p-1.5 text-[#C6B7E2] hover:text-[#F5EFE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[#F5EFE2]/90">{reason}</p>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#C6B7E2]">
              <span>{place.openingStatus.label}</span>
              <span aria-hidden="true">·</span>
              <span>{place.priceCategory}</span>
              {place.matchedVibes.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#D8FF4B]">
                    Vibes: {place.matchedVibes.join(', ')}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#F5EFE2]/10 pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPickAnother}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D8FF4B]/45 bg-[#0E231B] px-3 py-1.5 text-xs font-medium text-[#F5EFE2] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pick Another</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(place)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSaved
                    ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                    : 'border-[#F5EFE2]/20 bg-[#0E231B] text-[#F5EFE2] hover:border-[#D8FF4B]'
                }`}
              >
                <Bookmark
                  className="h-3.5 w-3.5"
                  fill={isSaved ? 'currentColor' : 'none'}
                />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={
                  sanitizeExternalUrl(place.googleMapsUri) ??
                  `https://www.openstreetmap.org/directions?from=${anchorCoordinates.lat}%2C${anchorCoordinates.lng}&to=${place.coordinates.lat}%2C${place.coordinates.lng}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-3 py-1.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors"
              >
                <span>Directions</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onOpenDetail(place.id)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#D8FF4B] px-3.5 py-1.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
              >
                <span>Inspect Place</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
