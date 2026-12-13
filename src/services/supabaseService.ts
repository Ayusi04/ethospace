import { supabase, isSupabaseConfigured } from './supabaseClient';
import { PlacePhotoAsset } from '../types/placeMedia';
import {
  DatabasePlace,
  DatabasePlacePhoto,
  DatabaseProfile,
  DatabaseFavourite,
  DatabaseReview,
  DatabaseUserPreference,
} from '../types/supabase';

export interface SupabaseQueryResult<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  isEmpty: boolean;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

/**
 * Validates that a stored photo URL is a safe, well-formed HTTPS image URL.
 */
export function isValidImageUrl(url: string | null | undefined): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  if (/(placeholder|example\.com|via\.placeholder|loremflickr|picsum)/i.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function toThumbUri(url: string): string {
  if (url.includes('/960px-')) {
    return url.replace('/960px-', '/330px-');
  }
  return url;
}

function formatPhotoSourceLabel(source: string | null | undefined): string {
  if (!source) return 'Wikimedia Commons';
  const lower = source.toLowerCase();
  if (lower.includes('wikimedia')) return 'Wikimedia Commons';
  if (lower.includes('unsplash')) return 'Unsplash';
  if (lower.includes('pexels')) return 'Pexels';
  return source;
}

function getSourcePageUri(imageUrl: string, source: string | null | undefined): string | null {
  if (source?.toLowerCase().includes('wikimedia') || imageUrl.includes('wikimedia.org')) {
    const filenameMatch = imageUrl.match(/\/\d+px-([^/?]+)$/) ?? imageUrl.match(/\/([^/?]+)$/);
    const rawName = filenameMatch?.[1];
    if (rawName) {
      try {
        const decoded = decodeURIComponent(rawName);
        return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(decoded)}`;
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Deduplicate, validate URLs, and sort place_photos so the primary photo is first,
 * followed by ascending sort_order.
 */
export function mapDatabasePhotosToAssets(
  rows: DatabasePlacePhoto[]
): PlacePhotoAsset[] {
  const sorted = [...rows].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });

  const seenUrls = new Set<string>();
  const assets: PlacePhotoAsset[] = [];

  for (const row of sorted) {
    if (!isValidImageUrl(row.image_url)) continue;
    const normalizedUrl = row.image_url.trim();
    if (seenUrls.has(normalizedUrl)) continue;
    seenUrls.add(normalizedUrl);

    const attrName =
      row.attribution?.trim() || formatPhotoSourceLabel(row.source);

    assets.push({
      uri: normalizedUrl,
      thumbUri: toThumbUri(normalizedUrl),
      source: 'supabase',
      licenseNote: formatPhotoSourceLabel(row.source),
      isPrimary: Boolean(row.is_primary),
      sortOrder: row.sort_order ?? assets.length,
      isFallback: false,
      attributions: [
        {
          displayName: attrName,
          uri: getSourcePageUri(normalizedUrl, row.source),
        },
      ],
    });
  }

  return assets;
}

/**
 * Fetch all visible destinations from public.places.
 */
export async function fetchPlaces(includeHidden = false): Promise<{
  places: DatabasePlace[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return {
      places: [],
      error: 'Supabase URL and Anon Key are not configured in environment variables.',
    };
  }

  try {
    let query = supabase
      .from('places')
      .select('*')
      .order('name', { ascending: true });

    if (!includeHidden) {
      query = query.eq('is_hidden', false);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[Ethospace Supabase] Error fetching places:', error.message);
      return { places: [], error: error.message };
    }

    return {
      places: (data as DatabasePlace[]) ?? [],
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected error fetching places:', message);
    return { places: [], error: message };
  }
}

/**
 * Test Supabase connection by fetching a maximum of five records from the places table.
 */
export async function fetchPlacesSample(limit = 5): Promise<{
  places: DatabasePlace[];
  error: string | null;
  isEmpty: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return {
      places: [],
      error: 'Supabase URL and Anon Key are not configured in environment variables.',
      isEmpty: true,
    };
  }

  try {
    const { data, error } = await supabase
      .from('places')
      .select('*')
      .limit(limit);

    if (error) {
      console.error('[Ethospace Supabase] Error fetching places sample:', error.message);
      return { places: [], error: error.message, isEmpty: true };
    }

    const places = (data as DatabasePlace[]) ?? [];
    return {
      places,
      error: null,
      isEmpty: places.length === 0,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected error fetching places sample:', message);
    return { places: [], error: message, isEmpty: true };
  }
}

/**
 * Fetch profiles table records.
 */
export async function fetchProfiles(limit = 20): Promise<DatabaseProfile[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await supabase.from('profiles').select('*').limit(limit);
  if (error) {
    console.error('[Ethospace Supabase] fetchProfiles error:', error.message);
    return [];
  }
  return (data as DatabaseProfile[]) ?? [];
}

/**
 * Fetch place photos for a given place ID ordered with primary photo first.
 */
export async function fetchPlacePhotos(placeId: string): Promise<DatabasePlacePhoto[]> {
  if (!isSupabaseConfigured() || !isUuid(placeId)) return [];
  const { data, error } = await supabase
    .from('place_photos')
    .select('id, place_id, image_url, source, attribution, is_primary, sort_order, created_at')
    .eq('place_id', placeId)
    .order('is_primary', { ascending: false })
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('[Ethospace Supabase] fetchPlacePhotos error:', error.message);
    return [];
  }

  const rows = (data as DatabasePlacePhoto[]) ?? [];
  const seen = new Set<string>();
  return rows.filter((row) => {
    if (!isValidImageUrl(row.image_url)) return false;
    if (seen.has(row.image_url)) return false;
    seen.add(row.image_url);
    return true;
  });
}

/**
 * Batch fetch place_photos for multiple places (or all rows when placeIds is omitted).
 */
export async function fetchAllPlacePhotos(
  placeIds?: string[]
): Promise<{ photos: DatabasePlacePhoto[]; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return {
      photos: [],
      error: 'Supabase URL and Anon Key are not configured in environment variables.',
    };
  }

  try {
    let query = supabase
      .from('place_photos')
      .select('id, place_id, image_url, source, attribution, is_primary, sort_order, created_at')
      .order('is_primary', { ascending: false })
      .order('sort_order', { ascending: true });

    const validIds = (placeIds ?? []).filter((id) => isUuid(id));
    if (placeIds && validIds.length === 0) {
      return { photos: [], error: null };
    }
    if (validIds.length > 0) {
      query = query.in('place_id', validIds);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[Ethospace Supabase] fetchAllPlacePhotos error:', error.message);
      return { photos: [], error: error.message };
    }

    const rows = (data as DatabasePlacePhoto[]) ?? [];
    const seenPerPlace = new Set<string>();
    const validRows = rows.filter((row) => {
      if (!isValidImageUrl(row.image_url)) return false;
      const key = `${row.place_id}::${row.image_url.trim()}`;
      if (seenPerPlace.has(key)) return false;
      seenPerPlace.add(key);
      return true;
    });

    return { photos: validRows, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected error fetching place photos:', message);
    return { photos: [], error: message };
  }
}

/**
 * Test querying place_photos table separately with a limit (up to 5 records).
 */
export async function fetchAllPlacePhotosSample(limit = 5): Promise<{
  photos: DatabasePlacePhoto[];
  error: string | null;
  isEmpty: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return {
      photos: [],
      error: 'Supabase URL and Anon Key are not configured in environment variables.',
      isEmpty: true,
    };
  }

  try {
    const { data, error } = await supabase
      .from('place_photos')
      .select('*')
      .order('is_primary', { ascending: false })
      .order('sort_order', { ascending: true })
      .limit(limit);

    if (error) {
      console.error('[Ethospace Supabase] Error fetching place_photos sample:', error.message);
      return { photos: [], error: error.message, isEmpty: true };
    }

    const photos = (data as DatabasePlacePhoto[]) ?? [];
    return {
      photos,
      error: null,
      isEmpty: photos.length === 0,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected error fetching place_photos sample:', message);
    return { photos: [], error: message, isEmpty: true };
  }
}

/**
 * Fetch favourites for a given user ID.
 */
export async function fetchFavourites(userId: string): Promise<DatabaseFavourite[]> {
  if (!isSupabaseConfigured() || !userId) return [];
  const { data, error } = await supabase
    .from('favourites')
    .select('*')
    .eq('user_id', userId);
  if (error) {
    console.error('[Ethospace Supabase] fetchFavourites error:', error.message);
    return [];
  }
  return (data as DatabaseFavourite[]) ?? [];
}

/**
 * Fetch reviews for a given place ID.
 */
export async function fetchReviews(placeId: string): Promise<DatabaseReview[]> {
  if (!isSupabaseConfigured() || !placeId) return [];
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('place_id', placeId);
  if (error) {
    console.error('[Ethospace Supabase] fetchReviews error:', error.message);
    return [];
  }
  return (data as DatabaseReview[]) ?? [];
}

/**
 * Fetch user preferences for a given user ID.
 */
export async function fetchUserPreferences(
  userId: string
): Promise<DatabaseUserPreference | null> {
  if (!isSupabaseConfigured() || !userId) return null;
  const { data, error } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();
  if (error) {
    console.error('[Ethospace Supabase] fetchUserPreferences error:', error.message);
    return null;
  }
  return (data as DatabaseUserPreference) ?? null;
}
