import { motion, useReducedMotion } from 'framer-motion';
import L from 'leaflet';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  Feather,
  Globe,
  MapPin,
  Star,
  Volume2,
  Wallet,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { usePlaceFullDetails } from '../../hooks/usePlaceMedia';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { formatCoordinates } from '../../utils/formatters';
import { sanitizeExternalUrl } from '../../utils/security';
import { DigitalPassportStamp } from '../common/DigitalPassportStamp';
import { PlacePhotoGallery } from '../common/PlacePhoto';

interface HiddenCornerDetailViewProps {
  place: HiddenCornerPlace;
  isSaved: boolean;
  onToggleSave: (placeId: string) => void;
  onBack: () => void;
  onAddExperience: (placeId: string, reflection: string, atmosphereFelt: string) => void;
}

export function HiddenCornerDetailView({
  place,
  isSaved,
  onToggleSave,
  onBack,
  onAddExperience,
}: HiddenCornerDetailViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const miniMapRef = useRef<HTMLDivElement | null>(null);
  const [reflection, setReflection] = useState('');
  const [atmosphereFelt, setAtmosphereFelt] = useState('Peaceful & Cozy');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    if (!miniMapRef.current) return;

    const map = L.map(miniMapRef.current, {
      center: [place.coordinates.lat, place.coordinates.lng],
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      className: 'etho-osm-tiles',
    }).addTo(map);

    const icon = L.divIcon({
      className: 'etho-marker-wrapper',
      html: `<div class="etho-marker etho-marker--peaceful etho-marker--active">
        <span class="etho-marker-score">${place.listingSource === 'osm-verified' ? '✦' : '◇'}</span>
      </div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    });

    L.marker([place.coordinates.lat, place.coordinates.lng], { icon }).addTo(map);

    const timer = window.setTimeout(() => map.invalidateSize(), 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
    };
  }, [place.coordinates.lat, place.coordinates.lng, place.listingSource]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reflection.trim()) return;
    onAddExperience(place.id, reflection, atmosphereFelt);
    setReflection('');
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 3500);
  };

  const isVerified = place.listingSource === 'osm-verified';

  const { details, isLoading: isLoadingMedia } = usePlaceFullDetails({
    placeKey: place.id,
    name: place.name,
    city: place.city,
    address: place.address,
    coordinates: place.coordinates,
    googlePlaceId: place.googlePlaceId,
    categoryHint: place.placeKind,
    uploadedPhotos: place.photos,
  });

  const directionsHref =
    sanitizeExternalUrl(details?.googleMapsUri) ??
    sanitizeExternalUrl(place.googleMapsUri) ??
    `https://www.openstreetmap.org/directions?to=${place.coordinates.lat}%2C${place.coordinates.lng}`;
  const safeWebsiteUri = sanitizeExternalUrl(details?.websiteUri);
  const weekdayHours = details?.weekdayDescriptions ?? [];

  return (
    <motion.article
      initial={
        shouldReduceMotion
          ? { opacity: 0 }
          : { opacity: 0, clipPath: 'inset(0 0 8% 0)', y: 18 }
      }
      animate={
        shouldReduceMotion
          ? { opacity: 1 }
          : { opacity: 1, clipPath: 'inset(0 0 0% 0)', y: 0 }
      }
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 space-y-8"
    >
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE2]/10 pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-md border border-[#F5EFE2]/15 bg-[#143025] px-3.5 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Hidden Corners</span>
          </button>
          <span className="text-xs text-[#C6B7E2]">
            {place.city} · {place.neighbourhood}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleSave(place.id)}
            aria-pressed={isSaved}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isSaved
                ? 'bg-[#D8FF4B] text-[#0E231B]'
                : 'border border-[#F5EFE2]/20 bg-[#143025] text-[#F5EFE2] hover:border-[#D8FF4B]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Saved in My Hidden Places' : 'Save to Favourites'}</span>
          </button>

          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Get Directions</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Main Header + Photographs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7 border border-[#F5EFE2]/15 bg-[#143025] p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#C6B7E2]">
                {place.placeKind} · {place.categories.join(' / ')}
              </span>
              <span
                className={
                  isVerified ? 'text-[#D8FF4B] font-medium' : 'text-[#C6B7E2] font-medium'
                }
              >
                {place.verifiedLabel}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#F5EFE2] sm:text-4xl text-balance">
                  {place.name}
                </h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#C6B7E2]">
                  <MapPin className="h-4 w-4 text-[#D8FF4B] shrink-0" aria-hidden="true" />
                  <span>{details?.formattedAddress || place.address}</span>
                </p>
                {details?.rating != null && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-sm bg-[#0E231B] px-2.5 py-1 text-xs font-medium text-[#D8FF4B]">
                    <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span className="font-mono-tabular">{details.rating.toFixed(1)}</span>
                    {details.userRatingCount != null && (
                      <span className="text-[#C6B7E2]">
                        ({details.userRatingCount.toLocaleString()} Google reviews)
                      </span>
                    )}
                  </p>
                )}
              </div>
              <DigitalPassportStamp
                title={place.name}
                city={place.city}
                category={place.placeKind}
                dateLabel={isVerified ? 'OSM Verified' : 'Community'}
                variant={isVerified ? 'butter' : 'peach'}
                compact
              />
            </div>
          </div>

          <div className="border-y border-[#F5EFE2]/10 py-5 space-y-2">
            <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
              Atmosphere &amp; Personality
            </p>
            <p className="font-editorial italic text-lg leading-relaxed text-[#F5EFE2]">
              &ldquo;{place.personality}&rdquo;
            </p>
            {details?.editorialSummary && (
              <p className="pt-1 text-xs leading-relaxed text-[#C6B7E2]">
                {details.editorialSummary}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#C6B7E2]">
              <span className="text-[#F5EFE2] font-medium">Atmosphere cues:</span>
              {place.atmosphereTags.map((tag, idx) => (
                <span key={tag} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{tag}</span>
                </span>
              ))}
            </div>
            {safeWebsiteUri && (
              <a
                href={safeWebsiteUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D8FF4B] hover:underline"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Official Website</span>
              </a>
            )}
          </div>
        </div>

        {/* Photographs */}
        <div className="lg:col-span-5">
          <PlacePhotoGallery
            placeName={place.name}
            photos={details?.photos ?? []}
            isLoading={isLoadingMedia}
            coordinates={place.coordinates}
            categoryHint={place.placeKind}
            compact
          />
        </div>
      </div>

      {/* Metadata Strip: Price, Noise Level, Opening Hours, Coordinates */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-[#F5EFE2]/12 bg-[#143025] p-4">
          <div className="flex items-center gap-2 text-xs text-[#C6B7E2]">
            <Wallet className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
            <span>Price Category</span>
          </div>
          <p className="mt-2 font-display text-base font-semibold text-[#F5EFE2]">
            {place.priceCategory}
          </p>
        </div>

        <div className="border border-[#F5EFE2]/12 bg-[#143025] p-4">
          <div className="flex items-center gap-2 text-xs text-[#C6B7E2]">
            <Volume2 className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
            <span>Noise Level</span>
          </div>
          <p className="mt-2 font-display text-base font-semibold text-[#F5EFE2]">
            {place.noiseLevel}
          </p>
        </div>

        <div className="border border-[#F5EFE2]/12 bg-[#143025] p-4">
          <div className="flex items-center gap-2 text-xs text-[#C6B7E2]">
            <Clock className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
            <span>Opening Hours</span>
          </div>
          <p className="mt-2 font-mono-tabular text-sm font-medium text-[#F5EFE2]">
            {place.openingHours
              ? place.openingHours
              : weekdayHours.length > 0
                ? weekdayHours[0]
                : 'Not verified in OSM'}
          </p>
        </div>

        <div className="border border-[#F5EFE2]/12 bg-[#143025] p-4">
          <div className="flex items-center gap-2 text-xs text-[#C6B7E2]">
            <MapPin className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
            <span>Verified Coordinates</span>
          </div>
          <p className="mt-2 font-mono-tabular text-sm font-medium text-[#F5EFE2]">
            {formatCoordinates(place.coordinates)}
          </p>
        </div>
      </div>

      {/* Facilities + Interactive Mini Map + Community Experiences */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          {/* Available Facilities */}
          <div className="border border-[#F5EFE2]/12 bg-[#143025] p-5 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
              Available Facilities
            </h2>
            {place.facilities.length > 0 ? (
              <ul className="divide-y divide-[#F5EFE2]/10 text-xs">
                {place.facilities.map((fac) => (
                  <li
                    key={fac.label}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="text-[#F5EFE2]">{fac.label}</span>
                    <span
                      className={
                        fac.available === true
                          ? 'text-[#9BE0B8] font-medium'
                          : fac.available === 'limited'
                            ? 'text-[#D8FF4B]'
                            : 'text-[#C6B7E2]/70'
                      }
                    >
                      {fac.available === true
                        ? '✓ Available'
                        : fac.available === 'limited'
                          ? '◐ Limited'
                          : fac.available === false
                            ? '✕ Not available'
                            : 'Not specified'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#C6B7E2]">
                No facility tags recorded yet in OpenStreetMap for this listing.
              </p>
            )}
          </div>

          {weekdayHours.length > 0 && (
            <div className="border border-[#F5EFE2]/12 bg-[#143025] p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#D8FF4B]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Weekly Opening Hours</span>
              </div>
              <ul className="space-y-1 text-xs text-[#F5EFE2]/85 font-mono-tabular">
                {weekdayHours.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Embedded Mini Map */}
          <div className="border border-[#F5EFE2]/12 bg-[#143025] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#F5EFE2]/10 px-4 py-3 text-xs">
              <span className="font-medium text-[#F5EFE2]">Map Location</span>
              <a
                href={`https://www.openstreetmap.org/?mlat=${place.coordinates.lat}&mlon=${place.coordinates.lng}#map=17/${place.coordinates.lat}/${place.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D8FF4B] hover:underline"
              >
                View on OpenStreetMap
              </a>
            </div>
            <div ref={miniMapRef} className="h-64 w-full bg-[#0E231B]" />
          </div>
        </div>

        {/* Community Experiences + Google Maps Reviews */}
        <div className="lg:col-span-7 border border-[#F5EFE2]/12 bg-[#143025] p-5 sm:p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            {details?.reviews && details.reviews.length > 0 && (
              <div className="space-y-3 border-b border-[#F5EFE2]/10 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
                    Google Maps Visitor Reviews
                  </h2>
                  {details.rating != null && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#D8FF4B]">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span className="font-mono-tabular">{details.rating.toFixed(1)}</span>
                    </span>
                  )}
                </div>
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {details.reviews.map((rev, idx) => {
                    const safeAuthorUri = sanitizeExternalUrl(rev.authorUri);
                    return (
                    <div
                      key={`${rev.authorName}-${idx}`}
                      className="border border-[#F5EFE2]/10 bg-[#0E231B] p-3.5 space-y-1.5"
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

            <div>
              <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
                Community Experiences
              </h2>
              <p className="mt-1 text-xs text-[#C6B7E2]">
                Real reflections contributed by visitors—never fabricated or synthesized.
              </p>
            </div>

            {place.communityExperiences.length > 0 ? (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {place.communityExperiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="border border-[#F5EFE2]/10 bg-[#0E231B] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#D8FF4B]">
                        Felt {exp.atmosphereFelt}
                      </span>
                      <span className="font-mono-tabular text-[#C6B7E2]">
                        {exp.submittedAt}
                      </span>
                    </div>
                    <p className="font-editorial italic text-sm leading-relaxed text-[#F5EFE2]">
                      &ldquo;{exp.reflection}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-[#F5EFE2]/15 bg-[#0E231B]/70 p-6 text-center">
                <p className="font-editorial italic text-sm text-[#F5EFE2]">
                  No community reflections recorded here yet.
                </p>
                <p className="mt-1 text-xs text-[#C6B7E2]">
                  Have you visited {place.name}? Share what the corner felt like below.
                </p>
              </div>
            )}
          </div>

          {/* Add Reflection Form */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#F5EFE2]/10 pt-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="cafe-exp-input"
                className="text-xs font-medium text-[#F5EFE2]"
              >
                Leave a reflection for {place.name}
              </label>
              <select
                aria-label="Atmosphere felt"
                value={atmosphereFelt}
                onChange={(e) => setAtmosphereFelt(e.target.value)}
                className="rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] px-2.5 py-1 text-xs text-[#F5EFE2]"
              >
                <option value="Peaceful & Cozy">Peaceful &amp; Cozy</option>
                <option value="Nostalgic">Nostalgic</option>
                <option value="Creative & Inspiring">Creative &amp; Inspiring</option>
                <option value="Quiet Reading Spot">Quiet Reading Spot</option>
                <option value="Warm & Lively">Warm &amp; Lively</option>
              </select>
            </div>

            <textarea
              id="cafe-exp-input"
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="What stood out—the window light, tea aroma, seating, or quietness?"
              className="w-full rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] p-3 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              {submittedNotice ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#9BE0B8]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Reflection saved to your local atlas.
                </span>
              ) : (
                <span className="text-[11px] text-[#C6B7E2]">
                  Voluntary &amp; stored locally in your browser
                </span>
              )}
              <button
                type="submit"
                disabled={!reflection.trim()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Post Reflection</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.article>
  );
}
