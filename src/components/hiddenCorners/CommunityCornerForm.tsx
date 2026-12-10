import { CheckCircle2, ImagePlus, Loader2, MapPin, Navigation, X } from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';
import { DISCOVERY_CATEGORIES } from '../../data/hiddenCornersData';
import { geocodeLocationViaNominatim } from '../../services/hiddenCornersService';
import {
  DiscoveryCategory,
  HiddenCornerPlace,
  HiddenCornerSubmissionInput,
} from '../../types/hiddenCorners';
import { Coordinates } from '../../types/place';
import { formatCoordinates } from '../../utils/formatters';

interface CommunityCornerFormProps {
  onSubmitCorner: (input: HiddenCornerSubmissionInput) => HiddenCornerPlace;
  onOpenCorner: (placeId: string) => void;
  onBackToDiscover: () => void;
}

export function CommunityCornerForm({
  onSubmitCorner,
  onOpenCorner,
  onBackToDiscover,
}: CommunityCornerFormProps) {
  const [name, setName] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [city, setCity] = useState('');
  const [neighbourhood, setNeighbourhood] = useState('');
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [whyDiscovered, setWhyDiscovered] = useState('');
  const [openingHours, setOpeningHours] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<DiscoveryCategory[]>([
    'Local Secrets',
  ]);
  const [atmosphereTagsText, setAtmosphereTagsText] = useState(
    'cozy, quiet, independent'
  );
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);

  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geoFeedback, setGeoFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedCorner, setSubmittedCorner] = useState<HiddenCornerPlace | null>(
    null
  );

  const toggleCategory = (cat: DiscoveryCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleLookupLocation = async () => {
    const query = locationQuery.trim();
    if (!query) {
      setFormError('Enter an address, street, or neighbourhood to verify on OpenStreetMap.');
      return;
    }
    setFormError(null);
    setGeoFeedback(null);
    setIsGeocoding(true);
    try {
      const result = await geocodeLocationViaNominatim(query);
      if (!result) {
        setGeoFeedback(
          'Could not find that exact street in OpenStreetMap. Try including the city name (e.g. "Hindustan Park, Kolkata").'
        );
      } else {
        setCoordinates(result.coordinates);
        if (!city) setCity(result.city);
        if (!neighbourhood && result.neighbourhood) setNeighbourhood(result.neighbourhood);
        setGeoFeedback(`Verified location coordinates: ${result.label}`);
      }
    } catch {
      setGeoFeedback('OpenStreetMap lookup unavailable right now.');
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleUseMyGps = () => {
    setFormError(null);
    setGeoFeedback(null);
    if (!('geolocation' in navigator)) {
      setGeoFeedback('Geolocation is not supported by this browser.');
      return;
    }
    setIsGeocoding(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoordinates({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setGeoFeedback('Using your browser GPS coordinates.');
        setIsGeocoding(false);
      },
      () => {
        setGeoFeedback(
          'Location permission declined. Use the OpenStreetMap street lookup above instead.'
        );
        setIsGeocoding(false);
      },
      { timeout: 8000 }
    );
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setFormError('Please choose an image smaller than 2.5 MB.');
      return;
    }
    setFormError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter the café or hangout name.');
      return;
    }
    if (!locationQuery.trim()) {
      setFormError('Please enter its street or neighbourhood location.');
      return;
    }
    if (!coordinates) {
      setFormError(
        'Please verify the location coordinates using "Locate on OpenStreetMap" or "Use Current GPS" so we never place fabricated pins.'
      );
      return;
    }
    if (!whyDiscovered.trim()) {
      setFormError('Please share why this hidden corner deserves to be discovered.');
      return;
    }

    setFormError(null);
    const tags = atmosphereTagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const created = onSubmitCorner({
      name,
      locationQuery,
      city: city.trim() || locationQuery.trim(),
      neighbourhood: neighbourhood.trim() || city.trim(),
      coordinates,
      whyDiscovered,
      categories: selectedCategories,
      atmosphereTags: tags,
      photoDataUrl,
      openingHours,
    });
    setSubmittedCorner(created);
  };

  if (submittedCorner) {
    return (
      <div className="mx-auto max-w-2xl border border-[#D8FF4B]/45 bg-[#143025] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3 text-[#D8FF4B]">
          <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#F5EFE2]">
            Hidden Gem Suggested
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-[#C6B7E2]">
          <strong className="text-[#F5EFE2]">{submittedCorner.name}</strong> has been
          added to your local atlas and marked clearly as{' '}
          <span className="text-[#C6B7E2] font-medium">
            Community Submission · Unverified
          </span>{' '}
          to keep community discoveries distinct from OpenStreetMap verified records.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => onOpenCorner(submittedCorner.id)}
            className="rounded-md bg-[#D8FF4B] px-4 py-2.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
          >
            View Café Page
          </button>
          <button
            type="button"
            onClick={() => {
              setSubmittedCorner(null);
              setName('');
              setLocationQuery('');
              setWhyDiscovered('');
              setCoordinates(null);
              setPhotoDataUrl(null);
              setGeoFeedback(null);
            }}
            className="rounded-md border border-[#F5EFE2]/20 px-4 py-2.5 text-xs font-medium text-[#F5EFE2] hover:border-[#F5EFE2]/45 transition-colors"
          >
            Suggest Another Corner
          </button>
          <button
            type="button"
            onClick={onBackToDiscover}
            className="rounded-md px-3 py-2.5 text-xs font-medium text-[#C6B7E2] hover:text-[#F5EFE2]"
          >
            Back to Discover
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-5 space-y-4">
        <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
          Community Discovery
        </p>
        <h2 className="font-display text-2xl font-semibold text-[#F5EFE2] sm:text-3xl">
          Suggest an Underrated Café or Hangout
        </h2>
        <p className="font-editorial italic text-lg leading-relaxed text-[#F5EFE2]/90">
          &ldquo;Every neighbourhood keeps a corner that only locals know by heart.&rdquo;
        </p>
        <p className="text-sm leading-relaxed text-[#C6B7E2]">
          Share an independent bakery, tea window, or quiet reading café. Every
          suggestion verifies real coordinates via OpenStreetMap or your GPS and carries a
          transparent <strong className="text-[#C6B7E2]">Community Submission</strong>{' '}
          label distinct from verified listings.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 border border-[#F5EFE2]/15 bg-[#143025] p-6 sm:p-8 space-y-5"
      >
        {/* Café Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="hc-name"
            className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase"
          >
            Café or Space Name *
          </label>
          <input
            id="hc-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sienna Store & Cafe"
            className="w-full rounded-md border border-[#F5EFE2]/18 bg-[#0E231B] px-3.5 py-2.5 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
          />
        </div>

        {/* Location + Real Geocoding */}
        <div className="space-y-2">
          <label
            htmlFor="hc-location"
            className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase"
          >
            Location &amp; Address *
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="hc-location"
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="e.g. Hindustan Park, Gariahat, Kolkata"
              className="flex-1 rounded-md border border-[#F5EFE2]/18 bg-[#0E231B] px-3.5 py-2.5 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleLookupLocation}
              disabled={isGeocoding}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#D8FF4B]/50 bg-[#D8FF4B]/12 px-3.5 py-2.5 text-xs font-medium text-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {isGeocoding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Locate on OSM</span>
            </button>
            <button
              type="button"
              onClick={handleUseMyGps}
              disabled={isGeocoding}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-3 py-2.5 text-xs font-medium text-[#F5EFE2] hover:border-[#F5EFE2]/45 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Navigation className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
              <span>Use GPS</span>
            </button>
          </div>

          {coordinates && (
            <p className="font-mono-tabular text-xs text-[#D8FF4B]">
              Pinned coordinates: {formatCoordinates(coordinates)}
            </p>
          )}
          {geoFeedback && <p className="text-xs text-[#C6B7E2]">{geoFeedback}</p>}

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <input
              type="text"
              value={neighbourhood}
              onChange={(e) => setNeighbourhood(e.target.value)}
              placeholder="Neighbourhood (optional)"
              aria-label="Neighbourhood"
              className="rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] px-3 py-2 text-xs text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
            />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City (e.g. Kolkata)"
              aria-label="City"
              className="rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] px-3 py-2 text-xs text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
            />
          </div>
        </div>

        {/* Discovery Categories */}
        <div className="space-y-2">
          <span className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase">
            Corner Moods
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DISCOVERY_CATEGORIES.map((cat) => {
              const active = selectedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                    active
                      ? 'border-[#D8FF4B]/70 bg-[#1B3D30] text-[#F5EFE2]'
                      : 'border-[#F5EFE2]/12 bg-[#0E231B] text-[#C6B7E2] hover:text-[#F5EFE2]'
                  }`}
                >
                  <span style={{ color: cat.accentHex }} aria-hidden="true">
                    {cat.glyph}
                  </span>
                  <span>{cat.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Atmosphere Tags + Optional Hours */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="hc-tags"
              className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase"
            >
              Atmosphere Tags
            </label>
            <input
              id="hc-tags"
              type="text"
              value={atmosphereTagsText}
              onChange={(e) => setAtmosphereTagsText(e.target.value)}
              placeholder="cozy, quiet, greenery, window light"
              className="w-full rounded-md border border-[#F5EFE2]/18 bg-[#0E231B] px-3 py-2 text-xs text-[#F5EFE2] focus:border-[#D8FF4B] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="hc-hours"
              className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase"
            >
              Opening Hours (Optional)
            </label>
            <input
              id="hc-hours"
              type="text"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              placeholder="e.g. 09:00 - 21:00"
              className="w-full rounded-md border border-[#F5EFE2]/18 bg-[#0E231B] px-3 py-2 text-xs text-[#F5EFE2] focus:border-[#D8FF4B] focus:outline-none"
            />
          </div>
        </div>

        {/* Photograph Upload */}
        <div className="space-y-2">
          <span className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase">
            Photograph (Optional)
          </span>
          {photoDataUrl ? (
            <div className="relative h-44 w-full overflow-hidden border border-[#F5EFE2]/20 bg-[#0E231B]">
              <img
                src={photoDataUrl}
                alt="Uploaded hidden corner preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPhotoDataUrl(null)}
                aria-label="Remove uploaded photo"
                className="absolute right-2.5 top-2.5 rounded-md bg-[#0E231B]/85 p-1.5 text-[#F5EFE2] hover:text-[#D8FF4B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[#F5EFE2]/25 bg-[#0E231B] px-4 py-5 text-xs text-[#C6B7E2] hover:border-[#D8FF4B] hover:text-[#F5EFE2] transition-colors">
              <ImagePlus className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
              <span>Attach a photo from your device (JPG/PNG, max 2.5 MB)</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {/* Why it deserves to be discovered */}
        <div className="space-y-1.5">
          <label
            htmlFor="hc-why"
            className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase"
          >
            Why It Deserves to Be Discovered *
          </label>
          <textarea
            id="hc-why"
            rows={3}
            value={whyDiscovered}
            onChange={(e) => setWhyDiscovered(e.target.value)}
            placeholder="Describe its personality, corner light, pastries, quietness, or why locals love it..."
            className="w-full rounded-md border border-[#F5EFE2]/18 bg-[#0E231B] p-3 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
          />
        </div>

        {formError && (
          <p className="text-xs text-[#F09B8C]" role="alert">
            {formError}
          </p>
        )}

        <div className="flex items-center justify-between gap-4 border-t border-[#F5EFE2]/10 pt-4">
          <span className="text-[11px] text-[#C6B7E2]">
            Marked as Community Submission · Unverified
          </span>
          <button
            type="submit"
            className="rounded-md bg-[#D8FF4B] px-5 py-2.5 text-sm font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
          >
            Submit Hidden Gem
          </button>
        </div>
      </form>
    </div>
  );
}
