export interface DatabaseProfile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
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
}

export interface DatabaseReview {
  id: string;
  user_id: string;
  place_id: string;
  rating: number;
  comment: string | null;
  created_at?: string;
  updated_at?: string;
}

export type UserBudgetPreference = 'Low' | 'Medium' | 'High' | 'Flexible' | null;

export interface DatabaseUserPreference {
  id?: string;
  user_id: string;
  preferred_vibes: string[];
  preferred_categories: string[];
  budget: UserBudgetPreference;
  created_at?: string;
  updated_at?: string;
}

