import { Coordinates } from './place';

export type RadarVibe =
  | 'Peaceful'
  | 'Cozy'
  | 'Creative'
  | 'Focus Mode'
  | 'Social'
  | 'Nostalgic'
  | 'Dreamy'
  | 'Adventurous'
  | 'Nature Lover'
  | 'Hidden Gem Hunter';

export type RadarPlaceCategory =
  | 'Café'
  | 'Restaurant'
  | 'Bakery'
  | 'Bookstore'
  | 'Library'
  | 'Garden'
  | 'Art Gallery'
  | 'Attraction'
  | 'Creative Space'
  | 'Local Hangout';

export type LocationPermissionState =
  | 'idle'
  | 'locating'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'timeout'
  | 'unsupported'
  | 'insecure-context'
  | 'manual';

export interface RadarVibeMeta {
  id: RadarVibe;
  label: RadarVibe;
  glyph: string;
  accentHex: string;
  hint: string;
  preferredCategories: RadarPlaceCategory[];
  affinityKeywords: string[];
}

export interface RadarCategoryMeta {
  id: RadarPlaceCategory;
  label: RadarPlaceCategory;
  glyph: string;
  hex: string;
  markerClass: string;
}

export interface RadarAnchor {
  coordinates: Coordinates;
  label: string;
  source: 'gps-live' | 'manual-search' | 'regional-anchor';
  accuracyMeters?: number | null;
  reverseGeocodeResolved?: boolean;
}

export interface RadarPreferences {
  freeEntryOnly: boolean;
  wifiListedOnly: boolean;
  outdoorOnly: boolean;
  wheelchairAccessibleOnly: boolean;
  openNowOnly: boolean;
}

export interface OpeningStatusInfo {
  state: 'open' | 'closed' | 'unknown';
  label: string;
  rawHours: string | null;
}

export interface RadarPlaceFacility {
  label: string;
  available: boolean | 'limited';
}

export interface RawRadarPlace {
  id: string;
  osmId?: number;
  googlePlaceId?: string;
  wikiPageId?: number;
  wikiTitle?: string;
  name: string;
  category: RadarPlaceCategory;
  address: string;
  neighbourhood: string;
  city: string;
  coordinates: Coordinates;
  image?: string;
  openingStatus: OpeningStatusInfo;
  priceCategory: 'Free Entry' | 'Budget-Friendly' | 'Moderate' | 'Artisanal' | 'Price not listed';
  atmosphereTags: string[];
  hasRichOsmTags: boolean;
  tagTransparencyNote: string;
  facilities: RadarPlaceFacility[];
  website?: string | null;
  googleMapsUri?: string | null;
  rating?: number | null;
  userRatingCount?: number | null;
  weekdayDescriptions?: string[];
  listingSource: 'google-places' | 'osm-live' | 'osm-verified';
}

export interface RadarPlaceRecord extends RawRadarPlace {
  distanceKm: number;
  matchedVibes: RadarVibe[];
  matchReasons: string[];
  matchStrength: number; // Transparent deterministic alignment index derived strictly from distance + matched vibes + verified tags
  isEstimatedAtmosphere: boolean;
}

export interface SavedRadarPlace {
  id: string;
  googlePlaceId?: string;
  name: string;
  category: RadarPlaceCategory;
  address: string;
  city: string;
  coordinates: Coordinates;
  priceCategory: RawRadarPlace['priceCategory'];
  atmosphereTags: string[];
  googleMapsUri?: string | null;
  savedAt: string;
}
