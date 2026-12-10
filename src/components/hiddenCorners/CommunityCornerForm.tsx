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
      <div className="mx-auto max-w-2xl border border-[#F7D97E]/45 bg-[#1D162B] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3 text-[#F7D97E]">
          <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#FBF7F0]">
            Hidden Gem Suggested
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-[#C7B8E8]">
          <strong className="text-[#FBF7F0]">{submittedCorner.name}</strong> has been
          added to your local atlas and marked clearly as{' '}
          <span className="text-[#F6AE8D] font-medium">
            Community Submission · Unverified
          </span>{' '}
          to keep community discoveries distinct from OpenStreetMap verified records.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => onOpenCorner(submittedCorner.id)}
            className="rounded-md bg-[#F7D97E] px-4 py-2.5 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] transition-colors"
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
            className="rounded-md border border-[#FBF7F0]/20 px-4 py-2.5 text-xs font-medium text-[#FBF7F0] hover:border-[#FBF7F0]/45 transition-colors"
          >
            Suggest Another Corner
          </button>
          <button
            type="button"
            onClick={onBackToDiscover}
            className="rounded-md px-3 py-2.5 text-xs font-medium text-[#C7B8E8] hover:text-[#FBF7F0]"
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
        <p className="text-xs font-medium tracking-widest text-[#FF6B5A] uppercase">
          Community Discovery
        </p>
        <h2 className="font-display text-2xl font-semibold text-[#FBF7F0] sm:text-3xl">
          Suggest an Underrated Café or Hangout
        </h2>
        <p className="font-editorial italic text-lg leading-relaxed text-[#FBF7F0]/90">
          &ldquo;Every neighbourhood keeps a corner that only locals know by heart.&rdquo;
        </p>
        <p className="text-sm leading-relaxed text-[#C7B8E8]">
          Share an independent bakery, tea window, or quiet reading café. Every
          suggestion verifies real coordinates via OpenStreetMap or your GPS and carries a
          transparent <strong className="text-[#F6AE8D]">Community Submission</strong>{' '}
          label distinct from verified listings.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 border border-[#FBF7F0]/15 bg-[#1D162B] p-6 sm:p-8 space-y-5"
      >
        {/* Café Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="hc-name"
            className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase"
          >
            Café or Space Name *
          </label>
          <input
            id="hc-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sienna Store & Cafe"
            className="w-full rounded-md border border-[#FBF7F0]/18 bg-[#130E1E] px-3.5 py-2.5 text-sm text-[#FBF7F0] placeholder:text-[#C7B8E8]/50 focus:border-[#F7D97E] focus:outline-none"
          />
        </div>

        {/* Location + Real Geocoding */}
        <div className="space-y-2">
          <label
            htmlFor="hc-location"
            className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase"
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
              className="flex-1 rounded-md border border-[#FBF7F0]/18 bg-[#130E1E] px-3.5 py-2.5 text-sm text-[#FBF7F0] placeholder:text-[#C7B8E8]/50 focus:border-[#F7D97E] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleLookupLocation}
              disabled={isGeocoding}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#F7D97E]/50 bg-[#F7D97E]/12 px-3.5 py-2.5 text-xs font-medium text-[#F7D97E] hover:bg-[#F7D97E] hover:text-[#130E1E] disabled:opacity-50 transition-colors whitespace-nowrap"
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
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-3 py-2.5 text-xs font-medium text-[#FBF7F0] hover:border-[#FBF7F0]/45 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Navigation className="h-3.5 w-3.5 text-[#FF6B5A]" aria-hidden="true" />
              <span>Use GPS</span>
            </button>
          </div>

          {coordinates && (
            <p className="font-mono-tabular text-xs text-[#F7D97E]">
              Pinned coordinates: {formatCoordinates(coordinates)}
            </p>
          )}
          {geoFeedback && <p className="text-xs text-[#C7B8E8]">{geoFeedback}</p>}

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <input
              type="text"
              value={neighbourhood}
              onChange={(e) => setNeighbourhood(e.target.value)}
              placeholder="Neighbourhood (optional)"
              aria-label="Neighbourhood"
              className="rounded-md border border-[#FBF7F0]/15 bg-[#130E1E] px-3 py-2 text-xs text-[#FBF7F0] placeholder:text-[#C7B8E8]/50 focus:border-[#F7D97E] focus:outline-none"
            />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City (e.g. Kolkata)"
              aria-label="City"
              className="rounded-md border border-[#FBF7F0]/15 bg-[#130E1E] px-3 py-2 text-xs text-[#FBF7F0] placeholder:text-[#C7B8E8]/50 focus:border-[#F7D97E] focus:outline-none"
            />
          </div>
        </div>

        {/* Discovery Categories */}
        <div className="space-y-2">
          <span className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase">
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
                      ? 'border-[#F7D97E]/70 bg-[#261E3A] text-[#FBF7F0]'
                      : 'border-[#FBF7F0]/12 bg-[#130E1E] text-[#C7B8E8] hover:text-[#FBF7F0]'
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
              className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase"
            >
              Atmosphere Tags
            </label>
            <input
              id="hc-tags"
              type="text"
              value={atmosphereTagsText}
              onChange={(e) => setAtmosphereTagsText(e.target.value)}
              placeholder="cozy, quiet, greenery, window light"
              className="w-full rounded-md border border-[#FBF7F0]/18 bg-[#130E1E] px-3 py-2 text-xs text-[#FBF7F0] focus:border-[#F7D97E] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="hc-hours"
              className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase"
            >
              Opening Hours (Optional)
            </label>
            <input
              id="hc-hours"
              type="text"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              placeholder="e.g. 09:00 - 21:00"
              className="w-full rounded-md border border-[#FBF7F0]/18 bg-[#130E1E] px-3 py-2 text-xs text-[#FBF7F0] focus:border-[#F7D97E] focus:outline-none"
            />
          </div>
        </div>

        {/* Photograph Upload */}
        <div className="space-y-2">
          <span className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase">
            Photograph (Optional)
          </span>
          {photoDataUrl ? (
            <div className="relative h-44 w-full overflow-hidden border border-[#FBF7F0]/20 bg-[#130E1E]">
              <img
                src={photoDataUrl}
                alt="Uploaded hidden corner preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPhotoDataUrl(null)}
                aria-label="Remove uploaded photo"
                className="absolute right-2.5 top-2.5 rounded-md bg-[#130E1E]/85 p-1.5 text-[#FBF7F0] hover:text-[#FF6B5A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[#FBF7F0]/25 bg-[#130E1E] px-4 py-5 text-xs text-[#C7B8E8] hover:border-[#F7D97E] hover:text-[#FBF7F0] transition-colors">
              <ImagePlus className="h-4 w-4 text-[#F7D97E]" aria-hidden="true" />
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
            className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase"
          >
            Why It Deserves to Be Discovered *
          </label>
          <textarea
            id="hc-why"
            rows={3}
            value={whyDiscovered}
            onChange={(e) => setWhyDiscovered(e.target.value)}
            placeholder="Describe its personality, corner light, pastries, quietness, or why locals love it..."
            className="w-full rounded-md border border-[#FBF7F0]/18 bg-[#130E1E] p-3 text-sm text-[#FBF7F0] placeholder:text-[#C7B8E8]/50 focus:border-[#F7D97E] focus:outline-none"
          />
        </div>

        {formError && (
          <p className="text-xs text-[#FF6B5A]" role="alert">
            {formError}
          </p>
        )}

        <div className="flex items-center justify-between gap-4 border-t border-[#FBF7F0]/10 pt-4">
          <span className="text-[11px] text-[#C7B8E8]">
            Marked as Community Submission · Unverified
          </span>
          <button
            type="submit"
            className="rounded-md bg-[#FF6B5A] px-5 py-2.5 text-sm font-semibold text-[#130E1E] hover:bg-[#ff8375] transition-colors"
          >
            Submit Hidden Gem
          </button>
        </div>
      </form>
    </div>
  );
}
