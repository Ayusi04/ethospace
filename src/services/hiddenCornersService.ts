import {
  DISCOVERY_CATEGORIES,
  HIDDEN_CORNER_PHOTOS,
  VERIFIED_HIDDEN_CORNERS,
} from '../data/hiddenCornersData';
import {
  CafeCommunityExperience,
  DiscoveryCategory,
  HiddenCornerFacility,
  HiddenCornerPlace,
  HiddenCornerSubmissionInput,
} from '../types/hiddenCorners';
import { Coordinates } from '../types/place';

const SAVED_COLLECTION_KEY = 'ethospace_my_hidden_places_v1';
const COMMUNITY_CORNERS_KEY = 'ethospace_community_hidden_corners_v1';
const CAFE_EXPERIENCES_KEY = 'ethospace_hidden_corner_experiences_v1';

const CORPORATE_CHAIN_PATTERNS = [
  'starbucks',
  'cafe coffee day',
  'costa coffee',
  'barista',
  'mio amore',
  'monginis',
  'nescafe',
  'dunkin',
  'tim hortons',
  'mcdonald',
  'kfc',
  'burger king',
  'subway',
];

function isIndependentPlace(name: string, brandWikidata?: string): boolean {
  if (brandWikidata) return false;
  const lower = name.toLowerCase();
  return !CORPORATE_CHAIN_PATTERNS.some((chain) => lower.includes(chain));
}

export function loadSavedPlaceIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_COLLECTION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedPlaceIds(ids: string[]): void {
  try {
    window.localStorage.setItem(SAVED_COLLECTION_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage limits
  }
}

export function loadCommunityHiddenCorners(): HiddenCornerPlace[] {
  try {
    const raw = window.localStorage.getItem(COMMUNITY_CORNERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCommunityHiddenCorner(
  input: HiddenCornerSubmissionInput
): HiddenCornerPlace {
  const created: HiddenCornerPlace = {
    id: `community-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim(),
    placeKind: 'Local Hangout',
    address: input.locationQuery.trim(),
    neighbourhood: input.neighbourhood.trim() || input.city.trim(),
    city: input.city.trim(),
    coordinates: input.coordinates,
    listingSource: 'community-submitted',
    verifiedLabel: 'Community Submission · Unverified',
    categories:
      input.categories.length > 0 ? input.categories : ['Local Secrets'],
    atmosphereTags:
      input.atmosphereTags.length > 0
        ? input.atmosphereTags
        : ['independent', 'local', 'community-suggested'],
    personality: input.whyDiscovered.trim(),
    whyDiscovered: input.whyDiscovered.trim(),
    photos: input.photoDataUrl ? [input.photoDataUrl] : [],
    openingHours: input.openingHours.trim() || null,
    priceCategory: 'Not Listed',
    noiseLevel: 'Unverified',
    facilities: [],
    communityExperiences: [],
  };

  try {
    const existing = loadCommunityHiddenCorners();
    const updated = [created, ...existing].slice(0, 40);
    window.localStorage.setItem(COMMUNITY_CORNERS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage limits
  }

  return created;
}

export function loadCafeExperiencesMap(): Record<string, CafeCommunityExperience[]> {
  try {
    const raw = window.localStorage.getItem(CAFE_EXPERIENCES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function addCafeCommunityExperience(
  placeId: string,
  reflection: string,
  atmosphereFelt: string
): Record<string, CafeCommunityExperience[]> {
  const map = loadCafeExperiencesMap();
  const entry: CafeCommunityExperience = {
    id: `cafe-exp-${Date.now()}`,
    reflection: reflection.trim(),
    atmosphereFelt: atmosphereFelt.trim() || 'Atmospheric',
    submittedAt: new Date().toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };

  const next: Record<string, CafeCommunityExperience[]> = {
    ...map,
    [placeId]: [entry, ...(map[placeId] ?? [])],
  };

  try {
    window.localStorage.setItem(CAFE_EXPERIENCES_KEY, JSON.stringify(next));
  } catch {
    // ignore storage limits
  }
  return next;
}

interface NominatimItem {
  osm_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  type: string;
  boundingbox?: [string, string, string, string];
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

function inferCategoriesFromOsm(
  name: string,
  type: string,
  extratags?: Record<string, string> | null
): DiscoveryCategory[] {
  const cats: DiscoveryCategory[] = [];
  const lower = name.toLowerCase();
  const cuisine = (extratags?.cuisine ?? '').toLowerCase();

  if (type === 'bakery' || cuisine.includes('cake') || cuisine.includes('pastry')) {
    cats.push('Sweet Hideouts');
  }
  if (lower.includes('book') || lower.includes('library') || lower.includes('read')) {
    cats.push('Quiet Corners', 'Window Stories');
  }
  if (extratags?.outdoor_seating === 'yes' || lower.includes('garden') || lower.includes('courtyard')) {
    cats.push('Green Escapes');
  }
  if (lower.includes('art') || lower.includes('studio') || lower.includes('roast')) {
    cats.push('Creative Spaces');
  }
  if (extratags?.opening_hours?.includes('22:') || extratags?.opening_hours?.includes('23:')) {
    cats.push('After Hours');
  }
  if (cats.length === 0) {
    cats.push('Local Secrets', 'Tiny Treasures');
  }
  return Array.from(new Set(cats)).slice(0, 3);
}

function buildFacilitiesFromOsm(
  extratags?: Record<string, string> | null
): HiddenCornerFacility[] {
  if (!extratags) return [];
  const list: HiddenCornerFacility[] = [];

  if (extratags.internet_access === 'yes' || extratags.internet_access === 'wlan') {
    list.push({ label: 'Wi-Fi', available: true });
  } else if (extratags.internet_access === 'no' || extratags.wifi === 'no') {
    list.push({ label: 'Wi-Fi', available: false });
  }

  if (extratags.outdoor_seating === 'yes') {
    list.push({ label: 'Outdoor Seating', available: true });
  } else if (extratags.outdoor_seating === 'no') {
    list.push({ label: 'Outdoor Seating', available: false });
  }

  if (extratags.wheelchair === 'yes') {
    list.push({ label: 'Wheelchair Access', available: true });
  } else if (extratags.wheelchair === 'limited') {
    list.push({ label: 'Wheelchair Access', available: 'limited' });
  } else if (extratags.wheelchair === 'no') {
    list.push({ label: 'Wheelchair Access', available: false });
  }

  if (extratags['diet:vegetarian'] === 'yes') {
    list.push({ label: 'Vegetarian Options', available: true });
  }

  return list;
}

function mapOsmItemToHiddenCorner(item: NominatimItem): HiddenCornerPlace {
  const tags = item.extratags ?? {};
  const city =
    item.address?.city ||
    item.address?.town ||
    item.address?.village ||
    'Local Area';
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

  const isBakery = item.type === 'bakery';
  const isBookstore = item.type === 'books' || item.type === 'bookshop';
  const isTea = item.type === 'tea';
  const isHangoutOrRestaurant =
    item.type === 'restaurant' ||
    item.type === 'attraction' ||
    item.type === 'gallery' ||
    item.type === 'museum';

  const placeKind: HiddenCornerPlace['placeKind'] = isBakery
    ? 'Bakery'
    : isBookstore
      ? 'Bookstore Café'
      : isTea
        ? 'Tea House'
        : isHangoutOrRestaurant
          ? 'Local Hangout'
          : 'Café';

  const inferredCategories = inferCategoriesFromOsm(
    item.name || 'Local Café',
    item.type,
    tags
  );

  const atmosphereTags = [
    placeKind.toLowerCase(),
    tags.outdoor_seating === 'yes' ? 'outdoor seating' : null,
    tags.internet_access === 'yes' || tags.internet_access === 'wlan'
      ? 'wi-fi'
      : null,
    ...(tags.cuisine ? tags.cuisine.split(';').slice(0, 3) : []),
    'independent',
    neighbourhood.toLowerCase(),
  ].filter((v): v is string => Boolean(v));

  return {
    id: `osm-${item.osm_id}`,
    osmId: item.osm_id,
    name: item.name || 'Unnamed Neighbourhood Spot',
    placeKind,
    address:
      addressParts.length > 0 ? addressParts.join(', ') : item.display_name,
    neighbourhood,
    city,
    coordinates: {
      lat: Number(item.lat),
      lng: Number(item.lon),
    },
    listingSource: 'osm-verified',
    verifiedLabel: 'OpenStreetMap Verified',
    categories: inferredCategories,
    atmosphereTags: Array.from(new Set(atmosphereTags)),
    personality: `Independent ${placeKind.toLowerCase()} mapped in OpenStreetMap near ${neighbourhood}, ${city}.`,
    photos: [isBakery ? HIDDEN_CORNER_PHOTOS.artisanBakery : HIDDEN_CORNER_PHOTOS.heroCafe],
    openingHours: tags.opening_hours ?? null,
    priceCategory: 'Not Listed',
    noiseLevel: 'Unverified',
    facilities: buildFacilitiesFromOsm(tags),
    website: tags.website ?? null,
    communityExperiences: [],
  };
}

export async function geocodeLocationViaNominatim(
  locationQuery: string
): Promise<{ coordinates: Coordinates; city: string; neighbourhood: string; label: string } | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&q=${encodeURIComponent(
      locationQuery
    )}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const results = (await res.json()) as NominatimItem[];
      const first = results[0];
      if (first) {
        return {
          coordinates: { lat: Number(first.lat), lng: Number(first.lon) },
          city:
            first.address?.city ||
            first.address?.town ||
            first.address?.village ||
            locationQuery.trim(),
          neighbourhood:
            first.address?.suburb ||
            first.address?.neighbourhood ||
            first.address?.road ||
            '',
          label: first.display_name,
        };
      }
    }
  } catch (err) {
    console.warn('[Ethospace HiddenCorners] Nominatim geocode fallback to Photon:', err);
  }

  const photonRes = await fetch(
    `https://photon.komoot.io/api/?q=${encodeURIComponent(locationQuery)}&limit=1`,
    { headers: { Accept: 'application/json' } }
  );
  if (!photonRes.ok) {
    throw new Error('Could not reach OpenStreetMap geocoding service.');
  }
  const photonJson = (await photonRes.json()) as {
    features?: Array<{
      geometry?: { coordinates?: [number, number] };
      properties?: {
        name?: string;
        district?: string;
        city?: string;
        state?: string;
      };
    }>;
  };
  const feat = photonJson.features?.[0];
  const coords = feat?.geometry?.coordinates;
  if (!feat || !coords || coords.length < 2) return null;

  return {
    coordinates: { lat: Number(coords[1]), lng: Number(coords[0]) },
    city: feat.properties?.city || feat.properties?.state || locationQuery.trim(),
    neighbourhood: feat.properties?.district || '',
    label: [feat.properties?.name, feat.properties?.city].filter(Boolean).join(', '),
  };
}

export async function discoverNearbyPlacesFromOsm(
  coords: Coordinates,
  radiusDeg = 0.045
): Promise<HiddenCornerPlace[]> {
  const radiusMeters = Math.min(12000, Math.max(1500, Math.round(radiusDeg * 111000)));
  const overpassQuery = `[out:json][timeout:12];
(
  nwr(around:${radiusMeters},${coords.lat.toFixed(6)},${coords.lng.toFixed(6)})[name]["amenity"~"^(cafe|bakery|tea|restaurant)$"];
  nwr(around:${radiusMeters},${coords.lat.toFixed(6)},${coords.lng.toFixed(6)})[name]["shop"~"^(bakery|books|coffee|tea)$"];
  nwr(around:${radiusMeters},${coords.lat.toFixed(6)},${coords.lng.toFixed(6)})[name]["tourism"~"^(attraction|gallery|museum)$"];
);
out center tags 45;`;

  const endpoints = [
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass-api.de/api/interpreter',
  ];

  for (const endpoint of endpoints) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: `data=${encodeURIComponent(overpassQuery)}`,
        signal: controller.signal,
      });

      if (!res.ok) continue;

      const data = (await res.json()) as {
        error?: string;
        elements?: Array<{
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: Record<string, string>;
        }>;
      };

      if (data.error || !Array.isArray(data.elements)) {
        continue;
      }

      const seenIds = new Set<number>();
      const discovered: HiddenCornerPlace[] = [];

      for (const el of data.elements) {
        const tags = el.tags ?? {};
        const name = tags.name?.trim();
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (!name || lat === undefined || lng === undefined || seenIds.has(el.id)) continue;
        if (!isIndependentPlace(name, tags['brand:wikidata'])) continue;

        seenIds.add(el.id);
        const type = tags.shop || tags.tourism || tags.amenity || 'cafe';
        discovered.push(
          mapOsmItemToHiddenCorner({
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
            type,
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
          })
        );
      }

      if (discovered.length > 0) {
        return discovered;
      }
    } catch {
      // try next Overpass mirror or Photon fallback
    } finally {
      window.clearTimeout(timer);
    }
  }

  // Fallback to Photon spatial POI search (CORS-safe, no key required)
  const minLng = (coords.lng - radiusDeg).toFixed(5);
  const minLat = (coords.lat - radiusDeg).toFixed(5);
  const maxLng = (coords.lng + radiusDeg).toFixed(5);
  const maxLat = (coords.lat + radiusDeg).toFixed(5);
  const bbox = `${minLng},${minLat},${maxLng},${maxLat}`;

  const photonTerms = ['cafe', 'coffee', 'bakery', 'book', 'restaurant'];
  const photonResults = await Promise.allSettled(
    photonTerms.map(async (term) => {
      const r = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(
          term
        )}&lat=${coords.lat.toFixed(5)}&lon=${coords.lng.toFixed(5)}&bbox=${bbox}&limit=10`,
        { headers: { Accept: 'application/json' } }
      );
      if (!r.ok) throw new Error(`Photon HTTP ${r.status}`);
      const json = (await r.json()) as {
        features?: Array<{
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
        }>;
      };
      return json.features ?? [];
    })
  );

  const seenIds = new Set<number>();
  const discovered: HiddenCornerPlace[] = [];

  for (const res of photonResults) {
    if (res.status !== 'fulfilled') continue;
    for (const feat of res.value) {
      const props = feat.properties;
      const pt = feat.geometry?.coordinates;
      if (!props?.name || !pt || pt.length < 2) continue;
      if (!props.osm_key || props.osm_key === 'highway' || props.osm_key === 'boundary') continue;
      if (!isIndependentPlace(props.name)) continue;

      const osmId = props.osm_id ?? Math.abs(Math.round(pt[1] * 100000 + pt[0] * 100000));
      if (seenIds.has(osmId)) continue;
      seenIds.add(osmId);

      discovered.push(
        mapOsmItemToHiddenCorner({
          osm_id: osmId,
          lat: String(pt[1]),
          lon: String(pt[0]),
          name: props.name,
          display_name: [props.name, props.street, props.district, props.city]
            .filter(Boolean)
            .join(', '),
          type: props.osm_value ?? 'cafe',
          address: {
            road: props.street,
            neighbourhood: props.locality || props.district,
            suburb: props.district,
            city: props.city || props.state,
            postcode: props.postcode,
          },
          extratags: { [props.osm_key]: props.osm_value ?? 'yes' },
        })
      );
    }
  }

  return discovered;
}

export async function searchCityOrNeighbourhoodCorners(
  query: string
): Promise<{ center: Coordinates; label: string; places: HiddenCornerPlace[] }> {
  const geo = await geocodeLocationViaNominatim(query);
  if (!geo) {
    throw new Error(`No matching city or neighbourhood found for "${query}".`);
  }
  const places = await discoverNearbyPlacesFromOsm(geo.coordinates, 0.04);
  return {
    center: geo.coordinates,
    label: geo.label,
    places,
  };
}

export interface EmotionMatchResult {
  place: HiddenCornerPlace;
  score: number;
  matchedTraits: string[];
}

export function matchPlacesByEmotionQuery(
  places: HiddenCornerPlace[],
  emotionQuery: string,
  selectedCategory: DiscoveryCategory | 'All',
  cityOrTextFilter: string
): EmotionMatchResult[] {
  const normalizedCityFilter = cityOrTextFilter.trim().toLowerCase();
  const tokens = emotionQuery
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !['the', 'and', 'with', 'somewhere', 'place', 'little', 'cafe', 'café'].includes(word));

  const results: EmotionMatchResult[] = [];

  for (const place of places) {
    if (selectedCategory !== 'All' && !place.categories.includes(selectedCategory)) {
      continue;
    }

    if (normalizedCityFilter) {
      const placeText = [
        place.name,
        place.city,
        place.neighbourhood,
        place.address,
      ]
        .join(' ')
        .toLowerCase();
      if (!placeText.includes(normalizedCityFilter)) {
        continue;
      }
    }

    if (tokens.length === 0) {
      results.push({ place, score: 1, matchedTraits: [] });
      continue;
    }

    const haystack = [
      ...place.atmosphereTags,
      ...place.categories,
      place.personality,
      place.noiseLevel,
      ...place.facilities.filter((f) => f.available === true).map((f) => f.label),
    ]
      .join(' ')
      .toLowerCase();

    const matchedTraits = new Set<string>();
    let score = 0;

    for (const token of tokens) {
      if (haystack.includes(token)) {
        score += 2;
        matchedTraits.add(token);
      }
      for (const catMeta of DISCOVERY_CATEGORIES) {
        if (
          catMeta.keywords.some((kw) => kw.includes(token) || token.includes(kw)) &&
          place.categories.includes(catMeta.id)
        ) {
          score += 2;
          matchedTraits.add(catMeta.title);
        }
      }
    }

    if (score > 0) {
      results.push({
        place,
        score,
        matchedTraits: Array.from(matchedTraits).slice(0, 4),
      });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

export function mergeHiddenCornersWithExperiences(
  liveDiscovered: HiddenCornerPlace[],
  communitySubmissions: HiddenCornerPlace[],
  experiencesMap: Record<string, CafeCommunityExperience[]>
): HiddenCornerPlace[] {
  const byId = new Map<string, HiddenCornerPlace>();

  for (const p of VERIFIED_HIDDEN_CORNERS) {
    byId.set(p.id, p);
  }
  for (const p of liveDiscovered) {
    if (!byId.has(p.id)) {
      byId.set(p.id, p);
    }
  }
  for (const p of communitySubmissions) {
    byId.set(p.id, p);
  }

  return Array.from(byId.values()).map((place) => ({
    ...place,
    communityExperiences: [
      ...(experiencesMap[place.id] ?? []),
      ...place.communityExperiences,
    ],
  }));
}
