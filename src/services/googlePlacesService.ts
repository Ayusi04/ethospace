/// <reference types="google.maps" />
import { getCategoryFallbackPhotos } from '../data/categoryFallbackPhotos';
import {
  ATLAS_LANDMARK_WIKI_TITLES,
  PLACE_COMMONS_SEARCH_QUERIES,
} from '../data/landmarkWikiTitles';
import { Coordinates } from '../types/place';
import {
  GooglePlaceReview,
  PlaceFullDetails,
  PlaceLookupTarget,
  PlaceMediaSummary,
  PlacePhotoAsset,
  PlacePhotoAttribution,
} from '../types/placeMedia';
import {
  RadarPlaceCategory,
  RadarPlaceFacility,
  RawRadarPlace,
} from '../types/vibeRadar';
import { DatabasePlacePhoto } from '../types/supabase';
import {
  fetchPlacePhotos,
  isUuid,
  mapDatabasePhotosToAssets,
} from './supabaseService';

const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];
const MAX_CONCURRENT_PLACES_REQUESTS = 2;
const WIKI_REQUEST_SPACING_MS = 140;

const summaryMemoryCache: Record<string, PlaceMediaSummary> = {};
const fullDetailsMemoryCache: Record<string, PlaceFullDetails> = {};
const supabasePhotosByKey: Record<string, PlacePhotoAsset[]> = {};
const inFlightSummaryRequests: Record<string, Promise<PlaceMediaSummary>> = {};
const inFlightDetailRequests: Record<string, Promise<PlaceFullDetails>> = {};
const failedLookupLatch: Record<string, true> = {};
const supabaseSeedListeners = new Set<() => void>();

export function subscribeSupabasePhotosSeeded(listener: () => void): () => void {
  supabaseSeedListeners.add(listener);
  return () => {
    supabaseSeedListeners.delete(listener);
  };
}

let quotaExceededLatch = false;
let placesUnavailableLatch = false;
let placesLibraryPromise: Promise<google.maps.PlacesLibrary | null> | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener('gmp-quota-exceeded', () => {
    quotaExceededLatch = true;
    placesUnavailableLatch = true;
  });
  window.addEventListener('gmp-places-unavailable', () => {
    placesUnavailableLatch = true;
  });
}

let activeRequests = 0;
const requestQueue: Array<() => void> = [];

function enqueuePlacesTask<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      activeRequests += 1;
      task()
        .then(resolve, reject)
        .finally(() => {
          activeRequests -= 1;
          const next = requestQueue.shift();
          if (next) next();
        });
    };

    if (activeRequests < MAX_CONCURRENT_PLACES_REQUESTS) {
      run();
    } else {
      requestQueue.push(run);
    }
  });
}

// Dedicated serialized rate-limited queue for Wikipedia/Wikimedia Commons API calls
// to prevent HTTP 429 ("You are making too many requests to the API.") bursts.
let wikiQueueTail: Promise<unknown> = Promise.resolve();
let lastWikiRequestAt = 0;

function enqueueWikiTask<T>(task: () => Promise<T>): Promise<T> {
  const next = wikiQueueTail.then(async () => {
    const now = Date.now();
    const waitMs = Math.max(0, lastWikiRequestAt + WIKI_REQUEST_SPACING_MS - now);
    if (waitMs > 0) {
      await new Promise((r) => setTimeout(r, waitMs));
    }
    lastWikiRequestAt = Date.now();
    return task();
  });
  wikiQueueTail = next.catch(() => undefined);
  return next;
}

async function fetchJsonWithRetry(url: string): Promise<unknown | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(url);
      if (res.status === 429) {
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 950));
          continue;
        }
        return null;
      }
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 700));
          continue;
        }
        return null;
      }
      return (await res.json()) as unknown;
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      return null;
    }
  }
  return null;
}

function haversineKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function isQuotaError(err: unknown): boolean {
  if (!err) return false;
  const msg =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'string'
        ? err
        : JSON.stringify(err);
  const lower = msg.toLowerCase();
  return (
    lower.includes('resource_exhausted') ||
    lower.includes('over_query_limit') ||
    lower.includes('overquotamaperror') ||
    lower.includes('quotaexceedederror') ||
    lower.includes('429') ||
    lower.includes('quota')
  );
}

function handlePlacesApiError(err: unknown): void {
  if (isQuotaError(err)) {
    quotaExceededLatch = true;
    placesUnavailableLatch = true;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
    return;
  }
  const msg =
    err instanceof Error ? err.message.toLowerCase() : String(err ?? '').toLowerCase();
  if (
    msg.includes('referer') ||
    msg.includes('api_key') ||
    msg.includes('invalidkey') ||
    msg.includes('not activated') ||
    msg.includes('403')
  ) {
    placesUnavailableLatch = true;
  }
}

export function hasGoogleMapsApiKey(): boolean {
  return Boolean((import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim());
}

async function waitForGooglePlacesLibrary(
  timeoutMs = 3500
): Promise<google.maps.PlacesLibrary | null> {
  if (
    typeof window === 'undefined' ||
    !hasGoogleMapsApiKey() ||
    quotaExceededLatch ||
    placesUnavailableLatch
  ) {
    return null;
  }

  const gmapsNow = (window as unknown as { google?: typeof google }).google?.maps;
  if (gmapsNow && typeof gmapsNow.importLibrary === 'function') {
    try {
      return (await gmapsNow.importLibrary(
        'places'
      )) as google.maps.PlacesLibrary;
    } catch (err) {
      handlePlacesApiError(err);
      return null;
    }
  }

  if (placesLibraryPromise) {
    return placesLibraryPromise;
  }

  placesLibraryPromise = (async () => {
    const startedAt = Date.now();
    while (Date.now() - startedAt < timeoutMs) {
      if (quotaExceededLatch || placesUnavailableLatch) {
        return null;
      }
      const gmaps = (window as unknown as { google?: typeof google }).google?.maps;
      if (gmaps && typeof gmaps.importLibrary === 'function') {
        try {
          return (await gmaps.importLibrary(
            'places'
          )) as google.maps.PlacesLibrary;
        } catch (err) {
          handlePlacesApiError(err);
          return null;
        }
      }
      await new Promise((r) => window.setTimeout(r, 140));
    }
    placesUnavailableLatch = true;
    return null;
  })().finally(() => {
    placesLibraryPromise = null;
  });

  return placesLibraryPromise;
}

function extractPhotoAssets(
  place: google.maps.places.Place,
  maxPhotos: number,
  maxWidth: number
): PlacePhotoAsset[] {
  const photos = place.photos ?? [];
  if (photos.length === 0) return [];

  return photos.slice(0, maxPhotos).map((photo) => {
    const attributions: PlacePhotoAttribution[] = (
      photo.authorAttributions ?? []
    ).map((attr) => ({
      displayName: attr.displayName || 'Google Maps Contributor',
      uri: attr.uri ?? null,
    }));

    return {
      uri: photo.getURI({ maxWidth }),
      thumbUri: photo.getURI({ maxWidth: 400 }),
      source: 'google-places',
      attributions,
      googleMapsUri: photo.googleMapsURI ?? place.googleMapsURI ?? null,
      isFallback: false,
    };
  });
}

function normalizeNameTokens(name: string): string[] {
  const genericPlaceTerms = new Set([
    'the',
    'and',
    'cafe',
    'café',
    'restaurant',
    'park',
    'garden',
    'bakery',
    'coffee',
    'shop',
    'store',
    'house',
    'main',
    'campus',
    'station',
    'junction',
    'mall',
    'grounds',
    'lake',
  ]);

  const cleaned = name
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/['’]s\b/g, 's')
    .replace(/[^a-z0-9\s]/g, ' ');

  const tokens = cleaned
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !genericPlaceTerms.has(word));

  if (tokens.length > 0) return tokens;

  return cleaned.split(/\s+/).filter((word) => word.length >= 2);
}

function tokenMatches(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length >= 3 && b.length >= 3) {
    return a.startsWith(b) || b.startsWith(a);
  }
  return false;
}

function isReasonablePlaceMatch(
  target: PlaceLookupTarget,
  candidate: google.maps.places.Place
): boolean {
  const targetTokens = normalizeNameTokens(target.name);
  const candidateTokens = normalizeNameTokens(candidate.displayName ?? '');
  if (targetTokens.length === 0 || candidateTokens.length === 0) return false;

  const sharedCount = targetTokens.filter((t) =>
    candidateTokens.some((c) => tokenMatches(t, c))
  ).length;

  const minimumSharedTokens =
    targetTokens.length >= 4 ? Math.ceil(targetTokens.length / 2) : 1;
  if (sharedCount < minimumSharedTokens) return false;

  if (!target.coordinates) return true;

  const loc = candidate.location;
  if (!loc) return false;
  const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
  const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;

  const hint = `${target.categoryHint ?? ''} ${target.name}`.toLowerCase();
  const maxKm =
    hint.includes('park') ||
    hint.includes('college') ||
    hint.includes('university') ||
    hint.includes('campus') ||
    hint.includes('lake') ||
    hint.includes('public')
      ? 3.5
      : 1.5;

  return haversineKm(target.coordinates, { lat, lng }) <= maxKm;
}

function getBuildSummaryFromPlace(
  placeKey: string,
  place: google.maps.places.Place,
  maxPhotos = 4,
  maxWidth = 900
): PlaceMediaSummary {
  const photos = extractPhotoAssets(place, maxPhotos, maxWidth);
  return {
    placeKey,
    googlePlaceId: place.id,
    photos,
    rating: typeof place.rating === 'number' ? place.rating : null,
    userRatingCount:
      typeof place.userRatingCount === 'number' ? place.userRatingCount : null,
    formattedAddress: place.formattedAddress ?? null,
    googleMapsUri: place.googleMapsURI ?? null,
    weekdayDescriptions: place.regularOpeningHours?.weekdayDescriptions ?? [],
    resolvedFrom: photos.length > 0 ? 'google-places' : 'none',
  };
}

const NON_PHOTO_FILE_REGEX =
  /(logo|flag|icon|map|locator|diagram|coat_of_arms|seal|emblem|crest|signature|chart|commons-logo|wikidata|stub|ambox|pictogram|symbol|padlock|edit-clear|question_book|wiki_letter)/i;

function isLikelyPhotoFilename(filename: string): boolean {
  const lower = filename.toLowerCase();
  const hasPhotoExt =
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.webp');
  if (!hasPhotoExt) return false;
  return !NON_PHOTO_FILE_REGEX.test(lower);
}

function toWikimediaThumb330(primaryUri: string): string {
  if (primaryUri.includes('/960px-')) {
    return primaryUri.replace('/960px-', '/330px-');
  }
  return primaryUri;
}

interface WikimediaImageInfoPage {
  title?: string;
  missing?: string;
  imageinfo?: Array<{
    url?: string;
    thumburl?: string;
    width?: number;
    height?: number;
    extmetadata?: {
      Artist?: { value?: string };
      LicenseShortName?: { value?: string };
    };
  }>;
}

function mapWikimediaPageToPhotoAsset(
  cp: WikimediaImageInfoPage,
  articleUri: string | null
): PlacePhotoAsset | null {
  const info = cp.imageinfo?.[0];
  const primaryUri = info?.thumburl || info?.url;
  if (!primaryUri) return null;
  if (info?.width && info.width < 320) return null;
  if (info?.height && info.height < 200) return null;

  const artistRaw = info?.extmetadata?.Artist?.value;
  const artistName =
    artistRaw?.replace(/<[^>]+>/g, '').trim() || 'Wikimedia Commons';
  const licenseNote =
    info?.extmetadata?.LicenseShortName?.value || 'Wikimedia Commons';

  const filePageUri =
    articleUri ||
    (cp.title
      ? `https://commons.wikimedia.org/wiki/${encodeURIComponent(
          cp.title.replace(/ /g, '_')
        )}`
      : null);

  return {
    uri: primaryUri,
    thumbUri: toWikimediaThumb330(primaryUri),
    source: 'wikimedia',
    licenseNote,
    isFallback: false,
    attributions: [
      {
        displayName: `${artistName} (${licenseNote})`,
        uri: filePageUri,
      },
    ],
  };
}

async function fetchWikimediaCommonsSearchPhotos(
  query: string,
  maxPhotos = 3
): Promise<PlacePhotoAsset[]> {
  if (!query.trim()) return [];
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=${Math.max(maxPhotos + 4, 8)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=960&format=json&origin=*`;

  const json = (await enqueueWikiTask(() => fetchJsonWithRetry(url))) as {
    query?: { pages?: Record<string, WikimediaImageInfoPage> };
  } | null;

  const collected: PlacePhotoAsset[] = [];
  for (const cp of Object.values(json?.query?.pages ?? {})) {
    if (!cp.title || !isLikelyPhotoFilename(cp.title)) continue;
    const asset = mapWikimediaPageToPhotoAsset(cp, null);
    if (asset && !collected.some((p) => p.uri === asset.uri)) {
      collected.push(asset);
    }
    if (collected.length >= maxPhotos) break;
  }
  return collected;
}

/**
 * Verified Wikimedia/Wikipedia page image fallback (CORS-safe, zero GMP quota).
 * Resolves up to 3–4 real location photographs from explicit wikiPageId/wikiTitle,
 * curated Commons queries, or tightly coordinate- & name-matched Wikipedia entries.
 */
async function fetchVerifiedWikipediaPhotos(
  target: PlaceLookupTarget,
  maxPhotos = 3
): Promise<PlacePhotoAsset[]> {
  const effectiveWikiTitle =
    target.wikiTitle ?? ATLAS_LANDMARK_WIKI_TITLES[target.placeKey];
  const explicitCommonsQuery = PLACE_COMMONS_SEARCH_QUERIES[target.placeKey];

  let wikiQueryParam: string | null = target.wikiPageId
    ? `pageids=${target.wikiPageId}`
    : effectiveWikiTitle
      ? `titles=${encodeURIComponent(effectiveWikiTitle)}`
      : null;

  // Strict geosearch lookup ONLY when coordinates & meaningful name tokens match
  if (!wikiQueryParam && !explicitCommonsQuery && target.coordinates) {
    const nameTokens = normalizeNameTokens(target.name);
    if (nameTokens.length > 0) {
      const geoUrl = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${target.coordinates.lat.toFixed(
        5
      )}|${target.coordinates.lng.toFixed(
        5
      )}&gsradius=350&gslimit=5&format=json&origin=*`;
      const geoJson = (await enqueueWikiTask(() => fetchJsonWithRetry(geoUrl))) as {
        query?: {
          geosearch?: Array<{ pageid: number; title: string; dist: number }>;
        };
      } | null;
      const matched = (geoJson?.query?.geosearch ?? []).find((item) => {
        const lowerTitle = item.title.toLowerCase();
        return nameTokens.some((tok) => lowerTitle.includes(tok));
      });
      if (matched) {
        wikiQueryParam = `pageids=${matched.pageid}`;
      }
    }
  }

  const collected: PlacePhotoAsset[] = [];

  if (wikiQueryParam) {
    const url = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&${wikiQueryParam}&prop=pageimages|images|coordinates&pithumbsize=960&imlimit=20&pilicense=any&format=json&origin=*`;
    const json = (await enqueueWikiTask(() => fetchJsonWithRetry(url))) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            thumbnail?: { source?: string };
            pageimage?: string;
            images?: Array<{ title?: string }>;
            coordinates?: Array<{ lat: number; lon: number }>;
          }
        >;
      };
    } | null;

    const page = Object.values(json?.query?.pages ?? {})[0];
    if (page) {
      let withinCoordinates = true;
      if (target.coordinates && page.coordinates?.[0]) {
        const dist = haversineKm(target.coordinates, {
          lat: page.coordinates[0].lat,
          lng: page.coordinates[0].lon,
        });
        if (dist > 6) {
          withinCoordinates = false;
        }
      }

      if (withinCoordinates) {
        const articleUri = page.title
          ? `https://en.wikipedia.org/wiki/${encodeURIComponent(
              page.title.replace(/ /g, '_')
            )}`
          : null;

        const candidateFiles: string[] = [];
        if (page.pageimage && isLikelyPhotoFilename(page.pageimage)) {
          candidateFiles.push(`File:${page.pageimage.replace(/_/g, ' ')}`);
        }
        for (const img of page.images ?? []) {
          const fileTitle = img.title;
          if (!fileTitle || !isLikelyPhotoFilename(fileTitle)) continue;
          const normalized = fileTitle.replace(/_/g, ' ');
          if (!candidateFiles.includes(normalized)) {
            candidateFiles.push(normalized);
          }
          if (candidateFiles.length >= maxPhotos + 5) break;
        }

        if (candidateFiles.length > 0) {
          const titlesParam = candidateFiles
            .slice(0, 7)
            .map((t) => encodeURIComponent(t))
            .join('|');
          const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${titlesParam}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=960&format=json&origin=*`;
          const infoJson = (await enqueueWikiTask(() =>
            fetchJsonWithRetry(infoUrl)
          )) as {
            query?: {
              normalized?: Array<{ from: string; to: string }>;
              pages?: Record<string, WikimediaImageInfoPage>;
            };
          } | null;

          // Index returned Commons pages by normalized title so we preserve candidateFiles order (pageimage first)
          const pageByTitle: Record<string, WikimediaImageInfoPage> = {};
          const missingFiles: string[] = [];
          for (const cp of Object.values(infoJson?.query?.pages ?? {})) {
            if (!cp.title) continue;
            if (cp.missing !== undefined || !cp.imageinfo?.length) {
              missingFiles.push(cp.title);
            } else {
              pageByTitle[cp.title.replace(/_/g, ' ').toLowerCase()] = cp;
            }
          }

          for (const candTitle of candidateFiles) {
            const cp = pageByTitle[candTitle.toLowerCase()];
            if (!cp) continue;
            const asset = mapWikimediaPageToPhotoAsset(cp, articleUri);
            if (asset && !collected.some((p) => p.uri === asset.uri)) {
              collected.push(asset);
            }
            if (collected.length >= maxPhotos) break;
          }

          // Some Wikipedia article photos are hosted locally on en.wikipedia.org instead of Commons
          if (collected.length < maxPhotos && missingFiles.length > 0) {
            const wikiInfoUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${missingFiles
              .slice(0, 4)
              .map((t) => encodeURIComponent(t))
              .join('|')}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=960&format=json&origin=*`;
            const wikiInfoJson = (await enqueueWikiTask(() =>
              fetchJsonWithRetry(wikiInfoUrl)
            )) as {
              query?: { pages?: Record<string, WikimediaImageInfoPage> };
            } | null;

            for (const cp of Object.values(wikiInfoJson?.query?.pages ?? {})) {
              const asset = mapWikimediaPageToPhotoAsset(cp, articleUri);
              if (asset && !collected.some((p) => p.uri === asset.uri)) {
                collected.push(asset);
              }
              if (collected.length >= maxPhotos) break;
            }
          }
        }

        if (collected.length === 0 && page.thumbnail?.source) {
          collected.push({
            uri: page.thumbnail.source,
            thumbUri: toWikimediaThumb330(page.thumbnail.source),
            source: 'wikimedia',
            licenseNote: 'Wikimedia Commons',
            isFallback: false,
            attributions: [
              {
                displayName: 'Wikimedia Commons',
                uri: articleUri,
              },
            ],
          });
        }
      }
    }
  }

  // Supplement with curated Commons query when an article carries fewer than maxPhotos
  if (collected.length < maxPhotos && explicitCommonsQuery) {
    const commonsExtras = await fetchWikimediaCommonsSearchPhotos(
      explicitCommonsQuery,
      maxPhotos
    );
    for (const extra of commonsExtras) {
      if (collected.length >= maxPhotos) break;
      if (!collected.some((p) => p.uri === extra.uri)) {
        collected.push(extra);
      }
    }
  }

  return collected.slice(0, maxPhotos);
}

/**
 * Returns verified category-atmosphere fallback photographs if all live
 * venue-specific sources return empty or break at runtime.
 */
export function getResolvedCategoryFallbacks(
  target: Pick<PlaceLookupTarget, 'placeKey' | 'categoryHint' | 'name'>
): PlacePhotoAsset[] {
  return getCategoryFallbackPhotos(
    target.placeKey,
    target.categoryHint,
    target.name
  );
}

export function seedSupabasePhotosInSession(
  photos: DatabasePlacePhoto[],
  aliasPlaceKeysBySupabaseId: Record<string, string[]> = {}
): void {
  const grouped = new Map<string, DatabasePlacePhoto[]>();
  for (const photo of photos) {
    const existing = grouped.get(photo.place_id) ?? [];
    existing.push(photo);
    grouped.set(photo.place_id, existing);
  }

  for (const [placeId, rows] of grouped.entries()) {
    const assets = mapDatabasePhotosToAssets(rows);
    if (assets.length === 0) continue;

    supabasePhotosByKey[placeId] = assets;
    summaryMemoryCache[placeId] = {
      placeKey: placeId,
      supabasePlaceId: placeId,
      photos: assets,
      resolvedFrom: 'supabase',
    };
    if (
      fullDetailsMemoryCache[placeId] &&
      fullDetailsMemoryCache[placeId].resolvedFrom !== 'supabase'
    ) {
      delete fullDetailsMemoryCache[placeId];
    }

    for (const aliasKey of aliasPlaceKeysBySupabaseId[placeId] ?? []) {
      supabasePhotosByKey[aliasKey] = assets;
      summaryMemoryCache[aliasKey] = {
        placeKey: aliasKey,
        supabasePlaceId: placeId,
        photos: assets,
        resolvedFrom: 'supabase',
      };
      if (
        fullDetailsMemoryCache[aliasKey] &&
        fullDetailsMemoryCache[aliasKey].resolvedFrom !== 'supabase'
      ) {
        delete fullDetailsMemoryCache[aliasKey];
      }
    }
  }

  for (const listener of supabaseSeedListeners) {
    listener();
  }
}

export function seedPlaceMediaSummaryInSession(
  summary: PlaceMediaSummary
): void {
  if (!summaryMemoryCache[summary.placeKey] && summary.photos.length > 0) {
    summaryMemoryCache[summary.placeKey] = summary;
  }
}

export function getCachedPlaceMediaSummary(
  placeKey: string
): PlaceMediaSummary | null {
  return summaryMemoryCache[placeKey] ?? null;
}

export async function resolvePlaceMediaSummary(
  target: PlaceLookupTarget
): Promise<PlaceMediaSummary> {
  const existing = summaryMemoryCache[target.placeKey];
  if (existing && existing.photos.length > 0) return existing;

  const uploaded: PlacePhotoAsset[] = (target.uploadedPhotos ?? [])
    .filter((src) => src.startsWith('data:') || src.startsWith('blob:'))
    .map((uri) => ({
      uri,
      thumbUri: uri,
      source: 'user-upload' as const,
      isFallback: false,
      attributions: [{ displayName: 'Community Upload', uri: null }],
    }));

  if (uploaded.length > 0) {
    const res: PlaceMediaSummary = {
      placeKey: target.placeKey,
      googlePlaceId: target.googlePlaceId,
      supabasePlaceId: target.supabasePlaceId,
      photos: uploaded,
      resolvedFrom: 'user-upload',
    };
    summaryMemoryCache[target.placeKey] = res;
    return res;
  }

  const supabaseLookupId =
    target.supabasePlaceId ?? (isUuid(target.placeKey) ? target.placeKey : undefined);
  const preseededSupabase =
    supabasePhotosByKey[target.placeKey] ??
    (supabaseLookupId ? supabasePhotosByKey[supabaseLookupId] : undefined);

  if (preseededSupabase && preseededSupabase.length > 0) {
    const res: PlaceMediaSummary = {
      placeKey: target.placeKey,
      googlePlaceId: target.googlePlaceId,
      supabasePlaceId: supabaseLookupId,
      photos: preseededSupabase,
      resolvedFrom: 'supabase',
    };
    summaryMemoryCache[target.placeKey] = res;
    return res;
  }

  const inflight = inFlightSummaryRequests[target.placeKey];
  if (inflight) return inflight;

  const promise = enqueuePlacesTask(async (): Promise<PlaceMediaSummary> => {
    if (supabaseLookupId) {
      const dbPhotos = await fetchPlacePhotos(supabaseLookupId);
      const dbAssets = mapDatabasePhotosToAssets(dbPhotos);
      if (dbAssets.length > 0) {
        supabasePhotosByKey[supabaseLookupId] = dbAssets;
        supabasePhotosByKey[target.placeKey] = dbAssets;
        const res: PlaceMediaSummary = {
          placeKey: target.placeKey,
          googlePlaceId: target.googlePlaceId,
          supabasePlaceId: supabaseLookupId,
          photos: dbAssets,
          resolvedFrom: 'supabase',
        };
        summaryMemoryCache[target.placeKey] = res;
        return res;
      }
    }

    let googleSummary: PlaceMediaSummary | null = null;

    if (!failedLookupLatch[target.placeKey] && !quotaExceededLatch && !placesUnavailableLatch) {
      const placesLib = await waitForGooglePlacesLibrary();

      if (placesLib && !quotaExceededLatch && !placesUnavailableLatch) {
        const { Place } = placesLib;
        try {
          if (target.googlePlaceId) {
            const place = new Place({
              id: target.googlePlaceId,
              requestedLanguage: 'en',
              requestedRegion: 'in',
            });
            await place.fetchFields({
              fields: [
                'id',
                'displayName',
                'formattedAddress',
                'location',
                'photos',
                'rating',
                'userRatingCount',
                'regularOpeningHours',
                'googleMapsURI',
              ],
              internalUsageAttributionIds: ATTRIBUTION_IDS,
            });
            googleSummary = getBuildSummaryFromPlace(target.placeKey, place, 4, 900);
          } else {
            const queryParts = [target.name, target.city || target.address]
              .filter(Boolean)
              .join(', ');

            const request: google.maps.places.SearchByTextRequest = {
              textQuery: queryParts,
              fields: [
                'id',
                'displayName',
                'formattedAddress',
                'location',
                'photos',
                'rating',
                'userRatingCount',
                'regularOpeningHours',
                'googleMapsURI',
              ],
              maxResultCount: 3,
              language: 'en',
              region: 'in',
              internalUsageAttributionIds: ATTRIBUTION_IDS,
              ...(target.coordinates
                ? {
                    locationBias: {
                      center: target.coordinates,
                      radius: 3500,
                    },
                  }
                : {}),
            };

            const { places } = await Place.searchByText(request);
            const matched =
              places.find(
                (p) =>
                  isReasonablePlaceMatch(target, p) &&
                  p.photos &&
                  p.photos.length > 0
              ) ?? places.find((p) => isReasonablePlaceMatch(target, p));

            if (matched) {
              googleSummary = getBuildSummaryFromPlace(
                target.placeKey,
                matched,
                4,
                900
              );
            }
          }
        } catch (err) {
          handlePlacesApiError(err);
          failedLookupLatch[target.placeKey] = true;
        }
      }
    }

    const getLateSeededSupabaseSummary = (): PlaceMediaSummary | null => {
      const lateAssets =
        supabasePhotosByKey[target.placeKey] ??
        (supabaseLookupId ? supabasePhotosByKey[supabaseLookupId] : undefined);
      if (!lateAssets || lateAssets.length === 0) return null;
      const seededSummary: PlaceMediaSummary = {
        ...(googleSummary ?? {
          placeKey: target.placeKey,
          googlePlaceId: target.googlePlaceId,
        }),
        supabasePlaceId: supabaseLookupId ?? summaryMemoryCache[target.placeKey]?.supabasePlaceId,
        photos: lateAssets,
        resolvedFrom: 'supabase',
      };
      summaryMemoryCache[target.placeKey] = seededSummary;
      return seededSummary;
    };

    if (googleSummary && googleSummary.photos.length >= 2) {
      const lateSeeded = getLateSeededSupabaseSummary();
      if (lateSeeded) return lateSeeded;
      summaryMemoryCache[target.placeKey] = googleSummary;
      return googleSummary;
    }

    const wikiPhotos = await fetchVerifiedWikipediaPhotos(target, 3);
    const lateSeededAfterWiki = getLateSeededSupabaseSummary();
    if (lateSeededAfterWiki) return lateSeededAfterWiki;

    const mergedRealPhotos = [...(googleSummary?.photos ?? [])];
    for (const wp of wikiPhotos) {
      if (mergedRealPhotos.length >= 3) break;
      if (!mergedRealPhotos.some((m) => m.uri === wp.uri)) {
        mergedRealPhotos.push(wp);
      }
    }

    if (mergedRealPhotos.length > 0) {
      const resolved: PlaceMediaSummary = {
        ...(googleSummary ?? {
          placeKey: target.placeKey,
          googlePlaceId: target.googlePlaceId,
        }),
        photos: mergedRealPhotos,
        resolvedFrom:
          (googleSummary?.photos.length ?? 0) > 0 ? 'google-places' : 'wikimedia',
      };
      summaryMemoryCache[target.placeKey] = resolved;
      return resolved;
    }

    // Last-resort category-based verified Wikimedia Commons photographs
    const categoryFallbacks = getResolvedCategoryFallbacks(target);
    const fallbackResult: PlaceMediaSummary = {
      ...(googleSummary ?? {
        placeKey: target.placeKey,
        googlePlaceId: target.googlePlaceId,
      }),
      photos: categoryFallbacks,
      resolvedFrom: categoryFallbacks.length > 0 ? 'category-fallback' : 'none',
    };
    summaryMemoryCache[target.placeKey] = fallbackResult;
    return fallbackResult;
  }).finally(() => {
    delete inFlightSummaryRequests[target.placeKey];
  });

  inFlightSummaryRequests[target.placeKey] = promise;
  return promise;
}

export async function fetchPlaceFullDetails(
  target: PlaceLookupTarget
): Promise<PlaceFullDetails> {
  const hasSupabaseId = Boolean(
    target.supabasePlaceId || isUuid(target.placeKey)
  );
  const cached = fullDetailsMemoryCache[target.placeKey];
  if (cached && (cached.resolvedFrom === 'supabase' || !hasSupabaseId)) {
    return cached;
  }

  const inflight = inFlightDetailRequests[target.placeKey];
  if (inflight) return inflight;

  const promise = (async (): Promise<PlaceFullDetails> => {
    const existingSummary = summaryMemoryCache[target.placeKey];
    const summary =
      existingSummary &&
      (existingSummary.resolvedFrom === 'supabase' || !hasSupabaseId)
        ? existingSummary
        : await resolvePlaceMediaSummary(target);

    return enqueuePlacesTask(async (): Promise<PlaceFullDetails> => {
      const placeId = target.googlePlaceId ?? summary.googlePlaceId;
      const placesLib = await waitForGooglePlacesLibrary();

      if (
        placesLib &&
        placeId &&
        !quotaExceededLatch &&
        !placesUnavailableLatch &&
        !failedLookupLatch[target.placeKey]
      ) {
        const { Place } = placesLib;
        try {
          const place = new Place({
            id: placeId,
            requestedLanguage: 'en',
            requestedRegion: 'in',
          });
          await place.fetchFields({
            fields: [
              'id',
              'displayName',
              'formattedAddress',
              'location',
              'photos',
              'rating',
              'userRatingCount',
              'reviews',
              'regularOpeningHours',
              'editorialSummary',
              'googleMapsURI',
              'websiteURI',
            ],
            internalUsageAttributionIds: ATTRIBUTION_IDS,
          });

          const googlePhotos = extractPhotoAssets(place, 8, 1280);
          const supabasePhotos =
            summary.resolvedFrom === 'supabase' ? summary.photos : [];
          const finalPhotos = [...supabasePhotos];
          for (const gp of googlePhotos) {
            if (finalPhotos.length >= 8) break;
            if (!finalPhotos.some((p) => p.uri === gp.uri)) {
              finalPhotos.push(gp);
            }
          }

          const reviews: GooglePlaceReview[] = (place.reviews ?? [])
            .filter((rev) => Boolean(rev.text || rev.rating))
            .slice(0, 6)
            .map((rev) => ({
              authorName:
                rev.authorAttribution?.displayName || 'Google Maps Reviewer',
              authorUri: rev.authorAttribution?.uri ?? null,
              authorPhotoUri: rev.authorAttribution?.photoURI ?? null,
              rating: typeof rev.rating === 'number' ? rev.rating : null,
              relativeTime: rev.relativePublishTimeDescription ?? null,
              text: rev.text ?? '',
            }));

          let resolvedFrom: PlaceFullDetails['resolvedFrom'] =
            supabasePhotos.length > 0
              ? 'supabase'
              : googlePhotos.length > 0
                ? 'google-places'
                : 'none';

          if (finalPhotos.length < 2) {
            const wikiExtras = await fetchVerifiedWikipediaPhotos(target, 4);
            for (const wp of wikiExtras) {
              if (finalPhotos.length >= 6) break;
              if (!finalPhotos.some((p) => p.uri === wp.uri)) {
                finalPhotos.push(wp);
              }
            }
            if (
              finalPhotos.length > 0 &&
              supabasePhotos.length === 0 &&
              googlePhotos.length === 0
            ) {
              resolvedFrom = 'wikimedia';
            }
          }

          if (finalPhotos.length === 0) {
            const categoryFallbacks = getResolvedCategoryFallbacks(target);
            finalPhotos.push(...categoryFallbacks);
            if (finalPhotos.length > 0) {
              resolvedFrom = 'category-fallback';
            }
          }

          const full: PlaceFullDetails = {
            placeKey: target.placeKey,
            googlePlaceId: place.id ?? placeId,
            photos: finalPhotos,
            rating:
              typeof place.rating === 'number'
                ? place.rating
                : summary.rating ?? null,
            userRatingCount:
              typeof place.userRatingCount === 'number'
                ? place.userRatingCount
                : summary.userRatingCount ?? null,
            formattedAddress:
              place.formattedAddress ?? summary.formattedAddress ?? null,
            googleMapsUri:
              place.googleMapsURI ?? summary.googleMapsUri ?? null,
            websiteUri: place.websiteURI ?? null,
            editorialSummary: place.editorialSummary ?? null,
            weekdayDescriptions:
              place.regularOpeningHours?.weekdayDescriptions ??
              summary.weekdayDescriptions ??
              [],
            reviews,
            resolvedFrom,
          };

          fullDetailsMemoryCache[target.placeKey] = full;
          if (full.photos.length > 0) {
            summaryMemoryCache[target.placeKey] = full;
          }
          return full;
        } catch (err) {
          handlePlacesApiError(err);
          failedLookupLatch[target.placeKey] = true;
        }
      }

      const fallbackPhotos =
        summary.photos.length > 0
          ? summary.photos
          : getResolvedCategoryFallbacks(target);

      const fallback: PlaceFullDetails = {
        ...summary,
        photos: fallbackPhotos,
        resolvedFrom:
          summary.photos.length > 0
            ? summary.resolvedFrom
            : fallbackPhotos.length > 0
              ? 'category-fallback'
              : 'none',
        editorialSummary: null,
        websiteUri: null,
        reviews: [],
      };
      fullDetailsMemoryCache[target.placeKey] = fallback;
      return fallback;
    });
  })().finally(() => {
    delete inFlightDetailRequests[target.placeKey];
  });

  inFlightDetailRequests[target.placeKey] = promise;
  return promise;
}

function mapGoogleTypesToRadarCategory(
  primaryType: string | null | undefined,
  types: string[] | undefined,
  name: string
): RadarPlaceCategory {
  const all = [primaryType ?? '', ...(types ?? []), name]
    .join(' ')
    .toLowerCase();

  if (all.includes('bakery')) return 'Bakery';
  if (all.includes('book_store') || all.includes('bookstore')) return 'Bookstore';
  if (all.includes('library')) return 'Library';
  if (all.includes('art_gallery') || all.includes('gallery')) return 'Art Gallery';
  if (all.includes('park') || all.includes('garden') || all.includes('botanical')) {
    return 'Garden';
  }
  if (
    all.includes('museum') ||
    all.includes('tourist_attraction') ||
    all.includes('landmark') ||
    all.includes('monument')
  ) {
    return 'Attraction';
  }
  if (all.includes('cafe') || all.includes('coffee') || all.includes('tea')) {
    return 'Café';
  }
  if (all.includes('restaurant') || all.includes('bistro')) {
    return 'Restaurant';
  }
  if (all.includes('cultural') || all.includes('art_studio')) {
    return 'Creative Space';
  }
  return 'Local Hangout';
}

function buildAtmosphereTagsFromGooglePlace(
  category: RadarPlaceCategory,
  place: google.maps.places.Place
): string[] {
  const tags = [category.toLowerCase()];
  if (place.hasOutdoorSeating) tags.push('outdoor seating');
  if (category === 'Garden') tags.push('greenery', 'peaceful');
  if (category === 'Bookstore' || category === 'Library') {
    tags.push('quiet', 'books', 'read');
  }
  if (category === 'Art Gallery' || category === 'Creative Space') {
    tags.push('artistic', 'creative');
  }
  if (category === 'Café' || category === 'Bakery') {
    tags.push('cozy', 'coffee');
  }
  if (place.isGoodForGroups) tags.push('social');
  return Array.from(new Set(tags));
}

export async function searchNearbyGooglePlacesForRadar(
  anchor: Coordinates,
  radiusKm: number
): Promise<RawRadarPlace[]> {
  const placesLib = await waitForGooglePlacesLibrary(3500);
  if (!placesLib || quotaExceededLatch || placesUnavailableLatch) return [];

  const { Place, SearchNearbyRankPreference } = placesLib;
  const radiusMeters = Math.min(50000, Math.max(800, Math.round(radiusKm * 1000)));

  try {
    const { places } = await Place.searchNearby({
      locationRestriction: {
        center: anchor,
        radius: radiusMeters,
      },
      includedPrimaryTypes: [
        'cafe',
        'bakery',
        'book_store',
        'library',
        'park',
        'art_gallery',
        'tourist_attraction',
        'museum',
        'restaurant',
      ],
      fields: [
        'id',
        'displayName',
        'formattedAddress',
        'location',
        'primaryType',
        'types',
        'photos',
        'rating',
        'userRatingCount',
        'regularOpeningHours',
        'googleMapsURI',
        'websiteURI',
        'hasOutdoorSeating',
        'accessibilityOptions',
      ],
      maxResultCount: 20,
      rankPreference: SearchNearbyRankPreference.DISTANCE,
      language: 'en',
      region: 'in',
      internalUsageAttributionIds: ATTRIBUTION_IDS,
    });

    const results: RawRadarPlace[] = [];

    for (const p of places) {
      if (!p.id || !p.displayName || !p.location) continue;
      const lat =
        typeof p.location.lat === 'function'
          ? p.location.lat()
          : Number(p.location.lat);
      const lng =
        typeof p.location.lng === 'function'
          ? p.location.lng()
          : Number(p.location.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const category = mapGoogleTypesToRadarCategory(
        p.primaryType,
        p.types,
        p.displayName
      );
      const photos = extractPhotoAssets(p, 5, 900);
      const summary: PlaceMediaSummary = {
        placeKey: `google-${p.id}`,
        googlePlaceId: p.id,
        photos,
        rating: typeof p.rating === 'number' ? p.rating : null,
        userRatingCount:
          typeof p.userRatingCount === 'number' ? p.userRatingCount : null,
        formattedAddress: p.formattedAddress ?? null,
        googleMapsUri: p.googleMapsURI ?? null,
        weekdayDescriptions: p.regularOpeningHours?.weekdayDescriptions ?? [],
        resolvedFrom: photos.length > 0 ? 'google-places' : 'none',
      };
      if (photos.length > 0) {
        summaryMemoryCache[`google-${p.id}`] = summary;
      }

      const facilities: RadarPlaceFacility[] = [];
      if (p.hasOutdoorSeating === true) {
        facilities.push({ label: 'Outdoor Seating', available: true });
      }
      if (p.accessibilityOptions?.hasWheelchairAccessibleEntrance === true) {
        facilities.push({ label: 'Wheelchair Access', available: true });
      }
      if (category === 'Garden') {
        facilities.push({ label: 'Outdoor Open-Air', available: true });
      }

      const addressParts = (p.formattedAddress ?? '').split(',');
      const neighbourhood = addressParts[1]?.trim() || addressParts[0]?.trim() || 'Nearby';
      const city = addressParts[addressParts.length - 3]?.trim() || 'Nearby';
      const weekdayLines = p.regularOpeningHours?.weekdayDescriptions ?? [];

      results.push({
        id: `google-${p.id}`,
        googlePlaceId: p.id,
        name: p.displayName,
        category,
        address: p.formattedAddress ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        neighbourhood,
        city,
        coordinates: { lat, lng },
        openingStatus: {
          state: 'unknown',
          label: weekdayLines[0] ? `Hours: ${weekdayLines[0]}` : 'See Google Places hours',
          rawHours: weekdayLines.join(' · ') || null,
        },
        priceCategory:
          category === 'Garden' || category === 'Library'
            ? 'Free Entry'
            : 'Price not listed',
        atmosphereTags: buildAtmosphereTagsFromGooglePlace(category, p),
        hasRichOsmTags: true,
        tagTransparencyNote: 'Live Google Places API (New) venue record',
        facilities,
        website: p.websiteURI ?? null,
        googleMapsUri: p.googleMapsURI ?? null,
        rating: typeof p.rating === 'number' ? p.rating : null,
        userRatingCount:
          typeof p.userRatingCount === 'number' ? p.userRatingCount : null,
        weekdayDescriptions: weekdayLines,
        listingSource: 'google-places',
      });
    }

    return results;
  } catch (err) {
    handlePlacesApiError(err);
    return [];
  }
}
