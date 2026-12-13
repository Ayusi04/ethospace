export interface DatabaseProfile {
  id: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface DatabasePlace {
  id: string;
  name: string;
  category: string;
  city: string;
  location?: string;
  district?: string;
  latitude?: number;
  longitude?: number;
  pei_score?: number;
  primary_emotion?: string;
  secondary_emotion?: string;
  overview?: string;
  emotional_identity?: string;
  physical_identity?: string;
  google_place_id?: string;
  wiki_title?: string;
  experience_count?: number;
  created_at?: string;
}

export interface DatabasePlacePhoto {
  id: string;
  place_id: string;
  photo_url: string;
  thumb_url?: string;
  attribution_name?: string;
  attribution_uri?: string;
  is_fallback?: boolean;
  created_at?: string;
}

export interface DatabaseFavourite {
  id: string;
  user_id: string;
  place_id: string;
  collection_type?: string;
  created_at?: string;
}

export interface DatabaseReview {
  id: string;
  place_id: string;
  user_id?: string;
  author_name?: string;
  rating?: number;
  reflection?: string;
  atmosphere_felt?: string;
  created_at?: string;
}

export interface DatabaseUserPreference {
  id: string;
  user_id: string;
  selected_moods?: string[];
  discovery_radius?: number;
  theme_mode?: string;
  created_at?: string;
  updated_at?: string;
}
