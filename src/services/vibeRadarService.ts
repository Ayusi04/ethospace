import { VERIFIED_HIDDEN_CORNERS } from '../data/hiddenCornersData';
import { ATLAS_LANDMARK_WIKI_TITLES } from '../data/landmarkWikiTitles';
import { VIBE_LABEL_MAP } from '../data/vibeRadarConfig';
import { WEST_BENGAL_PLACES } from '../data/westBengalPlaces';
import { Coordinates } from '../types/place';
import {
  OpeningStatusInfo,
  RadarAnchor,
  RadarPlaceCategory,
  RadarPlaceFacility,
  RadarPlaceRecord,
  RadarPreferences,
  RadarVibe,
  RawRadarPlace,
  SavedRadarPlace,
} from '../types/vibeRadar';
import {
  ReverseGeocodeResult,
  reverseGeocodeLocation,
} from './geolocationService';
import {
  getCachedPlaceMediaSummary,
  searchNearbyGooglePlacesForRadar,
  seedPlaceMediaSummaryInSession,
} from './googlePlacesService';

const VIBE_COLLECTION_STORAGE_KEY = 'ethospace_viberadar_collection_v1';

const CORPORATE_CHAIN_NAMES = [
  'starbucks',
  'cafe coffee day',
  'costa coffee',
  'barista',
  'mcdonald',
  'kfc',
  'burger king',
  'domino',
  'pizza hut',
  'subway',
  'dunkin',
  'tim hortons',
  'mio amore',
  'monginis',
];

const sessionDiscoveryCache = new Map<string, RawRadarPlace[]>();

export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.max(10, Math.round(distanceKm * 1000))} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

const DAY_INDEX_MAP: Record<string, number> = {
  su: 0,
  mo: 1,
  tu: 2,
  we: 3,
  th: 4,
  fr: 5,
  sa: 6,
};

function isCurrentDayInToken(daySpec: string, todayIdx: number): boolean {
  const parts = daySpec.toLowerCase().split(',');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.includes('-')) {
      const [startStr, endStr] = trimmed.split('-');
      const s = DAY_INDEX_MAP[startStr.slice(0, 2)];
      const e = DAY_INDEX_MAP[endStr.slice(0, 2)];
      if (s === undefined || e === undefined) continue;
      if (s <= e && todayIdx >= s && todayIdx <= e) return true;
      if (s > e && (todayIdx >= s || todayIdx <= e)) return true;
    } else {
      const d = DAY_INDEX_MAP[trimmed.slice(0, 2)];
      if (d === todayIdx) return true;
    }
  }
  return false;
}

export function parseOpeningHoursStatus(rawHours: string | null): OpeningStatusInfo {
  if (!rawHours || !rawHours.trim()) {
    return {
      state: 'unknown',
      label: 'Opening hours unavailable',
      rawHours: null,
    };
  }

  const trimmed = rawHours.trim();
  if (trimmed === '24/7') {
    return { state: 'open', label: 'Open 24/7', rawHours: trimmed };
  }

  const now = new Date();
  const todayIdx = now.getDay();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const segments = trimmed.split(';').map((s) => s.trim()).filter(Boolean);
  let matchedRule = false;

  for (const seg of segments) {
    const match = seg.match(
      /^(?:([A-Za-z,-]+)\s+)?(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/
    );
    if (!match) continue;
    const [, daySpec, startTime, endTime] = match;
    if (daySpec && !isCurrentDayInToken(daySpec, todayIdx)) {
      continue;
    }
    matchedRule = true;
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    const startMins = sh * 60 + sm;
    const endMins = eh * 60 + em;

    const isOpen =
      endMins >= startMins
        ? currentMinutes >= startMins && currentMinutes <= endMins
        : currentMinutes >= startMins || currentMinutes <= endMins;

    if (isOpen) {
      return {
        state: 'open',
        label: `Open now · ${startTime}–${endTime}`,
        rawHours: trimmed,
      };
    }
    return {
      state: 'closed',
      label: `Closed now · ${startTime}–${endTime}`,
      rawHours: trimmed,
    };
  }

  if (!matchedRule && segments.length > 0) {
    return {
      state: 'unknown',
      label: `Hours: ${trimmed}`,
      rawHours: trimmed,
    };
  }

  return {
    state: 'unknown',
    label: `Hours: ${trimmed}`,
    rawHours: trimmed,
  };
}

interface NominatimRawItem {
  osm_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  category?: string;
  type: string;
  address?: {
    road?: string;
    neighbourhood?: string;
    suburb?: string;
    city?: string;
    town?: string;
    village?: string;
    postcode?: string;
  };
  extratags?: Record<string, string> | null;
}

function mapOsmTypeToRadarCategory(
  name: string,
  osmCategory: string | undefined,
  osmType: string,
  extratags?: Record<string, string> | null
): RadarPlaceCategory | null {
  const lower = name.toLowerCase();
  const type = osmType.toLowerCase();
  const cat = (osmCategory ?? '').toLowerCase();

  if (type === 'bakery' || lower.includes('bakery') || lower.includes('bakehouse')) {
    return 'Bakery';
  }
  if (type === 'books' || type === 'bookshop' || lower.includes('bookstore') || lower.includes('book shop')) {
    return 'Bookstore';
  }
  if (type === 'library' || lower.includes('library') || lower.includes('reading room')) {
    return 'Library';
  }
  if (
    type === 'gallery' ||
    extratags?.tourism === 'gallery' ||
    lower.includes('gallery')
  ) {
    return 'Art Gallery';
  }
  if (
    type === 'attraction' ||
    type === 'museum' ||
    type === 'viewpoint' ||
    extratags?.tourism === 'attraction' ||
    extratags?.tourism === 'museum' ||
    extratags?.tourism === 'viewpoint' ||
    Boolean(extratags?.historic)
  ) {
    return 'Attraction';
  }
  if (
    type === 'arts_centre' ||
    type === 'studio' ||
    lower.includes('studio') ||
    lower.includes('creative') ||
    lower.includes('cultural')
  ) {
    return 'Creative Space';
  }
  if (
    type === 'garden' ||
    type === 'park' ||
    type === 'botanical_garden' ||
    cat === 'leisure' ||
    lower.includes('garden') ||
    lower.includes('park')
  ) {
    return 'Garden';
  }
  if (
    type === 'restaurant' ||
    type === 'bistro' ||
    extratags?.amenity === 'restaurant'
  ) {
    return 'Restaurant';
  }
  if (type === 'cafe' || type === 'tea' || type === 'coffee' || lower.includes('cafe') || lower.includes('coffee') || lower.includes('tea')) {
    return 'Café';
  }
  if (type === 'community_centre' || type === 'social_facility') {
    return 'Local Hangout';
  }
  return null;
}

function buildRadarFacilities(extratags?: Record<string, string> | null): RadarPlaceFacility[] {
  if (!extratags) return [];
  const facilities: RadarPlaceFacility[] = [];

  if (extratags.internet_access === 'yes' || extratags.internet_access === 'wlan') {
    facilities.push({ label: 'Wi-Fi', available: true });
  } else if (extratags.internet_access === 'no') {
    facilities.push({ label: 'Wi-Fi', available: false });
  }

  if (extratags.outdoor_seating === 'yes') {
    facilities.push({ label: 'Outdoor Seating', available: true });
  } else if (extratags.outdoor_seating === 'no') {
    facilities.push({ label: 'Outdoor Seating', available: false });
  }

  if (extratags.wheelchair === 'yes') {
    facilities.push({ label: 'Wheelchair Access', available: true });
  } else if (extratags.wheelchair === 'limited') {
    facilities.push({ label: 'Wheelchair Access', available: 'limited' });
  } else if (extratags.wheelchair === 'no') {
    facilities.push({ label: 'Wheelchair Access', available: false });
  }

  if (extratags['diet:vegetarian'] === 'yes') {
    facilities.push({ label: 'Vegetarian Options', available: true });
  }

  if (extratags.fee === 'no') {
    facilities.push({ label: 'Free Entry', available: true });
  }

  return facilities;
}

function inferPriceCategoryFromOsm(
  category: RadarPlaceCategory,
  extratags?: Record<string, string> | null
): RawRadarPlace['priceCategory'] {
  if (extratags?.fee === 'no' || category === 'Garden' || category === 'Library') {
    if (extratags?.fee === 'yes' || extratags?.charge) {
      return 'Budget-Friendly';
    }
    return extratags?.fee === 'no' ? 'Free Entry' : 'Price not listed';
  }
  return 'Price not listed';
}

function mapNominatimToRawRadarPlace(item: NominatimRawItem): RawRadarPlace | null {
  if (!item.name || !item.name.trim()) return null;
  const tags = item.extratags ?? {};
  if (tags['brand:wikidata']) return null;
  const lowerName = item.name.toLowerCase();
  if (CORPORATE_CHAIN_NAMES.some((chain) => lowerName.includes(chain))) {
    return null;
  }

  const mappedCategory = mapOsmTypeToRadarCategory(
    item.name,
    item.category,
    item.type,
    tags
  );
  if (!mappedCategory) return null;

  const city =
    item.address?.city ||
    item.address?.town ||
    item.address?.village ||
    'Nearby Area';
  const neighbourhood =
    item.address?.suburb ||
    item.address?.neighbourhood ||
    item.address?.road ||
    city;

  const addressParts = [
    item.address?.road,
    item.address?.suburb || item.address?.neighbourhood,
    city,
    item.address?.postcode,
  ].filter(Boolean);

  const facilities = buildRadarFacilities(tags);
  const openingStatus = parseOpeningHoursStatus(tags.opening_hours ?? null);

  const atmosphereTags: string[] = [
    mappedCategory.toLowerCase(),
    tags.outdoor_seating === 'yes' ? 'outdoor seating' : '',
    tags.internet_access === 'yes' || tags.internet_access === 'wlan' ? 'wi-fi' : '',
    tags['garden:type'] ? `${tags['garden:type']} garden` : '',
    tags.historic ? 'heritage' : '',
    ...(tags.cuisine ? tags.cuisine.split(';').slice(0, 2) : []),
    mappedCategory === 'Library' || mappedCategory === 'Bookstore' ? 'quiet' : '',
    mappedCategory === 'Garden' ? 'greenery' : '',
    mappedCategory === 'Art Gallery' || mappedCategory === 'Creative Space' ? 'artistic' : '',
    'independent',
  ].filter(Boolean);

  const richTagCount = Object.keys(tags).length;

  return {
    id: `radar-osm-${item.osm_id}`,
    osmId: item.osm_id,
    name: item.name.trim(),
    category: mappedCategory,
    address: addressParts.length > 0 ? addressParts.join(', ') : item.display_name,
    neighbourhood,
    city,
    coordinates: {
      lat: Number(item.lat),
      lng: Number(item.lon),
    },
    openingStatus,
    priceCategory: inferPriceCategoryFromOsm(mappedCategory, tags),
    atmosphereTags: Array.from(new Set(atmosphereTags)),
    hasRichOsmTags: richTagCount >= 2,
    tagTransparencyNote:
      richTagCount >= 2
        ? 'Verified OpenStreetMap listing with venue tags'
        : 'OpenStreetMap location verified · limited atmosphere metadata',
    facilities,
    website: tags.website ?? null,
    listingSource: 'osm-live',
  };
}

function getLocalVerifiedPlaces(): RawRadarPlace[] {
  const fromHiddenCorners: RawRadarPlace[] = VERIFIED_HIDDEN_CORNERS.map((item) => {
    const category: RadarPlaceCategory =
      item.placeKind === 'Bakery'
        ? 'Bakery'
        : item.placeKind === 'Bookstore Café'
          ? 'Bookstore'
          : item.placeKind === 'Local Hangout'
            ? 'Local Hangout'
            : 'Café';

    return {
      id: item.id,
      osmId: item.osmId,
      name: item.name,
      category,
      address: item.address,
      neighbourhood: item.neighbourhood,
      city: item.city,
      coordinates: item.coordinates,
      googlePlaceId: item.googlePlaceId,
      googleMapsUri: item.googleMapsUri ?? null,
      openingStatus: parseOpeningHoursStatus(item.openingHours),
      priceCategory:
        item.priceCategory === 'Not Listed'
          ? 'Price not listed'
          : item.priceCategory,
      atmosphereTags: item.atmosphereTags,
      hasRichOsmTags: true,
      tagTransparencyNote: 'Verified OpenStreetMap listing with Ethospace atmosphere notes',
      facilities: item.facilities
        .filter((f): f is { label: string; available: boolean | 'limited' } => f.available !== 'unknown')
        .map((f) => ({ label: f.label, available: f.available })),
      website: item.website ?? null,
      listingSource: 'osm-verified',
    };
  });

  const fromAtlasParksAndPublic: RawRadarPlace[] = WEST_BENGAL_PLACES.filter(
    (p) => p.category === 'Parks' || p.category === 'Public Spaces'
  ).map((p) => {
    const category: RadarPlaceCategory = p.category === 'Parks' ? 'Garden' : 'Local Hangout';
    return {
      id: `atlas-${p.id}`,
      name: p.name,
      category,
      address: p.location,
      neighbourhood: p.location.split(',')[0]?.trim() || p.city,
      city: p.city,
      coordinates: p.coordinates,
      googlePlaceId: p.googlePlaceId,
      wikiTitle: p.wikiTitle ?? ATLAS_LANDMARK_WIKI_TITLES[p.id],
      openingStatus: {
        state: 'unknown',
        label: 'Opening hours not listed',
        rawHours: null,
      },
      priceCategory: p.category === 'Parks' ? 'Free Entry' : 'Price not listed',
      atmosphereTags: [
        category.toLowerCase(),
        p.primaryEmotion.toLowerCase(),
        p.secondaryEmotion.toLowerCase(),
        ...p.relatedImpressions.map((t) => t.toLowerCase()),
      ],
      hasRichOsmTags: true,
      tagTransparencyNote: 'Curated West Bengal place record · coordinates verified',
      facilities: [
        ...(p.category === 'Parks' ? [{ label: 'Outdoor Open-Air', available: true as const }] : []),
        ...(p.metrics.accessibilityRating >= 3.8
          ? [{ label: 'Wheelchair Access', available: 'limited' as const }]
          : []),
      ],
      listingSource: 'osm-verified',
    };
  });

  return [...fromHiddenCorners, ...fromAtlasParksAndPublic];
}

export async function reverseGeocodeNominatim(
  coords: Coordinates
): Promise<ReverseGeocodeResult> {
  return reverseGeocodeLocation(coords);
}

export async function geocodeRadarLocation(
  query: string
): Promise<RadarAnchor | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&q=${encodeURIComponent(
      trimmed
    )}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const results = (await res.json()) as NominatimRawItem[];
      const first = results[0];
      if (first) {
        const area =
          first.address?.suburb ||
          first.address?.neighbourhood ||
          first.address?.road;
        const city =
          first.address?.city ||
          first.address?.town ||
          first.address?.village;
        const cleanLabel =
          area && city
            ? `${area}, ${city}`
            : first.display_name.split(',').slice(0, 2).join(', ');

        return {
          coordinates: { lat: Number(first.lat), lng: Number(first.lon) },
          label: cleanLabel,
          source: 'manual-search',
          reverseGeocodeResolved: true,
        };
      }
    }
  } catch (err) {
    console.warn('[Ethospace Geocode] Nominatim search failed; trying Photon fallback.', err);
  }

  // Fallback to Photon geocoder (CORS-safe, no API key required)
  const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&limit=1`;
  const photonRes = await fetch(photonUrl, { headers: { Accept: 'application/json' } });
  if (!photonRes.ok) {
    throw new Error('Could not reach OpenStreetMap location search.');
  }
  const photonData = (await photonRes.json()) as {
    features?: Array<{
      geometry?: { coordinates?: [number, number] };
      properties?: {
        name?: string;
        district?: string;
        city?: string;
        state?: string;
        country?: string;
      };
    }>;
  };
  const feat = photonData.features?.[0];
  const coords = feat?.geometry?.coordinates;
  if (!feat || !coords || coords.length < 2) return null;

  const props = feat.properties ?? {};
  const label =
    [props.name, props.district, props.city || props.state, props.country]
      .filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx)
      .slice(0, 2)
      .join(', ') || trimmed;

  return {
    coordinates: { lat: Number(coords[1]), lng: Number(coords[0]) },
    label,
    source: 'manual-search',
    reverseGeocodeResolved: true,
  };
}

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

const OVERPASS_ENDPOINTS = [
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

function mapOverpassElementToRawRadarPlace(
  el: OverpassElement
): RawRadarPlace | null {
  const tags = el.tags ?? {};
  const name = tags.name?.trim();
  if (!name) return null;

  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (lat === undefined || lng === undefined || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  const osmCategory = tags.leisure
    ? 'leisure'
    : tags.tourism
      ? 'tourism'
      : tags.shop
        ? 'shop'
        : 'amenity';
  const osmType =
    tags.shop || tags.tourism || tags.leisure || tags.amenity || tags.historic || '';

  return mapNominatimToRawRadarPlace({
    osm_id: el.id,
    lat: String(lat),
    lon: String(lng),
    name,
    display_name: [
      name,
      tags['addr:street'],
      tags['addr:suburb'] || tags['addr:neighbourhood'],
      tags['addr:city'],
    ]
      .filter(Boolean)
      .join(', '),
    category: osmCategory,
    type: osmType,
    address: {
      road: tags['addr:street'],
      neighbourhood: tags['addr:neighbourhood'],
      suburb: tags['addr:suburb'],
      city: tags['addr:city'],
      town: tags['addr:town'],
      village: tags['addr:village'],
      postcode: tags['addr:postcode'],
    },
    extratags: tags,
  });
}

async function fetchOverpassNearbyPlaces(
  anchor: Coordinates,
  radiusKm: number
): Promise<RawRadarPlace[]> {
  const radiusMeters = Math.min(18000, Math.max(800, Math.round(radiusKm * 1000)));
  const query = `[out:json][timeout:14];
(
  nwr(around:${radiusMeters},${anchor.lat.toFixed(6)},${anchor.lng.toFixed(6)})[name]["amenity"~"^(cafe|restaurant|bakery|library|arts_centre|community_centre|tea)$"];
  nwr(around:${radiusMeters},${anchor.lat.toFixed(6)},${anchor.lng.toFixed(6)})[name]["shop"~"^(bakery|books|coffee|tea)$"];
  nwr(around:${radiusMeters},${anchor.lat.toFixed(6)},${anchor.lng.toFixed(6)})[name]["tourism"~"^(attraction|gallery|museum|viewpoint)$"];
  nwr(around:${radiusMeters},${anchor.lat.toFixed(6)},${anchor.lng.toFixed(6)})[name]["leisure"~"^(garden|park)$"];
);
out center tags 90;`;

  let lastError: unknown = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 11000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Overpass HTTP ${res.status}`);
      }

      const payload = (await res.json()) as {
        elements?: OverpassElement[];
        error?: string;
        remark?: string;
      };
      if (payload.error || !Array.isArray(payload.elements)) {
        throw new Error(payload.error || 'Overpass returned an invalid payload');
      }

      const mapped = new Map<string, RawRadarPlace>();
      for (const el of payload.elements) {
        const place = mapOverpassElementToRawRadarPlace(el);
        if (place && !mapped.has(place.id)) {
          mapped.set(place.id, place);
        }
      }

      const list = Array.from(mapped.values());
      if (list.length === 0) {
        throw new Error('Overpass returned 0 matching POIs');
      }
      console.info(
        `[Ethospace Nearby] Overpass (${endpoint}) returned ${list.length} places within ${radiusKm} km.`
      );
      return list;
    } catch (err) {
      lastError = err;
      console.warn(`[Ethospace Nearby] Overpass endpoint failed (${endpoint}):`, err);
    } finally {
      window.clearTimeout(timer);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Overpass API endpoints did not respond.');
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    osm_id?: number;
    osm_key?: string;
    osm_value?: string;
    name?: string;
    street?: string;
    district?: string;
    locality?: string;
    city?: string;
    state?: string;
    postcode?: string;
  };
}

function mapPhotonFeatureToRawRadarPlace(feat: PhotonFeature): RawRadarPlace | null {
  const props = feat.properties;
  const coords = feat.geometry?.coordinates;
  if (!props?.name || !coords || coords.length < 2) return null;
  if (!props.osm_key || props.osm_key === 'highway' || props.osm_key === 'boundary') {
    return null;
  }
  const [lng, lat] = coords;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  return mapNominatimToRawRadarPlace({
    osm_id: props.osm_id ?? Math.abs(Math.round(lat * 100000 + lng * 100000)),
    lat: String(lat),
    lon: String(lng),
    name: props.name,
    display_name: [props.name, props.street, props.district, props.city]
      .filter(Boolean)
      .join(', '),
    category: props.osm_key,
    type: props.osm_value ?? '',
    address: {
      road: props.street,
      neighbourhood: props.locality || props.district,
      suburb: props.district,
      city: props.city || props.state,
      postcode: props.postcode,
    },
    extratags: {
      [props.osm_key]: props.osm_value ?? 'yes',
    },
  });
}

async function fetchPhotonAndWikiNearbyPlaces(
  anchor: Coordinates,
  radiusKm: number
): Promise<RawRadarPlace[]> {
  const latDelta = (radiusKm * 1.15) / 111.32;
  const cosLat = Math.max(0.2, Math.cos((anchor.lat * Math.PI) / 180));
  const lngDelta = (radiusKm * 1.15) / (111.32 * cosLat);
  const bbox = [
    (anchor.lng - lngDelta).toFixed(5),
    (anchor.lat - latDelta).toFixed(5),
    (anchor.lng + lngDelta).toFixed(5),
    (anchor.lat + latDelta).toFixed(5),
  ].join(',');

  const photonTerms = ['cafe', 'coffee', 'restaurant', 'bakery', 'museum', 'library', 'book', 'park'];

  const photonSettled = await Promise.allSettled(
    photonTerms.map(async (term) => {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
        term
      )}&lat=${anchor.lat.toFixed(5)}&lon=${anchor.lng.toFixed(5)}&bbox=${bbox}&limit=12`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`Photon HTTP ${res.status}`);
      const data = (await res.json()) as { features?: PhotonFeature[] };
      return data.features ?? [];
    })
  );

  const mappedById = new Map<string, RawRadarPlace>();
  for (const res of photonSettled) {
    if (res.status !== 'fulfilled') continue;
    for (const feat of res.value) {
      const mapped = mapPhotonFeatureToRawRadarPlace(feat);
      if (mapped && !mappedById.has(mapped.id)) {
        mappedById.set(mapped.id, mapped);
      }
    }
  }

  // Also enrich with nearby landmarks/attractions from Wikipedia GeoSearch (CORS-enabled, no key)
  try {
    const wikiRadius = Math.min(10000, Math.max(1000, Math.round(radiusKm * 1000)));
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${anchor.lat.toFixed(
      5
    )}|${anchor.lng.toFixed(5)}&gsradius=${wikiRadius}&gslimit=12&format=json&origin=*`;
    const wikiRes = await fetch(wikiUrl);
    if (wikiRes.ok) {
      const wikiJson = (await wikiRes.json()) as {
        query?: {
          geosearch?: Array<{
            pageid: number;
            title: string;
            lat: number;
            lon: number;
          }>;
        };
      };
      for (const item of wikiJson.query?.geosearch ?? []) {
        const lower = item.title.toLowerCase();
        if (lower.includes('fire') || lower.includes('murder') || lower.includes('election')) {
          continue;
        }
        const category: RadarPlaceCategory =
          lower.includes('cafe') || lower.includes('coffee')
            ? 'Café'
            : lower.includes('restaurant')
              ? 'Restaurant'
              : lower.includes('garden') || lower.includes('park')
                ? 'Garden'
                : lower.includes('library')
                  ? 'Library'
                  : lower.includes('gallery')
                    ? 'Art Gallery'
                    : 'Attraction';
        const id = `wiki-${item.pageid}`;
        if (!mappedById.has(id)) {
          mappedById.set(id, {
            id,
            wikiPageId: item.pageid,
            wikiTitle: item.title,
            name: item.title,
            category,
            address: 'Nearby landmark & attraction',
            neighbourhood: 'Nearby Area',
            city: 'Nearby',
            coordinates: { lat: item.lat, lng: item.lon },
            openingStatus: {
              state: 'unknown',
              label: 'Opening hours not listed',
              rawHours: null,
            },
            priceCategory: 'Price not listed',
            atmosphereTags: [category.toLowerCase(), 'landmark', 'attraction', 'local'],
            hasRichOsmTags: false,
            tagTransparencyNote: 'Verified Wikimedia Geosearch landmark near your coordinates',
            facilities: [],
            listingSource: 'osm-live',
          });
        }
      }
    }
  } catch (err) {
    console.warn('[Ethospace Nearby] Wikipedia GeoSearch optional enrichment failed:', err);
  }

  const list = Array.from(mappedById.values());
  console.info(
    `[Ethospace Nearby] Photon + GeoSearch returned ${list.length} nearby spots.`
  );
  return list;
}

export async function fetchNearbyPlacesForRadar(
  anchor: Coordinates,
  radiusKm: number
): Promise<{
  places: RawRadarPlace[];
  partialWarning: string | null;
}> {
  const fetchRadiusKm = Math.max(radiusKm, 5);
  const cacheKey = `${anchor.lat.toFixed(3)},${anchor.lng.toFixed(3)}:${Math.ceil(fetchRadiusKm)}`;

  const localPlaces = getLocalVerifiedPlaces();

  const cached = sessionDiscoveryCache.get(cacheKey);
  if (cached) {
    const merged = mergeRawPlaces(cached, localPlaces);
    return { places: merged, partialWarning: null };
  }

  let liveList: RawRadarPlace[] = [];
  let partialWarning: string | null = null;

  const [googleRes, overpassRes] = await Promise.allSettled([
    searchNearbyGooglePlacesForRadar(anchor, fetchRadiusKm),
    fetchOverpassNearbyPlaces(anchor, fetchRadiusKm),
  ]);

  const googlePlaces = googleRes.status === 'fulfilled' ? googleRes.value : [];
  const overpassPlaces = overpassRes.status === 'fulfilled' ? overpassRes.value : [];

  liveList = [...googlePlaces, ...overpassPlaces];

  if (overpassPlaces.length === 0 && googlePlaces.length === 0) {
    try {
      liveList = await fetchPhotonAndWikiNearbyPlaces(anchor, fetchRadiusKm);
      if (liveList.length === 0) {
        partialWarning =
          'No live cafés, restaurants, or attractions were returned within this radius. Try expanding the Vibe Radius or searching a nearby city.';
      }
    } catch (err) {
      console.error('[Ethospace Nearby] All live POI providers failed:', err);
      partialWarning =
        'Live nearby discovery services are temporarily unavailable. Showing any verified records within your selected radius.';
    }
  }

  if (liveList.length > 0) {
    sessionDiscoveryCache.set(cacheKey, liveList);
  }

  const merged = mergeRawPlaces(liveList, localPlaces);
  return { places: merged, partialWarning };
}

function normalizePlaceNameForDedup(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function areSameVenue(a: RawRadarPlace, b: RawRadarPlace): boolean {
  if (a.googlePlaceId && b.googlePlaceId && a.googlePlaceId === b.googlePlaceId) {
    return true;
  }
  if (a.osmId && b.osmId && a.osmId === b.osmId) {
    return true;
  }
  const dist = haversineDistanceKm(a.coordinates, b.coordinates);
  if (dist > 0.14) return false;
  const na = normalizePlaceNameForDedup(a.name);
  const nb = normalizePlaceNameForDedup(b.name);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
}

function mergeRawPlaces(
  livePlaces: RawRadarPlace[],
  localPlaces: RawRadarPlace[]
): RawRadarPlace[] {
  const merged: RawRadarPlace[] = localPlaces.map((item) => ({ ...item }));

  for (const live of livePlaces) {
    const matchIdx = merged.findIndex((existing) => areSameVenue(existing, live));
    if (matchIdx >= 0) {
      const existing = merged[matchIdx];
      if (live.listingSource === 'google-places') {
        merged[matchIdx] = {
          ...existing,
          googlePlaceId: existing.googlePlaceId ?? live.googlePlaceId,
          googleMapsUri: existing.googleMapsUri ?? live.googleMapsUri ?? null,
          rating: existing.rating ?? live.rating ?? null,
          userRatingCount: existing.userRatingCount ?? live.userRatingCount ?? null,
          weekdayDescriptions:
            existing.weekdayDescriptions && existing.weekdayDescriptions.length > 0
              ? existing.weekdayDescriptions
              : live.weekdayDescriptions,
          website: existing.website ?? live.website ?? null,
        };
        if (live.googlePlaceId) {
          const cachedMedia = getCachedPlaceMediaSummary(`google-${live.googlePlaceId}`);
          if (cachedMedia) {
            seedPlaceMediaSummaryInSession({
              ...cachedMedia,
              placeKey: existing.id,
            });
          }
        }
      }
    } else if (!merged.some((existing) => existing.id === live.id)) {
      merged.push(live);
    }
  }

  return merged;
}

export function rankAndExplainPlaces(
  rawPlaces: RawRadarPlace[],
  anchor: Coordinates,
  radiusKm: number,
  selectedVibes: RadarVibe[],
  selectedCategories: RadarPlaceCategory[],
  preferences: RadarPreferences
): RadarPlaceRecord[] {
  const results: RadarPlaceRecord[] = [];

  for (const place of rawPlaces) {
    const distanceKm = haversineDistanceKm(anchor, place.coordinates);
    if (distanceKm > radiusKm) continue;

    if (
      selectedCategories.length > 0 &&
      !selectedCategories.includes(place.category)
    ) {
      continue;
    }

    if (preferences.freeEntryOnly && place.priceCategory !== 'Free Entry') {
      continue;
    }
    if (
      preferences.wifiListedOnly &&
      !place.facilities.some((f) => f.label === 'Wi-Fi' && f.available === true)
    ) {
      continue;
    }
    if (
      preferences.outdoorOnly &&
      !place.facilities.some(
        (f) =>
          (f.label === 'Outdoor Seating' || f.label === 'Outdoor Open-Air') &&
          f.available === true
      ) &&
      place.category !== 'Garden'
    ) {
      continue;
    }
    if (
      preferences.wheelchairAccessibleOnly &&
      !place.facilities.some(
        (f) =>
          f.label === 'Wheelchair Access' &&
          (f.available === true || f.available === 'limited')
      )
    ) {
      continue;
    }
    if (preferences.openNowOnly && place.openingStatus.state !== 'open') {
      continue;
    }

    const haystack = [
      place.category.toLowerCase(),
      place.name.toLowerCase(),
      ...place.atmosphereTags,
      ...place.facilities.filter((f) => f.available !== false).map((f) => f.label.toLowerCase()),
    ].join(' ');

    const matchedVibes: RadarVibe[] = [];
    const reasons: string[] = [];
    let vibeSignalPoints = 0;

    if (selectedVibes.length === 0) {
      reasons.push(
        `${formatDistance(distanceKm)} away · ${place.category} verified on OpenStreetMap`
      );
      vibeSignalPoints = 1;
    } else {
      for (const vibe of selectedVibes) {
        const meta = VIBE_LABEL_MAP[vibe];
        const categoryAligned = meta.preferredCategories.includes(place.category);
        const keywordHits = meta.affinityKeywords.filter((kw) =>
          haystack.includes(kw)
        );

        if (categoryAligned || keywordHits.length > 0) {
          matchedVibes.push(vibe);
          vibeSignalPoints += categoryAligned ? 2 : 0;
          vibeSignalPoints += Math.min(2, keywordHits.length);
        }
      }

      if (matchedVibes.length === 0) {
        continue;
      }

      reasons.push(`${formatDistance(distanceKm)} from your anchor`);
      reasons.push(
        `${place.category} aligns with ${matchedVibes.join(' & ')}`
      );
      if (place.facilities.some((f) => f.available === true)) {
        const verifiedAmenity = place.facilities
          .filter((f) => f.available === true)
          .slice(0, 2)
          .map((f) => f.label)
          .join(', ');
        reasons.push(`OSM-listed: ${verifiedAmenity}`);
      } else if (!place.hasRichOsmTags) {
        reasons.push('Matched via category; detailed OSM atmosphere tags unavailable');
      }
    }

    const proximityBonus = Math.max(0, 1 - distanceKm / Math.max(radiusKm, 0.5)) * 2;
    const matchStrength = Number((vibeSignalPoints + proximityBonus).toFixed(2));

    results.push({
      ...place,
      distanceKm,
      matchedVibes,
      matchReasons: reasons,
      matchStrength,
      isEstimatedAtmosphere: !place.hasRichOsmTags,
    });
  }

  return results.sort((a, b) => {
    const distDiff = a.distanceKm - b.distanceKm;
    if (Math.abs(distDiff) > 0.05) {
      return distDiff;
    }
    return b.matchStrength - a.matchStrength;
  });
}

export function loadVibeCollection(): SavedRadarPlace[] {
  try {
    const raw = window.localStorage.getItem(VIBE_COLLECTION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleVibeCollectionPlace(
  place: RadarPlaceRecord
): SavedRadarPlace[] {
  const existing = loadVibeCollection();
  const alreadySaved = existing.some((item) => item.id === place.id);

  let next: SavedRadarPlace[];
  if (alreadySaved) {
    next = existing.filter((item) => item.id !== place.id);
  } else {
    const savedEntry: SavedRadarPlace = {
      id: place.id,
      googlePlaceId: place.googlePlaceId,
      name: place.name,
      category: place.category,
      address: place.address,
      city: place.city,
      coordinates: place.coordinates,
      priceCategory: place.priceCategory,
      atmosphereTags: place.atmosphereTags,
      googleMapsUri: place.googleMapsUri ?? null,
      savedAt: new Date().toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    next = [savedEntry, ...existing];
  }

  try {
    window.localStorage.setItem(
      VIBE_COLLECTION_STORAGE_KEY,
      JSON.stringify(next)
    );
  } catch {
    // ignore quota issues
  }

  return next;
}

export function removeVibeCollectionById(id: string): SavedRadarPlace[] {
  const existing = loadVibeCollection();
  const next = existing.filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(
      VIBE_COLLECTION_STORAGE_KEY,
      JSON.stringify(next)
    );
  } catch {
    // ignore quota issues
  }
  return next;
}
