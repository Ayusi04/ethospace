import { Coordinates } from './place';

export type DiscoveryCategory =
  | 'Tiny Treasures'
  | 'Green Escapes'
  | 'Quiet Corners'
  | 'Creative Spaces'
  | 'Window Stories'
  | 'Local Secrets'
  | 'Sweet Hideouts'
  | 'After Hours';

export type ListingSource = 'osm-verified' | 'community-submitted';

export type NoiseLevel = 'Quiet' | 'Gentle Murmur' | 'Lively' | 'Unverified';

export type PriceCategory = 'Budget-Friendly' | 'Moderate' | 'Artisanal' | 'Not Listed';

export interface HiddenCornerFacility {
  label: string;
  available: boolean | 'limited' | 'unknown';
}

export interface CafeCommunityExperience {
  id: string;
  reflection: string;
  atmosphereFelt: string;
  submittedAt: string;
}

export interface HiddenCornerPlace {
  id: string;
  osmId?: number;
  googlePlaceId?: string;
  name: string;
  placeKind: 'Café' | 'Bakery' | 'Tea House' | 'Bookstore Café' | 'Local Hangout';
  address: string;
  neighbourhood: string;
  city: string;
  coordinates: Coordinates;
  listingSource: ListingSource;
  verifiedLabel: string;
  categories: DiscoveryCategory[];
  atmosphereTags: string[];
  personality: string;
  whyDiscovered?: string;
  /** User-uploaded data URLs only; verified real photos are fetched dynamically per place */
  photos: string[];
  openingHours: string | null;
  priceCategory: PriceCategory;
  noiseLevel: NoiseLevel;
  facilities: HiddenCornerFacility[];
  website?: string | null;
  googleMapsUri?: string | null;
  communityExperiences: CafeCommunityExperience[];
}

export interface DiscoveryCategoryMeta {
  id: DiscoveryCategory;
  title: DiscoveryCategory;
  poeticHint: string;
  accentHex: string;
  glyph: string;
  keywords: string[];
}

export interface HiddenCornerSubmissionInput {
  name: string;
  locationQuery: string;
  city: string;
  neighbourhood: string;
  coordinates: Coordinates;
  whyDiscovered: string;
  categories: DiscoveryCategory[];
  atmosphereTags: string[];
  photoDataUrl: string | null;
  openingHours: string;
}
