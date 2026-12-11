/// <reference types="google.maps" />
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

const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];
const MAX_CONCURRENT_PLACES_REQUESTS = 2;

const summaryMemoryCache: Record<string, PlaceMediaSummary> = {};
const fullDetailsMemoryCache: Record<string, PlaceFullDetails> = {};
const inFlightSummaryRequests: Record<string, Promise<PlaceMediaSummary>> = {};
const inFlightDetailRequests: Record<string, Promise<PlaceFullDetails>> = {};
const failedLookupLatch: Record<string, true> = {};

let quotaExceededLatch = false;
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
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }
}

export function hasGoogleMapsApiKey(): boolean {
  return Boolean((import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim());
}

async function waitForGooglePlacesLibrary(
  timeoutMs = 7000
): Promise<google.maps.PlacesLibrary | null> {
  if (typeof window === 'undefined' || !hasGoogleMapsApiKey() || quotaExceededLatch) {
    return null;
  }

  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const gmaps = (window as unknown as { google?: typeof google }).google?.maps;
    if (gmaps && typeof gmaps.importLibrary === 'function') {
      try {
        const lib = (await gmaps.importLibrary(
          'places'
        )) as google.maps.PlacesLibrary;
        return lib;
      } catch (err) {
        handlePlacesApiError(err);
        return null;
      }
    }
    await new Promise((r) => window.setTimeout(r, 150));
  }
  return null;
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
      thumbUri: photo.getURI({ maxWidth: 360 }),
      source: 'google-places',
      attributions,
      googleMapsUri: photo.googleMapsURI ?? place.googleMapsURI ?? null,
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
  ]);

  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !genericPlaceTerms.has(word));
}

function isReasonablePlaceMatch(
  target: PlaceLookupTarget,
  candidate: google.maps.places.Place
): boolean {
  const targetTokens = normalizeNameTokens(target.name);
  const candidateTokens = new Set(
    normalizeNameTokens(candidate.displayName ?? '')
  );
  const sharedTokens = targetTokens.filter((token) => candidateTokens.has(token));
  const minimumSharedTokens = targetTokens.length > 2 ? 2 : 1;
  if (sharedTokens.length < minimumSharedTokens) return false;

  if (!target.coordinates) return true;

  const loc = candidate.location;
  if (!loc) return false;
  const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
  const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;

  return haversineKm(target.coordinates, { lat, lng }) <= 1;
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
  /(logo|flag|icon|map|locator|diagram|coat_of_arms|seal|emblem|crest|signature|chart|commons-logo|wikidata|stub|ambox|pictogram|symbol|padlock|edit-clear)/i;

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

/**
 * Verified Wikimedia/Wikipedia page image fallback (CORS-safe, zero GMP quota).
 * Resolves up to 3 real photographs when an explicit wikiPageId/wikiTitle
 * or tightly coordinate- & name-matched Wikipedia entry exists.
 */
async function fetchVerifiedWikipediaPhotos(
  target: PlaceLookupTarget,
  maxPhotos = 3
): Promise<PlacePhotoAsset[]> {
  let wikiQueryParam: string | null = target.wikiPageId
    ? `pageids=${target.wikiPageId}`
    : target.wikiTitle
      ? `titles=${encodeURIComponent(target.wikiTitle)}`
      : null;

  // Strict geosearch lookup ONLY when coordinates & meaningful name tokens match
  if (!wikiQueryParam && target.coordinates) {
    const nameTokens = normalizeNameTokens(target.name);
    if (nameTokens.length > 0) {
      try {
        const geoUrl = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${target.coordinates.lat.toFixed(
          5
        )}|${target.coordinates.lng.toFixed(
          5
        )}&gsradius=350&gslimit=5&format=json&origin=*`;
        const geoRes = await fetch(geoUrl);
        if (geoRes.ok) {
          const geoJson = (await geoRes.json()) as {
            query?: {
              geosearch?: Array<{ pageid: number; title: string; dist: number }>;
            };
          };
          const matched = (geoJson.query?.geosearch ?? []).find((item) => {
            const lowerTitle = item.title.toLowerCase();
            return nameTokens.some((tok) => lowerTitle.includes(tok));
          });
          if (matched) {
            wikiQueryParam = `pageids=${matched.pageid}`;
          }
        }
      } catch {
        // ignore geosearch failure
      }
    }
  }

  if (!wikiQueryParam) return [];

  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&${wikiQueryParam}&prop=pageimages|images|coordinates&pithumbsize=900&imlimit=15&pilicense=any&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const json = (await res.json()) as {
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
    };

    const page = Object.values(json.query?.pages ?? {})[0];
    if (!page) return [];

    if (target.coordinates && page.coordinates?.[0]) {
      const dist = haversineKm(target.coordinates, {
        lat: page.coordinates[0].lat,
        lng: page.coordinates[0].lon,
      });
      if (dist > 6) return [];
    }

    const articleUri = page.title
      ? `https://en.wikipedia.org/wiki/${encodeURIComponent(
          page.title.replace(/ /g, '_')
        )}`
      : null;

    const candidateFiles: string[] = [];
    if (page.pageimage && isLikelyPhotoFilename(page.pageimage)) {
      candidateFiles.push(`File:${page.pageimage}`);
    }
    for (const img of page.images ?? []) {
      const fileTitle = img.title;
      if (!fileTitle || !isLikelyPhotoFilename(fileTitle)) continue;
      if (!candidateFiles.includes(fileTitle)) {
        candidateFiles.push(fileTitle);
      }
      if (candidateFiles.length >= maxPhotos + 3) break;
    }

    const collected: PlacePhotoAsset[] = [];

    if (candidateFiles.length > 0) {
      try {
        const titlesParam = candidateFiles
          .slice(0, 6)
          .map((t) => encodeURIComponent(t))
          .join('|');
        const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${titlesParam}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=860&format=json&origin=*`;
        const infoRes = await fetch(infoUrl);
        if (infoRes.ok) {
          const infoJson = (await infoRes.json()) as {
            query?: {
              pages?: Record<
                string,
                {
                  title?: string;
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
              >;
            };
          };

          const commonsPages = Object.values(infoJson.query?.pages ?? {});
          for (const cp of commonsPages) {
            const info = cp.imageinfo?.[0];
            const primaryUri = info?.thumburl || info?.url;
            if (!primaryUri) continue;
            if (info?.width && info.width < 320) continue;
            if (info?.height && info.height < 200) continue;

            const artistRaw = info?.extmetadata?.Artist?.value;
            const artistName =
              artistRaw?.replace(/<[^>]+>/g, '').trim() || 'Wikimedia Commons';
            const licenseNote =
              info?.extmetadata?.LicenseShortName?.value || 'Wikimedia Commons';

            const thumbUri = primaryUri.includes('/860px-')
              ? primaryUri.replace('/860px-', '/360px-')
              : primaryUri;

            collected.push({
              uri: primaryUri,
              thumbUri,
              source: 'wikimedia',
              licenseNote,
              attributions: [
                {
                  displayName: `${artistName} (${licenseNote})`,
                  uri: articleUri,
                },
              ],
            });
            if (collected.length >= maxPhotos) break;
          }
        }
      } catch {
        // fall back to primary pageimage below if available
      }
    }

    if (collected.length === 0 && page.thumbnail?.source) {
      collected.push({
        uri: page.thumbnail.source,
        thumbUri: page.thumbnail.source,
        source: 'wikimedia',
        licenseNote: 'Wikimedia Commons',
        attributions: [
          {
            displayName: 'Wikimedia Commons',
            uri: articleUri,
          },
        ],
      });
    }

    return collected.slice(0, maxPhotos);
  } catch {
    return [];
  }
}

export function seedPlaceMediaSummaryInSession(
  summary: PlaceMediaSummary
): void {
  if (!summaryMemoryCache[summary.placeKey]) {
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
  if (existing) return existing;

  const uploaded: PlacePhotoAsset[] = (target.uploadedPhotos ?? [])
    .filter((src) => src.startsWith('data:') || src.startsWith('blob:'))
    .map((uri) => ({
      uri,
      thumbUri: uri,
      source: 'user-upload' as const,
      attributions: [{ displayName: 'Community Upload', uri: null }],
    }));

  if (uploaded.length > 0) {
    const res: PlaceMediaSummary = {
      placeKey: target.placeKey,
      googlePlaceId: target.googlePlaceId,
      photos: uploaded,
      resolvedFrom: 'user-upload',
    };
    summaryMemoryCache[target.placeKey] = res;
    return res;
  }

  if (failedLookupLatch[target.placeKey]) {
    const wikiPhotos = await fetchVerifiedWikipediaPhotos(target, 3);
    const fallback: PlaceMediaSummary = {
      placeKey: target.placeKey,
      googlePlaceId: target.googlePlaceId,
      photos: wikiPhotos,
      resolvedFrom: wikiPhotos.length > 0 ? 'wikimedia' : 'none',
    };
    summaryMemoryCache[target.placeKey] = fallback;
    return fallback;
  }

  const inflight = inFlightSummaryRequests[target.placeKey];
  if (inflight) return inflight;

  const promise = enqueuePlacesTask(async (): Promise<PlaceMediaSummary> => {
    const placesLib = await waitForGooglePlacesLibrary();

    if (placesLib && !quotaExceededLatch) {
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
          const summary = getBuildSummaryFromPlace(target.placeKey, place, 4, 860);
          if (summary.photos.length >= 2) {
            summaryMemoryCache[target.placeKey] = summary;
            return summary;
          }
          const wikiExtra = await fetchVerifiedWikipediaPhotos(target, 3);
          const mergedPhotos = [...summary.photos];
          for (const wp of wikiExtra) {
            if (mergedPhotos.length >= 3) break;
            if (!mergedPhotos.some((m) => m.uri === wp.uri)) {
              mergedPhotos.push(wp);
            }
          }
          if (mergedPhotos.length > 0) {
            const enriched: PlaceMediaSummary = {
              ...summary,
              photos: mergedPhotos,
              resolvedFrom: summary.photos.length > 0 ? 'google-places' : 'wikimedia',
            };
            summaryMemoryCache[target.placeKey] = enriched;
            return enriched;
          }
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
                    radius: 3000,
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
            const summary = getBuildSummaryFromPlace(target.placeKey, matched, 4, 860);
            if (summary.photos.length >= 2) {
              summaryMemoryCache[target.placeKey] = summary;
              return summary;
            }
            const wikiExtra = await fetchVerifiedWikipediaPhotos(target, 3);
            const mergedPhotos = [...summary.photos];
            for (const wp of wikiExtra) {
              if (mergedPhotos.length >= 3) break;
              if (!mergedPhotos.some((m) => m.uri === wp.uri)) {
                mergedPhotos.push(wp);
              }
            }
            const enriched: PlaceMediaSummary = {
              ...summary,
              photos: mergedPhotos,
              resolvedFrom:
                summary.photos.length > 0
                  ? 'google-places'
                  : mergedPhotos.length > 0
                    ? 'wikimedia'
                    : 'none',
            };
            summaryMemoryCache[target.placeKey] = enriched;
            return enriched;
          }
        }
      } catch (err) {
        handlePlacesApiError(err);
        failedLookupLatch[target.placeKey] = true;
      }
    }

    const wikiPhotos = await fetchVerifiedWikipediaPhotos(target, 3);
    const result: PlaceMediaSummary = {
      placeKey: target.placeKey,
      googlePlaceId: target.googlePlaceId,
      photos: wikiPhotos,
      resolvedFrom: wikiPhotos.length > 0 ? 'wikimedia' : 'none',
    };
    summaryMemoryCache[target.placeKey] = result;
    return result;
  }).finally(() => {
    delete inFlightSummaryRequests[target.placeKey];
  });

  inFlightSummaryRequests[target.placeKey] = promise;
  return promise;
}

export async function fetchPlaceFullDetails(
  target: PlaceLookupTarget
): Promise<PlaceFullDetails> {
  const cached = fullDetailsMemoryCache[target.placeKey];
  if (cached) return cached;

  const inflight = inFlightDetailRequests[target.placeKey];
  if (inflight) return inflight;

  const promise = (async (): Promise<PlaceFullDetails> => {
    const summary =
      summaryMemoryCache[target.placeKey] ??
      (await resolvePlaceMediaSummary(target));

    return enqueuePlacesTask(async (): Promise<PlaceFullDetails> => {
      const placeId = target.googlePlaceId ?? summary.googlePlaceId;
      const placesLib = await waitForGooglePlacesLibrary();

    if (placesLib && placeId && !quotaExceededLatch && !failedLookupLatch[target.placeKey]) {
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

        const photos = extractPhotoAssets(place, 8, 1280);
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

        let finalPhotos = photos;
        let resolvedFrom: PlaceFullDetails['resolvedFrom'] =
          photos.length > 0 ? 'google-places' : 'none';

        if (finalPhotos.length < 2) {
          const wikiExtras = await fetchVerifiedWikipediaPhotos(target, 4);
          for (const wp of wikiExtras) {
            if (finalPhotos.length >= 6) break;
            if (!finalPhotos.some((p) => p.uri === wp.uri)) {
              finalPhotos.push(wp);
            }
          }
          if (finalPhotos.length > 0 && photos.length === 0) {
            resolvedFrom = 'wikimedia';
          }
        }

        const full: PlaceFullDetails = {
          placeKey: target.placeKey,
          googlePlaceId: place.id ?? placeId,
          photos: finalPhotos,
          rating: typeof place.rating === 'number' ? place.rating : summary.rating ?? null,
          userRatingCount:
            typeof place.userRatingCount === 'number'
              ? place.userRatingCount
              : summary.userRatingCount ?? null,
          formattedAddress:
            place.formattedAddress ?? summary.formattedAddress ?? null,
          googleMapsUri: place.googleMapsURI ?? summary.googleMapsUri ?? null,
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

    const fallback: PlaceFullDetails = {
      ...summary,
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
  const placesLib = await waitForGooglePlacesLibrary(4500);
  if (!placesLib || quotaExceededLatch) return [];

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
      summaryMemoryCache[`google-${p.id}`] = summary;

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
