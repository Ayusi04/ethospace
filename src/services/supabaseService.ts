import { supabase, isSupabaseConfigured } from './supabaseClient';
import { PlacePhotoAsset } from '../types/placeMedia';
import { PlaceRecord } from '../types/place';
import {
  DatabasePlace,
  DatabasePlacePhoto,
  DatabaseProfile,
  DatabaseFavourite,
  DatabaseReview,
  DatabaseUserPreference,
  UserBudgetPreference,
} from '../types/supabase';
import { sanitizeExternalUrl } from '../utils/security';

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
 * Resolves the canonical public.places UUID for a destination when eligible,
 * returning null for non-Supabase destinations (e.g., static wb-* slugs, OSM corners, radar items).
 */
export function resolveSupabasePlaceUuid(
  place: Pick<PlaceRecord, 'id' | 'supabasePlaceId'> | null | undefined
): string | null {
  if (!place) return null;
  const candidate = place.supabasePlaceId ?? (isUuid(place.id) ? place.id : null);
  return isUuid(candidate) ? candidate.trim() : null;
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

const PROFILE_SELECT_COLUMNS =
  'id, username, full_name, avatar_url, created_at, updated_at';

function normalizeUsername(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  return trimmed.length > 0 ? trimmed.slice(0, 32) : null;
}

function normalizeFullName(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 80) : null;
}

function isUniqueViolation(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === '23505' ||
    Boolean(error.message && error.message.toLowerCase().includes('duplicate key'))
  );
}

/**
 * Fetch only the authenticated user's own profile from public.profiles.
 */
export async function fetchOwnProfile(userId: string): Promise<{
  profile: DatabaseProfile | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return {
      profile: null,
      error: 'Supabase URL and Anon Key are not configured in environment variables.',
    };
  }
  if (!isUuid(userId)) {
    return { profile: null, error: 'Invalid user ID.' };
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_SELECT_COLUMNS)
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('[Ethospace Supabase] fetchOwnProfile error:', error.message);
      return { profile: null, error: error.message };
    }

    return { profile: (data as DatabaseProfile | null) ?? null, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected fetchOwnProfile error:', message);
    return { profile: null, error: message };
  }
}

/**
 * Ensures the authenticated user has a profile row in public.profiles.
 * Creates one if missing without assuming a database trigger exists.
 */
export async function ensureOwnProfile(input: {
  userId: string;
  fullName?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
}): Promise<{
  profile: DatabaseProfile | null;
  created: boolean;
  error: string | null;
  usernameConflictFallback?: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return {
      profile: null,
      created: false,
      error: 'Supabase URL and Anon Key are not configured.',
    };
  }
  if (!isUuid(input.userId)) {
    return { profile: null, created: false, error: 'Invalid authenticated user ID.' };
  }

  const existing = await fetchOwnProfile(input.userId);
  if (existing.error) {
    return { profile: null, created: false, error: existing.error };
  }
  if (existing.profile) {
    return { profile: existing.profile, created: false, error: null };
  }

  const cleanUsername = normalizeUsername(input.username);
  const cleanFullName = normalizeFullName(input.fullName);
  const cleanAvatarUrl = sanitizeExternalUrl(input.avatarUrl);

  const attemptInsert = async (usernameValue: string | null) => {
    return supabase
      .from('profiles')
      .insert({
        id: input.userId,
        username: usernameValue,
        full_name: cleanFullName,
        avatar_url: cleanAvatarUrl,
      })
      .select(PROFILE_SELECT_COLUMNS)
      .single();
  };

  let { data, error } = await attemptInsert(cleanUsername);
  let usernameConflictFallback = false;

  if (error && isUniqueViolation(error) && cleanUsername) {
    usernameConflictFallback = true;
    const retry = await attemptInsert(null);
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    // Handle possible concurrent creation gracefully by re-fetching own row
    if (isUniqueViolation(error)) {
      const refetched = await fetchOwnProfile(input.userId);
      if (refetched.profile) {
        return {
          profile: refetched.profile,
          created: false,
          error: null,
          usernameConflictFallback,
        };
      }
    }
    console.error('[Ethospace Supabase] ensureOwnProfile insert error:', error.message);
    return {
      profile: null,
      created: false,
      error: error.message,
      usernameConflictFallback,
    };
  }

  return {
    profile: (data as DatabaseProfile) ?? null,
    created: true,
    error: null,
    usernameConflictFallback,
  };
}

/**
 * Updates the authenticated user's own profile in public.profiles.
 */
export async function updateOwnProfile(
  userId: string,
  updates: {
    username?: string | null;
    full_name?: string | null;
    avatar_url?: string | null;
  }
): Promise<{
  profile: DatabaseProfile | null;
  error: string | null;
  isUsernameConflict?: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return {
      profile: null,
      error: 'Supabase URL and Anon Key are not configured.',
    };
  }
  if (!isUuid(userId)) {
    return { profile: null, error: 'Invalid authenticated user ID.' };
  }

  const rawUsername = updates.username?.trim() ?? '';
  const normalizedUsername = normalizeUsername(rawUsername);
  if (rawUsername.length > 0 && (!normalizedUsername || normalizedUsername.length < 3)) {
    return {
      profile: null,
      error:
        'Username must be at least 3 characters using letters, numbers, dots, underscores, or hyphens.',
    };
  }

  const rawAvatar = updates.avatar_url?.trim() ?? '';
  const normalizedAvatar = rawAvatar ? sanitizeExternalUrl(rawAvatar) : null;
  if (rawAvatar && !normalizedAvatar) {
    return {
      profile: null,
      error: 'Avatar URL must be a valid http:// or https:// web address.',
    };
  }

  const payload = {
    id: userId,
    username: normalizedUsername,
    full_name: normalizeFullName(updates.full_name),
    avatar_url: normalizedAvatar,
    updated_at: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select(PROFILE_SELECT_COLUMNS)
      .single();

    if (error) {
      if (isUniqueViolation(error)) {
        return {
          profile: null,
          error: 'That username is already taken. Please choose another.',
          isUsernameConflict: true,
        };
      }
      console.error('[Ethospace Supabase] updateOwnProfile error:', error.message);
      return { profile: null, error: error.message };
    }

    return { profile: (data as DatabaseProfile) ?? null, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected updateOwnProfile error:', message);
    return { profile: null, error: message };
  }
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
 * Fetch authenticated user's own favourites from public.favourites.
 */
export async function fetchFavourites(userId: string): Promise<{
  favourites: DatabaseFavourite[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { favourites: [], error: 'Supabase is not configured.' };
  }
  if (!isUuid(userId)) {
    return { favourites: [], error: 'Invalid authenticated user ID.' };
  }

  try {
    const { data, error } = await supabase
      .from('favourites')
      .select('id, user_id, place_id')
      .eq('user_id', userId);

    if (error) {
      console.error('[Ethospace Supabase] fetchFavourites error:', error.message);
      return { favourites: [], error: error.message };
    }

    return { favourites: (data as DatabaseFavourite[]) ?? [], error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected fetchFavourites error:', message);
    return { favourites: [], error: message };
  }
}

/**
 * Add a favourite place for the authenticated user (strictly UUID-validated, duplicate-safe).
 */
export async function addFavourite(
  userId: string,
  placeId: string
): Promise<{
  favourite: DatabaseFavourite | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { favourite: null, error: 'Supabase is not configured.' };
  }
  if (!isUuid(userId) || !isUuid(placeId)) {
    return {
      favourite: null,
      error: 'Only valid Supabase destination UUIDs can be saved to account favourites.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('favourites')
      .upsert(
        { user_id: userId, place_id: placeId.trim() },
        { onConflict: 'user_id,place_id', ignoreDuplicates: true }
      )
      .select('id, user_id, place_id')
      .maybeSingle();

    if (error) {
      console.error('[Ethospace Supabase] addFavourite error:', error.message);
      return { favourite: null, error: error.message };
    }

    return { favourite: (data as DatabaseFavourite | null) ?? null, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected addFavourite error:', message);
    return { favourite: null, error: message };
  }
}

/**
 * Remove a favourite place for the authenticated user.
 */
export async function removeFavourite(
  userId: string,
  placeId: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase is not configured.' };
  }
  if (!isUuid(userId) || !isUuid(placeId)) {
    return { error: 'Invalid user or place UUID.' };
  }

  try {
    const { error } = await supabase
      .from('favourites')
      .delete()
      .eq('user_id', userId)
      .eq('place_id', placeId.trim());

    if (error) {
      console.error('[Ethospace Supabase] removeFavourite error:', error.message);
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected removeFavourite error:', message);
    return { error: message };
  }
}

/**
 * Batch-sync eligible guest destination UUIDs into public.favourites on login.
 */
export async function syncFavourites(
  userId: string,
  placeIds: string[]
): Promise<{ syncedCount: number; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { syncedCount: 0, error: 'Supabase is not configured.' };
  }
  if (!isUuid(userId)) {
    return { syncedCount: 0, error: 'Invalid authenticated user ID.' };
  }

  const validPlaceIds = Array.from(
    new Set(
      placeIds
        .map((id) => (typeof id === 'string' ? id.trim() : ''))
        .filter((id) => isUuid(id))
    )
  );

  if (validPlaceIds.length === 0) {
    return { syncedCount: 0, error: null };
  }

  try {
    const rows = validPlaceIds.map((placeId) => ({
      user_id: userId,
      place_id: placeId,
    }));

    const { error } = await supabase
      .from('favourites')
      .upsert(rows, { onConflict: 'user_id,place_id', ignoreDuplicates: true });

    if (error) {
      console.error('[Ethospace Supabase] syncFavourites error:', error.message);
      return { syncedCount: 0, error: error.message };
    }

    return { syncedCount: validPlaceIds.length, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected syncFavourites error:', message);
    return { syncedCount: 0, error: message };
  }
}

/**
 * Fetch reviews for a given destination place UUID.
 */
export async function fetchReviews(placeId: string): Promise<{
  reviews: DatabaseReview[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { reviews: [], error: 'Supabase is not configured.' };
  }
  if (!isUuid(placeId)) {
    return { reviews: [], error: 'Invalid destination UUID.' };
  }

  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('id, user_id, place_id, rating, comment, created_at, updated_at')
      .eq('place_id', placeId.trim())
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[Ethospace Supabase] fetchReviews error:', error.message);
      return { reviews: [], error: error.message };
    }

    return { reviews: (data as DatabaseReview[]) ?? [], error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected fetchReviews error:', message);
    return { reviews: [], error: message };
  }
}

/**
 * Creates a review for a destination by the currently authenticated user.
 */
export async function createReview(
  placeId: string,
  rating: number,
  comment?: string | null
): Promise<{
  review: DatabaseReview | null;
  error: string | null;
  isDuplicate?: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { review: null, error: 'Supabase is not configured.' };
  }
  if (!isUuid(placeId)) {
    return {
      review: null,
      error: 'Reviews can only be submitted for destinations with a valid Supabase database ID.',
    };
  }

  const intRating = Math.round(rating);
  if (!Number.isInteger(intRating) || intRating < 1 || intRating > 5) {
    return { review: null, error: 'Rating must be an integer between 1 and 5 stars.' };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isUuid(user.id)) {
    return { review: null, error: 'You must be signed in to submit a review.' };
  }

  const cleanComment = typeof comment === 'string' ? comment.trim() : null;
  if (cleanComment && cleanComment.length > 2000) {
    return { review: null, error: 'Comment must be 2000 characters or fewer.' };
  }

  const now = new Date().toISOString();

  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        user_id: user.id,
        place_id: placeId.trim(),
        rating: intRating,
        comment: cleanComment || null,
        created_at: now,
        updated_at: now,
      })
      .select('id, user_id, place_id, rating, comment, created_at, updated_at')
      .single();

    if (error) {
      if (
        error.code === '23505' ||
        error.message.toLowerCase().includes('duplicate') ||
        error.message.toLowerCase().includes('unique')
      ) {
        return {
          review: null,
          error:
            'You have already submitted a review for this destination. You can update your existing review.',
          isDuplicate: true,
        };
      }
      console.error('[Ethospace Supabase] createReview error:', error.message);
      return { review: null, error: error.message };
    }

    return { review: (data as DatabaseReview) ?? null, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected createReview error:', message);
    return { review: null, error: message };
  }
}

/**
 * Updates an existing review owned by the currently authenticated user.
 */
export async function updateReview(
  reviewId: string,
  rating: number,
  comment?: string | null
): Promise<{
  review: DatabaseReview | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { review: null, error: 'Supabase is not configured.' };
  }
  if (!isUuid(reviewId)) {
    return { review: null, error: 'Invalid review ID.' };
  }

  const intRating = Math.round(rating);
  if (!Number.isInteger(intRating) || intRating < 1 || intRating > 5) {
    return { review: null, error: 'Rating must be an integer between 1 and 5 stars.' };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isUuid(user.id)) {
    return { review: null, error: 'You must be signed in to edit your review.' };
  }

  const cleanComment = typeof comment === 'string' ? comment.trim() : null;
  if (cleanComment && cleanComment.length > 2000) {
    return { review: null, error: 'Comment must be 2000 characters or fewer.' };
  }

  const now = new Date().toISOString();

  try {
    const { data, error } = await supabase
      .from('reviews')
      .update({
        rating: intRating,
        comment: cleanComment || null,
        updated_at: now,
      })
      .eq('id', reviewId.trim())
      .eq('user_id', user.id) // Defense in depth: user can only update their own review
      .select('id, user_id, place_id, rating, comment, created_at, updated_at')
      .single();

    if (error) {
      console.error('[Ethospace Supabase] updateReview error:', error.message);
      return { review: null, error: error.message };
    }

    return { review: (data as DatabaseReview) ?? null, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected updateReview error:', message);
    return { review: null, error: message };
  }
}

/**
 * Deletes an existing review owned by the currently authenticated user.
 */
export async function deleteReview(reviewId: string): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase is not configured.' };
  }
  if (!isUuid(reviewId)) {
    return { error: 'Invalid review ID.' };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isUuid(user.id)) {
    return { error: 'You must be signed in to delete your review.' };
  }

  try {
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId.trim())
      .eq('user_id', user.id); // Defense in depth: user can only delete their own review

    if (error) {
      console.error('[Ethospace Supabase] deleteReview error:', error.message);
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected deleteReview error:', message);
    return { error: message };
  }
}

/**
 * Fetch authenticated user's own preferences from public.user_preferences.
 * Uses maybeSingle() instead of single() so users without a preferences row don't error.
 */
export async function fetchUserPreferences(userId: string): Promise<{
  preferences: DatabaseUserPreference | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { preferences: null, error: 'Supabase is not configured.' };
  }
  if (!isUuid(userId)) {
    return { preferences: null, error: 'Invalid user ID.' };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.id !== userId) {
    return {
      preferences: null,
      error: 'Unauthorized: You can only view your own preferences.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .select('id, user_id, preferred_vibes, preferred_categories, budget, created_at, updated_at')
      .eq('user_id', userId.trim())
      .maybeSingle();

    if (error) {
      console.error('[Ethospace Supabase] fetchUserPreferences error:', error.message);
      return { preferences: null, error: error.message };
    }

    return { preferences: (data as DatabaseUserPreference | null) ?? null, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected fetchUserPreferences error:', message);
    return { preferences: null, error: message };
  }
}

/**
 * Upserts the authenticated user's preferences into public.user_preferences.
 * There is NO client-side DELETE on user_preferences.
 */
export async function upsertUserPreferences(input: {
  preferred_vibes?: string[];
  preferred_categories?: string[];
  budget?: UserBudgetPreference;
}): Promise<{
  preferences: DatabaseUserPreference | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { preferences: null, error: 'Supabase is not configured.' };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isUuid(user.id)) {
    return { preferences: null, error: 'You must be signed in to save preferences.' };
  }

  const rawBudget = input.budget ?? null;
  const validBudgets: UserBudgetPreference[] = ['Low', 'Medium', 'High', 'Flexible', null];
  if (rawBudget !== null && !['Low', 'Medium', 'High', 'Flexible'].includes(rawBudget)) {
    return {
      preferences: null,
      error: 'Budget must be Low, Medium, High, Flexible, or null.',
    };
  }

  const preferredVibes = Array.isArray(input.preferred_vibes)
    ? Array.from(
        new Set(
          input.preferred_vibes.map((v) => String(v).trim()).filter((v) => v.length > 0)
        )
      )
    : [];

  const preferredCategories = Array.isArray(input.preferred_categories)
    ? Array.from(
        new Set(
          input.preferred_categories.map((c) => String(c).trim()).filter((c) => c.length > 0)
        )
      )
    : [];

  const now = new Date().toISOString();
  const payload = {
    user_id: user.id,
    preferred_vibes: preferredVibes,
    preferred_categories: preferredCategories,
    budget: rawBudget,
    updated_at: now,
  };

  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .upsert(payload, { onConflict: 'user_id' })
      .select('id, user_id, preferred_vibes, preferred_categories, budget, created_at, updated_at')
      .single();

    if (error) {
      console.error('[Ethospace Supabase] upsertUserPreferences error:', error.message);
      return { preferences: null, error: error.message };
    }

    return { preferences: (data as DatabaseUserPreference) ?? null, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Ethospace Supabase] Unexpected upsertUserPreferences error:', message);
    return { preferences: null, error: message };
  }
}
