import { VERIFIED_HIDDEN_CORNERS } from '../data/hiddenCornersData';
import {
  RADAR_CATEGORY_META,
  VIBE_LABEL_MAP,
} from '../data/vibeRadarConfig';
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
    lower.includes('gallery') ||
    lower.includes('museum')
  ) {
    return 'Art Gallery';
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
  if (type === 'cafe' || type === 'tea' || lower.includes('cafe') || lower.includes('coffee') || lower.includes('tea')) {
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
    image: RADAR_CATEGORY_META[mappedCategory].photo,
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
      image: item.photos[0] ?? RADAR_CATEGORY_META[category].photo,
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
      image: RADAR_CATEGORY_META[category].photo,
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

export async function reverseGeocodeNominatim(coords: Coordinates): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.lat}&lon=${coords.lng}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return 'Current Location';
    const data = (await res.json()) as {
      address?: {
        suburb?: string;
        neighbourhood?: string;
        road?: string;
        city?: string;
        town?: string;
        village?: string;
      };
      display_name?: string;
    };
    const area =
      data.address?.suburb ||
      data.address?.neighbourhood ||
      data.address?.road;
    const city =
      data.address?.city || data.address?.town || data.address?.village;
    if (area && city) return `${area}, ${city}`;
    if (city || area) return city || area || 'Current Location';
    return data.display_name?.split(',').slice(0, 2).join(',') || 'Current Location';
  } catch {
    return 'Current Location';
  }
}

export async function geocodeRadarLocation(
  query: string
): Promise<RadarAnchor | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&q=${encodeURIComponent(
    query.trim()
  )}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error('Could not reach OpenStreetMap location search.');
  }
  const results = (await res.json()) as NominatimRawItem[];
  const first = results[0];
  if (!first) return null;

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
  };
}

async function queryNominatimBounded(
  queryTerm: string,
  viewbox: string,
  limit: number
): Promise<NominatimRawItem[]> {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    queryTerm
  )}&format=jsonv2&addressdetails=1&extratags=1&viewbox=${viewbox}&bounded=1&limit=${limit}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`OpenStreetMap query failed (${res.status})`);
  }
  return (await res.json()) as NominatimRawItem[];
}

export async function fetchNearbyPlacesForRadar(
  anchor: Coordinates,
  radiusKm: number
): Promise<{
  places: RawRadarPlace[];
  partialWarning: string | null;
}> {
  const fetchRadiusKm = Math.max(radiusKm, 5);
  const cacheKey = `${anchor.lat.toFixed(2)},${anchor.lng.toFixed(2)}:${Math.ceil(fetchRadiusKm)}`;

  const localPlaces = getLocalVerifiedPlaces();

  const cached = sessionDiscoveryCache.get(cacheKey);
  if (cached) {
    const merged = mergeRawPlaces(cached, localPlaces);
    return { places: merged, partialWarning: null };
  }

  const latDelta = (fetchRadiusKm * 1.12) / 111.32;
  const cosLat = Math.max(0.2, Math.cos((anchor.lat * Math.PI) / 180));
  const lngDelta = (fetchRadiusKm * 1.12) / (111.32 * cosLat);

  const viewbox = [
    (anchor.lng - lngDelta).toFixed(5),
    (anchor.lat - latDelta).toFixed(5),
    (anchor.lng + lngDelta).toFixed(5),
    (anchor.lat + latDelta).toFixed(5),
  ].join(',');

  const batchQueries = [
    ['cafe', 'bakery'],
    ['bookstore', 'library'],
    ['garden', 'art gallery'],
    ['arts centre', 'tea'],
  ];

  const allItems: NominatimRawItem[] = [];
  let failedBatches = 0;

  for (let i = 0; i < batchQueries.length; i++) {
    const pair = batchQueries[i];
    const settled = await Promise.allSettled(
      pair.map((term) => queryNominatimBounded(term, viewbox, 12))
    );
    for (const res of settled) {
      if (res.status === 'fulfilled') {
        allItems.push(...res.value);
      } else {
        failedBatches += 1;
      }
    }
    if (i < batchQueries.length - 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 160));
    }
  }

  const mappedById = new Map<string, RawRadarPlace>();
  for (const item of allItems) {
    const mapped = mapNominatimToRawRadarPlace(item);
    if (mapped && !mappedById.has(mapped.id)) {
      mappedById.set(mapped.id, mapped);
    }
  }

  const liveList = Array.from(mappedById.values());
  if (liveList.length > 0) {
    sessionDiscoveryCache.set(cacheKey, liveList);
  }

  const merged = mergeRawPlaces(liveList, localPlaces);

  let partialWarning: string | null = null;
  if (failedBatches >= 6 && liveList.length === 0) {
    partialWarning =
      'OpenStreetMap live search was rate-limited. Showing any verified places within your selected radius.';
  } else if (failedBatches > 0) {
    partialWarning =
      'Some live OpenStreetMap category queries did not respond; displaying available verified spots.';
  }

  return { places: merged, partialWarning };
}

function mergeRawPlaces(
  livePlaces: RawRadarPlace[],
  localPlaces: RawRadarPlace[]
): RawRadarPlace[] {
  const map = new Map<string, RawRadarPlace>();
  for (const p of localPlaces) {
    map.set(p.id, p);
  }
  for (const p of livePlaces) {
    const osmKeyMatch = p.osmId
      ? Array.from(map.values()).find((existing) => existing.osmId === p.osmId)
      : undefined;
    if (!osmKeyMatch && !map.has(p.id)) {
      map.set(p.id, p);
    }
  }
  return Array.from(map.values());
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
    if (b.matchedVibes.length !== a.matchedVibes.length) {
      return b.matchedVibes.length - a.matchedVibes.length;
    }
    if (Math.abs(b.matchStrength - a.matchStrength) > 0.35) {
      return b.matchStrength - a.matchStrength;
    }
    return a.distanceKm - b.distanceKm;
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
      name: place.name,
      category: place.category,
      address: place.address,
      city: place.city,
      coordinates: place.coordinates,
      image: place.image,
      priceCategory: place.priceCategory,
      atmosphereTags: place.atmosphereTags,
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
