import { motion } from 'framer-motion';
import L from 'leaflet';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  Feather,
  MapPin,
  Volume2,
  Wallet,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { formatCoordinates } from '../../utils/formatters';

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

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 space-y-8"
    >
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE6]/10 pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-md border border-[#F5EFE6]/15 bg-[#10172B] px-3.5 py-2 text-xs font-medium text-[#F5EFE6] hover:border-[#5CE1E6] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Hidden Corners</span>
          </button>
          <span className="text-xs text-[#B8B2D8]">
            {place.city} · {place.neighbourhood}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleSave(place.id)}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              isSaved
                ? 'bg-[#FF6B6B] text-[#090D1A]'
                : 'border border-[#F5EFE6]/20 bg-[#10172B] text-[#F5EFE6] hover:border-[#FF6B6B]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Saved in My Hidden Places' : 'Save to Favourites'}</span>
          </button>

          <a
            href={`https://www.openstreetmap.org/directions?to=${place.coordinates.lat}%2C${place.coordinates.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-[#5CE1E6] px-4 py-2 text-xs font-semibold text-[#090D1A] hover:bg-[#7ae9ed] transition-colors"
          >
            <span>Get Directions</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Main Header + Photographs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7 border border-[#F5EFE6]/15 bg-[#10172B] p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#B8B2D8]">
                {place.placeKind} · {place.categories.join(' / ')}
              </span>
              <span
                className={
                  isVerified ? 'text-[#5CE1E6] font-medium' : 'text-[#F2C57C] font-medium'
                }
              >
                {place.verifiedLabel}
              </span>
            </div>

            <h1 className="mt-2.5 font-display text-3xl font-semibold text-[#F5EFE6] sm:text-4xl text-balance">
              {place.name}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#B8B2D8]">
              <MapPin className="h-4 w-4 text-[#5CE1E6] shrink-0" aria-hidden="true" />
              <span>{place.address}</span>
            </p>
          </div>

          <div className="border-y border-[#F5EFE6]/10 py-5 space-y-2">
            <p className="text-xs font-medium tracking-widest text-[#FF6B6B] uppercase">
              Atmosphere &amp; Personality
            </p>
            <p className="font-editorial italic text-lg leading-relaxed text-[#F5EFE6]">
              &ldquo;{place.personality}&rdquo;
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#B8B2D8]">
            <span className="text-[#F5EFE6] font-medium">Atmosphere cues:</span>
            {place.atmosphereTags.map((tag, idx) => (
              <span key={tag} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{tag}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Photographs */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-3">
          {place.photos.length > 0 ? (
            place.photos.slice(0, 2).map((src, idx) => (
              <div
                key={src + idx}
                className={`overflow-hidden border border-[#F5EFE6]/15 bg-[#090D1A] ${
                  place.photos.length === 1 ? 'h-full min-h-[260px]' : 'h-48 sm:h-52'
                }`}
              >
                <img
                  src={src}
                  alt={`${place.name} atmosphere view ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            ))
          ) : (
            <div className="flex min-h-[260px] flex-col items-center justify-center border border-[#F5EFE6]/15 bg-[#10172B] p-8 text-center">
              <span className="text-3xl text-[#F2C57C]" aria-hidden="true">
                ◇
              </span>
              <p className="mt-3 font-editorial italic text-base text-[#F5EFE6]">
                No photograph uploaded yet
              </p>
              <p className="mt-1 text-xs text-[#B8B2D8] max-w-xs">
                Submitted by the community without an attached photo.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Metadata Strip: Price, Noise Level, Opening Hours, Coordinates */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <Wallet className="h-4 w-4 text-[#5CE1E6]" aria-hidden="true" />
            <span>Price Category</span>
          </div>
          <p className="mt-2 font-display text-base font-semibold text-[#F5EFE6]">
            {place.priceCategory}
          </p>
        </div>

        <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <Volume2 className="h-4 w-4 text-[#FF6B6B]" aria-hidden="true" />
            <span>Noise Level</span>
          </div>
          <p className="mt-2 font-display text-base font-semibold text-[#F5EFE6]">
            {place.noiseLevel}
          </p>
        </div>

        <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <Clock className="h-4 w-4 text-[#5CE1E6]" aria-hidden="true" />
            <span>Opening Hours</span>
          </div>
          <p className="mt-2 font-mono-tabular text-sm font-medium text-[#F5EFE6]">
            {place.openingHours ? place.openingHours : 'Not verified in OSM'}
          </p>
        </div>

        <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <MapPin className="h-4 w-4 text-[#5CE1E6]" aria-hidden="true" />
            <span>Verified Coordinates</span>
          </div>
          <p className="mt-2 font-mono-tabular text-sm font-medium text-[#F5EFE6]">
            {formatCoordinates(place.coordinates)}
          </p>
        </div>
      </div>

      {/* Facilities + Interactive Mini Map + Community Experiences */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          {/* Available Facilities */}
          <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-5 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#F5EFE6]">
              Available Facilities
            </h2>
            {place.facilities.length > 0 ? (
              <ul className="divide-y divide-[#F5EFE6]/10 text-xs">
                {place.facilities.map((fac) => (
                  <li
                    key={fac.label}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="text-[#F5EFE6]">{fac.label}</span>
                    <span
                      className={
                        fac.available === true
                          ? 'text-[#5CE1E6] font-medium'
                          : fac.available === 'limited'
                            ? 'text-[#F2C57C]'
                            : 'text-[#B8B2D8]/70'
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
              <p className="text-xs text-[#B8B2D8]">
                No facility tags recorded yet in OpenStreetMap for this listing.
              </p>
            )}
          </div>

          {/* Embedded Mini Map */}
          <div className="border border-[#F5EFE6]/12 bg-[#10172B] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#F5EFE6]/10 px-4 py-3 text-xs">
              <span className="font-medium text-[#F5EFE6]">Map Location</span>
              <a
                href={`https://www.openstreetmap.org/?mlat=${place.coordinates.lat}&mlon=${place.coordinates.lng}#map=17/${place.coordinates.lat}/${place.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#5CE1E6] hover:underline"
              >
                View on OpenStreetMap
              </a>
            </div>
            <div ref={miniMapRef} className="h-64 w-full bg-[#090D1A]" />
          </div>
        </div>

        {/* Community Experiences (Real User-Submitted Only) */}
        <div className="lg:col-span-7 border border-[#F5EFE6]/12 bg-[#10172B] p-5 sm:p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F5EFE6]">
                Community Experiences
              </h2>
              <p className="mt-1 text-xs text-[#B8B2D8]">
                Real reflections contributed by visitors—never fabricated or synthesized.
              </p>
            </div>

            {place.communityExperiences.length > 0 ? (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {place.communityExperiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="border border-[#F5EFE6]/10 bg-[#090D1A] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#5CE1E6]">
                        Felt {exp.atmosphereFelt}
                      </span>
                      <span className="font-mono-tabular text-[#B8B2D8]">
                        {exp.submittedAt}
                      </span>
                    </div>
                    <p className="font-editorial italic text-sm leading-relaxed text-[#F5EFE6]">
                      &ldquo;{exp.reflection}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-[#F5EFE6]/15 bg-[#090D1A]/70 p-6 text-center">
                <p className="font-editorial italic text-sm text-[#F5EFE6]">
                  No community reflections recorded here yet.
                </p>
                <p className="mt-1 text-xs text-[#B8B2D8]">
                  Have you visited {place.name}? Share what the corner felt like below.
                </p>
              </div>
            )}
          </div>

          {/* Add Reflection Form */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#F5EFE6]/10 pt-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="cafe-exp-input"
                className="text-xs font-medium text-[#F5EFE6]"
              >
                Leave a reflection for {place.name}
              </label>
              <select
                aria-label="Atmosphere felt"
                value={atmosphereFelt}
                onChange={(e) => setAtmosphereFelt(e.target.value)}
                className="rounded-md border border-[#F5EFE6]/15 bg-[#090D1A] px-2.5 py-1 text-xs text-[#F5EFE6]"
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
              className="w-full rounded-md border border-[#F5EFE6]/15 bg-[#090D1A] p-3 text-sm text-[#F5EFE6] placeholder:text-[#B8B2D8]/50 focus:border-[#5CE1E6] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              {submittedNotice ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#5CE1E6]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Reflection saved to your local atlas.
                </span>
              ) : (
                <span className="text-[11px] text-[#B8B2D8]">
                  Voluntary &amp; stored locally in your browser
                </span>
              )}
              <button
                type="submit"
                disabled={!reflection.trim()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#FF6B6B] px-4 py-2 text-xs font-semibold text-[#090D1A] hover:bg-[#ff8585] disabled:opacity-50 transition-colors"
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
