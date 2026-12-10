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
      className="border border-[#FF6B5A]/45 bg-[#1D162B] overflow-hidden"
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="relative h-52 md:h-auto md:col-span-4 bg-[#130E1E]">
          <img
            src={place.image}
            alt={place.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#130E1E]/88 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
            <span className="text-[#FBF7F0] font-medium">
              {catMeta.glyph} {place.category}
            </span>
            <span className="font-mono-tabular text-[#F7D97E] font-semibold">
              {formatDistance(place.distanceKm)}
            </span>
          </div>
        </div>

        <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium tracking-widest text-[#FF6B5A] uppercase">
                  Surprise Selection
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#FBF7F0]">
                  {place.name}
                </h3>
                <p className="text-xs text-[#C7B8E8]">{place.address}</p>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss surprise recommendation"
                className="rounded-md border border-[#FBF7F0]/15 p-1.5 text-[#C7B8E8] hover:text-[#FBF7F0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[#FBF7F0]/90">{reason}</p>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#C7B8E8]">
              <span>{place.openingStatus.label}</span>
              <span aria-hidden="true">·</span>
              <span>{place.priceCategory}</span>
              {place.matchedVibes.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#F7D97E]">
                    Vibes: {place.matchedVibes.join(', ')}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#FBF7F0]/10 pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPickAnother}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#FF6B5A]/45 bg-[#130E1E] px-3 py-1.5 text-xs font-medium text-[#FBF7F0] hover:bg-[#FF6B5A] hover:text-[#130E1E] transition-colors"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pick Another</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(place)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSaved
                    ? 'border-[#FF6B5A] bg-[#FF6B5A] text-[#130E1E]'
                    : 'border-[#FBF7F0]/20 bg-[#130E1E] text-[#FBF7F0] hover:border-[#F7D97E]'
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
                href={`https://www.openstreetmap.org/directions?from=${anchorCoordinates.lat}%2C${anchorCoordinates.lng}&to=${place.coordinates.lat}%2C${place.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-3 py-1.5 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E] transition-colors"
              >
                <span>Directions</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onOpenDetail(place.id)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#F7D97E] px-3.5 py-1.5 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] transition-colors"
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
