import { supabase, isSupabaseConfigured } from './supabaseClient';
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
 * Fetch place photos for a given place ID.
 */
export async function fetchPlacePhotos(placeId: string): Promise<DatabasePlacePhoto[]> {
  if (!isSupabaseConfigured() || !placeId) return [];
  const { data, error } = await supabase
    .from('place_photos')
    .select('*')
    .eq('place_id', placeId);
  if (error) {
    console.error('[Ethospace Supabase] fetchPlacePhotos error:', error.message);
    return [];
  }
  return (data as DatabasePlacePhoto[]) ?? [];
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
