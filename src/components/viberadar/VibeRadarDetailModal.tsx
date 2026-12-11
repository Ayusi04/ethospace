import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  Globe,
  Info,
  Minus,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { RADAR_CATEGORY_META } from '../../data/vibeRadarConfig';
import { VenuePhoto } from '../common/VenuePhoto';
import { formatDistance } from '../../services/vibeRadarService';
import { Coordinates } from '../../types/place';
import { RadarPlaceRecord } from '../../types/vibeRadar';
import { formatCoordinates } from '../../utils/formatters';

interface VibeRadarDetailModalProps {
  place: RadarPlaceRecord | null;
  anchorCoordinates: Coordinates | null;
  isSaved: boolean;
  onToggleSave: (place: RadarPlaceRecord) => void;
  onClose: () => void;
}

export function VibeRadarDetailModal({
  place,
  anchorCoordinates,
  isSaved,
  onToggleSave,
  onClose,
}: VibeRadarDetailModalProps) {
  useEffect(() => {
    if (!place) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [place, onClose]);

  return (
    <AnimatePresence>
      {place && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E231B]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="viberadar-detail-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#F5EFE2]/20 bg-[#143025]"
          >
            {/* Header Photo */}
            <div className="relative h-56 sm:h-64 w-full bg-[#0E231B]">
              <VenuePhoto
                src={place.image}
                alt={place.name}
                fallbackLabel="Location photo unavailable"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#143025] via-[#0E231B]/35 to-transparent" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close place details"
                className="absolute right-4 top-4 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-md border border-[#F5EFE2]/25 bg-[#0E231B]/85 text-[#F5EFE2] hover:border-[#D8FF4B]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-[#D8FF4B]">
                    {RADAR_CATEGORY_META[place.category].glyph} {place.category} ·{' '}
                    {formatDistance(place.distanceKm)} away
                  </p>
                  <h2
                    id="viberadar-detail-title"
                    className="mt-1 font-display text-2xl font-semibold text-[#F5EFE2]"
                  >
                    {place.name}
                  </h2>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C6B7E2]">
                <span>{place.address}</span>
                <span className="font-mono-tabular">
                  {formatCoordinates(place.coordinates)}
                </span>
              </div>

              {/* Why It Matches */}
              <div className="border border-[#D8FF4B]/25 bg-[#0E231B] p-4 space-y-2">
                <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
                  Why VibeRadar Matched This Place
                </p>
                <ul className="space-y-1 text-sm text-[#F5EFE2]/90">
                  {place.matchReasons.map((reason) => (
                    <li key={reason} className="flex items-start gap-2">
                      <span className="text-[#D8FF4B]" aria-hidden="true">
                        ·
                      </span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key Facts */}
              <div className="grid grid-cols-1 gap-4 border-y border-[#F5EFE2]/10 py-4 sm:grid-cols-3 text-xs">
                <div>
                  <p className="text-[#C6B7E2]">Opening Status</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-medium text-[#F5EFE2]">
                    <Clock className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                    <span>{place.openingStatus.label}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[#C6B7E2]">Price Category</p>
                  <p className="mt-1 font-medium text-[#F5EFE2]">
                    {place.priceCategory}
                  </p>
                </div>
                <div>
                  <p className="text-[#C6B7E2]">Matched Vibes</p>
                  <p className="mt-1 font-medium text-[#F5EFE2]">
                    {place.matchedVibes.length > 0
                      ? place.matchedVibes.join(', ')
                      : 'Within radius'}
                  </p>
                </div>
              </div>

              {/* Atmosphere Tags & Verified Facilities */}
              <div className="space-y-2">
                <p className="text-xs font-medium tracking-widest text-[#C6B7E2] uppercase">
                  Atmosphere &amp; Verified Tags
                </p>
                <p className="text-sm text-[#F5EFE2]/90">
                  {place.atmosphereTags.join(' · ')}
                </p>
              </div>

              {place.facilities.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium tracking-widest text-[#C6B7E2] uppercase">
                    Listed OpenStreetMap Facilities
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {place.facilities.map((fac) => (
                      <div
                        key={fac.label}
                        className="flex items-center justify-between border border-[#F5EFE2]/10 bg-[#0E231B] px-3 py-2 text-xs"
                      >
                        <span className="text-[#F5EFE2]">{fac.label}</span>
                        {fac.available === true && (
                          <span className="inline-flex items-center gap-1 text-[#9BE0B8]">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Listed</span>
                          </span>
                        )}
                        {fac.available === 'limited' && (
                          <span className="text-[#C6B7E2]">Limited</span>
                        )}
                        {fac.available === false && (
                          <span className="inline-flex items-center gap-1 text-[#F09B8C]">
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>No</span>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Data Transparency Note */}
              <div className="flex items-start gap-2.5 border border-[#F5EFE2]/10 bg-[#0E231B] p-3 text-xs text-[#C6B7E2]">
                <Info className="h-4 w-4 text-[#D8FF4B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {place.tagTransparencyNote}. VibeRadar never fabricates ratings,
                  reviews, or opening hours when OpenStreetMap entries are incomplete.
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleSave(place)}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors ${
                      isSaved
                        ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                        : 'border-[#F5EFE2]/20 bg-[#0E231B] text-[#F5EFE2] hover:border-[#D8FF4B]'
                    }`}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={isSaved ? 'currentColor' : 'none'}
                    />
                    <span>{isSaved ? 'Saved in My Collection' : 'Save to My Collection'}</span>
                  </button>

                  {place.website && (
                    <a
                      href={place.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-3.5 py-2 text-xs font-medium text-[#C6B7E2] hover:text-[#F5EFE2]"
                    >
                      <Globe className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                      <span>Website</span>
                    </a>
                  )}
                </div>

                <a
                  href={
                    anchorCoordinates
                      ? `https://www.openstreetmap.org/directions?from=${anchorCoordinates.lat}%2C${anchorCoordinates.lng}&to=${place.coordinates.lat}%2C${place.coordinates.lng}`
                      : `https://www.openstreetmap.org/directions?to=${place.coordinates.lat}%2C${place.coordinates.lng}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
