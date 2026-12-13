import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  Globe,
  Info,
  MapPin,
  Minus,
  Star,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { RADAR_CATEGORY_META } from '../../data/vibeRadarConfig';
import { usePlaceFullDetails } from '../../hooks/usePlaceMedia';
import { formatDistance } from '../../services/vibeRadarService';
import { Coordinates } from '../../types/place';
import { RadarPlaceRecord } from '../../types/vibeRadar';
import { formatCoordinates } from '../../utils/formatters';
import { sanitizeExternalUrl } from '../../utils/security';
import { PlacePhotoGallery } from '../common/PlacePhoto';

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

  const { details, isLoading } = usePlaceFullDetails(
    place
      ? {
          placeKey: place.id,
          name: place.name,
          city: place.city,
          address: place.address,
          coordinates: place.coordinates,
          googlePlaceId: place.googlePlaceId,
          wikiPageId: place.wikiPageId,
          wikiTitle: place.wikiTitle,
          categoryHint: place.category,
        }
      : null
  );

  const displayRating = details?.rating ?? place?.rating ?? null;
  const displayRatingCount =
    details?.userRatingCount ?? place?.userRatingCount ?? null;
  const weekdayHours =
    (details?.weekdayDescriptions && details.weekdayDescriptions.length > 0
      ? details.weekdayDescriptions
      : place?.weekdayDescriptions) ?? [];
  const websiteHref =
    sanitizeExternalUrl(details?.websiteUri) ||
    sanitizeExternalUrl(place?.website) ||
    null;
  const directionsHref = place
    ? sanitizeExternalUrl(details?.googleMapsUri) ||
      sanitizeExternalUrl(place.googleMapsUri) ||
      (anchorCoordinates
        ? `https://www.openstreetmap.org/directions?from=${anchorCoordinates.lat}%2C${anchorCoordinates.lng}&to=${place.coordinates.lat}%2C${place.coordinates.lng}`
        : `https://www.openstreetmap.org/directions?to=${place.coordinates.lat}%2C${place.coordinates.lng}`)
    : '#';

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
            {/* Header Bar */}
            <div className="flex items-start justify-between gap-4 border-b border-[#F5EFE2]/12 bg-[#0E231B] px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#D8FF4B]">
                  <span>
                    {RADAR_CATEGORY_META[place.category].glyph} {place.category} ·{' '}
                    {formatDistance(place.distanceKm)} away
                  </span>
                  {displayRating != null && (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-[#143025] px-2 py-0.5 text-[#D8FF4B]">
                      <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span className="font-mono-tabular">{displayRating.toFixed(1)}</span>
                      {displayRatingCount != null && (
                        <span className="text-[#C6B7E2]">
                          ({displayRatingCount.toLocaleString()})
                        </span>
                      )}
                    </span>
                  )}
                </div>
                <h2
                  id="viberadar-detail-title"
                  className="mt-1 font-display text-2xl font-semibold text-[#F5EFE2]"
                >
                  {place.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close place details"
                className="min-h-[38px] min-w-[38px] shrink-0 flex items-center justify-center rounded-md border border-[#F5EFE2]/25 bg-[#143025] text-[#F5EFE2] hover:border-[#D8FF4B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Real-World Photo Gallery */}
            <div className="p-5 pb-0 sm:px-6 sm:pt-5">
              <PlacePhotoGallery
                placeName={place.name}
                photos={details?.photos ?? []}
                isLoading={isLoading}
                coordinates={place.coordinates}
                categoryHint={place.category}
                compact
              />
            </div>

            {/* Content */}
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C6B7E2]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#D8FF4B] shrink-0" aria-hidden="true" />
                  <span>{details?.formattedAddress || place.address}</span>
                </span>
                <span className="font-mono-tabular">
                  {formatCoordinates(place.coordinates)}
                </span>
              </div>

              {details?.editorialSummary && (
                <p className="text-sm leading-relaxed text-[#F5EFE2]/90">
                  {details.editorialSummary}
                </p>
              )}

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

              {weekdayHours.length > 0 && (
                <div className="border border-[#F5EFE2]/10 bg-[#0E231B] p-3.5 space-y-1.5">
                  <p className="text-xs font-medium tracking-widest text-[#C6B7E2] uppercase">
                    Opening Hours
                  </p>
                  <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2 text-xs text-[#F5EFE2]/88 font-mono-tabular">
                    {weekdayHours.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}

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

              {/* Google Maps Reviews */}
              {details?.reviews && details.reviews.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-medium tracking-widest text-[#C6B7E2] uppercase">
                    Google Maps Reviews
                  </p>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {details.reviews.map((rev, idx) => {
                      const safeAuthorUri = sanitizeExternalUrl(rev.authorUri);
                      return (
                      <div
                        key={`${rev.authorName}-${idx}`}
                        className="border border-[#F5EFE2]/10 bg-[#0E231B] p-3 space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          {safeAuthorUri ? (
                            <a
                              href={safeAuthorUri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#F5EFE2] hover:text-[#D8FF4B]"
                            >
                              <span>{rev.authorName}</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="font-medium text-[#F5EFE2]">
                              {rev.authorName}
                            </span>
                          )}
                          <div className="flex items-center gap-2 text-[#C6B7E2]">
                            {rev.rating != null && (
                              <span className="inline-flex items-center gap-1 font-mono-tabular text-[#D8FF4B]">
                                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                                <span>{rev.rating.toFixed(1)}</span>
                              </span>
                            )}
                            {rev.relativeTime && <span>{rev.relativeTime}</span>}
                          </div>
                        </div>
                        {rev.text && (
                          <p className="text-xs leading-relaxed text-[#F5EFE2]/88">
                            {rev.text}
                          </p>
                        )}
                      </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Data Transparency Note */}
              <div className="flex items-start gap-2.5 border border-[#F5EFE2]/10 bg-[#0E231B] p-3 text-xs text-[#C6B7E2]">
                <Info className="h-4 w-4 text-[#D8FF4B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {place.tagTransparencyNote}. VibeRadar never fabricates ratings,
                  reviews, or opening hours when venue data is unavailable.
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

                  {websiteHref && (
                    <a
                      href={websiteHref}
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
                  href={directionsHref}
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
