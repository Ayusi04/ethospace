export interface DatabaseProfile {
  id: string;
  email?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DatabasePlace {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  address: string | null;
  city: string;
  state: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  category: string;
  vibes: string[] | null;
  price_range: string | null;
  opening_hours: Record<string, unknown> | null;
  website: string | null;
  phone: string | null;
  is_hidden: boolean;
  created_at: string;
  updated_at: string;
}

export interface DatabasePlacePhoto {
  id: string;
  place_id: string;
  image_url: string;
  source: string | null;
  attribution: string | null;
  is_primary: boolean;
  sort_order: number;
  created_at?: string;
}

export interface DatabaseFavourite {
  id: string;
  user_id: string;
  place_id: string;
  collection_type?: string | null;
  created_at?: string;
}

export interface DatabaseReview {
  id: string;
  place_id: string;
  user_id?: string | null;
  author_name?: string | null;
  rating?: number | null;
  reflection?: string | null;
  atmosphere_felt?: string | null;
  created_at?: string;
}

export interface DatabaseUserPreference {
  id: string;
  user_id: string;
  selected_moods?: string[] | null;
  discovery_radius?: number | null;
  theme_mode?: string | null;
  created_at?: string;
  updated_at?: string;
}
