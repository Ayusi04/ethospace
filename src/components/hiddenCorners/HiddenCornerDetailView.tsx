import { motion, useReducedMotion } from 'framer-motion';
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
import { DigitalPassportStamp } from '../common/DigitalPassportStamp';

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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#FBF7F0]/10 pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-md border border-[#FBF7F0]/15 bg-[#1D162B] px-3.5 py-2 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Hidden Corners</span>
          </button>
          <span className="text-xs text-[#C7B8E8]">
            {place.city} · {place.neighbourhood}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleSave(place.id)}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isSaved
                ? 'bg-[#FF6B5A] text-[#130E1E]'
                : 'border border-[#FBF7F0]/20 bg-[#1D162B] text-[#FBF7F0] hover:border-[#FF6B5A]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Saved in My Hidden Places' : 'Save to Favourites'}</span>
          </button>

          <a
            href={`https://www.openstreetmap.org/directions?to=${place.coordinates.lat}%2C${place.coordinates.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-[#F7D97E] px-4 py-2 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Get Directions</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Main Header + Photographs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7 border border-[#FBF7F0]/15 bg-[#1D162B] p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#C7B8E8]">
                {place.placeKind} · {place.categories.join(' / ')}
              </span>
              <span
                className={
                  isVerified ? 'text-[#F7D97E] font-medium' : 'text-[#F6AE8D] font-medium'
                }
              >
                {place.verifiedLabel}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#FBF7F0] sm:text-4xl text-balance">
                  {place.name}
                </h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#C7B8E8]">
                  <MapPin className="h-4 w-4 text-[#F7D97E] shrink-0" aria-hidden="true" />
                  <span>{place.address}</span>
                </p>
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

          <div className="border-y border-[#FBF7F0]/10 py-5 space-y-2">
            <p className="text-xs font-medium tracking-widest text-[#FF6B5A] uppercase">
              Atmosphere &amp; Personality
            </p>
            <p className="font-editorial italic text-lg leading-relaxed text-[#FBF7F0]">
              &ldquo;{place.personality}&rdquo;
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#C7B8E8]">
            <span className="text-[#FBF7F0] font-medium">Atmosphere cues:</span>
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
                className={`overflow-hidden border border-[#FBF7F0]/15 bg-[#130E1E] ${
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
            <div className="flex min-h-[260px] flex-col items-center justify-center border border-[#FBF7F0]/15 bg-[#1D162B] p-8 text-center">
              <span className="text-3xl text-[#F6AE8D]" aria-hidden="true">
                ◇
              </span>
              <p className="mt-3 font-editorial italic text-base text-[#FBF7F0]">
                No photograph uploaded yet
              </p>
              <p className="mt-1 text-xs text-[#C7B8E8] max-w-xs">
                Submitted by the community without an attached photo.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Metadata Strip: Price, Noise Level, Opening Hours, Coordinates */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#C7B8E8]">
            <Wallet className="h-4 w-4 text-[#F7D97E]" aria-hidden="true" />
            <span>Price Category</span>
          </div>
          <p className="mt-2 font-display text-base font-semibold text-[#FBF7F0]">
            {place.priceCategory}
          </p>
        </div>

        <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#C7B8E8]">
            <Volume2 className="h-4 w-4 text-[#FF6B5A]" aria-hidden="true" />
            <span>Noise Level</span>
          </div>
          <p className="mt-2 font-display text-base font-semibold text-[#FBF7F0]">
            {place.noiseLevel}
          </p>
        </div>

        <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#C7B8E8]">
            <Clock className="h-4 w-4 text-[#F6AE8D]" aria-hidden="true" />
            <span>Opening Hours</span>
          </div>
          <p className="mt-2 font-mono-tabular text-sm font-medium text-[#FBF7F0]">
            {place.openingHours ? place.openingHours : 'Not verified in OSM'}
          </p>
        </div>

        <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#C7B8E8]">
            <MapPin className="h-4 w-4 text-[#F7D97E]" aria-hidden="true" />
            <span>Verified Coordinates</span>
          </div>
          <p className="mt-2 font-mono-tabular text-sm font-medium text-[#FBF7F0]">
            {formatCoordinates(place.coordinates)}
          </p>
        </div>
      </div>

      {/* Facilities + Interactive Mini Map + Community Experiences */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          {/* Available Facilities */}
          <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-5 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#FBF7F0]">
              Available Facilities
            </h2>
            {place.facilities.length > 0 ? (
              <ul className="divide-y divide-[#FBF7F0]/10 text-xs">
                {place.facilities.map((fac) => (
                  <li
                    key={fac.label}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="text-[#FBF7F0]">{fac.label}</span>
                    <span
                      className={
                        fac.available === true
                          ? 'text-[#A9DFC9] font-medium'
                          : fac.available === 'limited'
                            ? 'text-[#F7D97E]'
                            : 'text-[#C7B8E8]/70'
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
              <p className="text-xs text-[#C7B8E8]">
                No facility tags recorded yet in OpenStreetMap for this listing.
              </p>
            )}
          </div>

          {/* Embedded Mini Map */}
          <div className="border border-[#FBF7F0]/12 bg-[#1D162B] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#FBF7F0]/10 px-4 py-3 text-xs">
              <span className="font-medium text-[#FBF7F0]">Map Location</span>
              <a
                href={`https://www.openstreetmap.org/?mlat=${place.coordinates.lat}&mlon=${place.coordinates.lng}#map=17/${place.coordinates.lat}/${place.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F7D97E] hover:underline"
              >
                View on OpenStreetMap
              </a>
            </div>
            <div ref={miniMapRef} className="h-64 w-full bg-[#130E1E]" />
          </div>
        </div>

        {/* Community Experiences (Real User-Submitted Only) */}
        <div className="lg:col-span-7 border border-[#FBF7F0]/12 bg-[#1D162B] p-5 sm:p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#FBF7F0]">
                Community Experiences
              </h2>
              <p className="mt-1 text-xs text-[#C7B8E8]">
                Real reflections contributed by visitors—never fabricated or synthesized.
              </p>
            </div>

            {place.communityExperiences.length > 0 ? (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {place.communityExperiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="border border-[#FBF7F0]/10 bg-[#130E1E] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#F7D97E]">
                        Felt {exp.atmosphereFelt}
                      </span>
                      <span className="font-mono-tabular text-[#C7B8E8]">
                        {exp.submittedAt}
                      </span>
                    </div>
                    <p className="font-editorial italic text-sm leading-relaxed text-[#FBF7F0]">
                      &ldquo;{exp.reflection}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-[#FBF7F0]/15 bg-[#130E1E]/70 p-6 text-center">
                <p className="font-editorial italic text-sm text-[#FBF7F0]">
                  No community reflections recorded here yet.
                </p>
                <p className="mt-1 text-xs text-[#C7B8E8]">
                  Have you visited {place.name}? Share what the corner felt like below.
                </p>
              </div>
            )}
          </div>

          {/* Add Reflection Form */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#FBF7F0]/10 pt-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="cafe-exp-input"
                className="text-xs font-medium text-[#FBF7F0]"
              >
                Leave a reflection for {place.name}
              </label>
              <select
                aria-label="Atmosphere felt"
                value={atmosphereFelt}
                onChange={(e) => setAtmosphereFelt(e.target.value)}
                className="rounded-md border border-[#FBF7F0]/15 bg-[#130E1E] px-2.5 py-1 text-xs text-[#FBF7F0]"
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
              className="w-full rounded-md border border-[#FBF7F0]/15 bg-[#130E1E] p-3 text-sm text-[#FBF7F0] placeholder:text-[#C7B8E8]/50 focus:border-[#F7D97E] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              {submittedNotice ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#A9DFC9]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Reflection saved to your local atlas.
                </span>
              ) : (
                <span className="text-[11px] text-[#C7B8E8]">
                  Voluntary &amp; stored locally in your browser
                </span>
              )}
              <button
                type="submit"
                disabled={!reflection.trim()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#FF6B5A] px-4 py-2 text-xs font-semibold text-[#130E1E] hover:bg-[#ff8374] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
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
