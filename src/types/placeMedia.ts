import { Coordinates } from './place';

export interface PlacePhotoAttribution {
  displayName: string;
  uri: string | null;
}

export interface PlacePhotoAsset {
  /** Dynamic photo URI generated via Google Places Photo.getURI() or verified Wikimedia/user upload — never cached in localStorage */
  uri: string;
  thumbUri?: string;
  source: 'google-places' | 'wikimedia' | 'category-fallback' | 'user-upload';
  attributions: PlacePhotoAttribution[];
  licenseNote?: string;
  googleMapsUri?: string | null;
  /** True when the photo is a category-level fallback rather than a venue-specific photograph */
  isFallback?: boolean;
  fallbackLabel?: string;
}

export interface GooglePlaceReview {
  authorName: string;
  authorUri: string | null;
  authorPhotoUri: string | null;
  rating: number | null;
  relativeTime: string | null;
  text: string;
}

export interface PlaceMediaSummary {
  placeKey: string;
  googlePlaceId?: string;
  photos: PlacePhotoAsset[];
  rating?: number | null;
  userRatingCount?: number | null;
  formattedAddress?: string | null;
  googleMapsUri?: string | null;
  weekdayDescriptions?: string[];
  isOpenNow?: boolean | null;
  resolvedFrom:
    | 'google-places'
    | 'wikimedia'
    | 'category-fallback'
    | 'user-upload'
    | 'none';
}

export interface PlaceFullDetails extends PlaceMediaSummary {
  editorialSummary?: string | null;
  websiteUri?: string | null;
  reviews: GooglePlaceReview[];
}

export interface PlaceLookupTarget {
  placeKey: string;
  name: string;
  city?: string;
  address?: string;
  coordinates?: Coordinates;
  googlePlaceId?: string;
  wikiPageId?: number;
  wikiTitle?: string;
  categoryHint?: string;
  /** Only genuine user-uploaded data URLs or live session photos — never static placeholder assets */
  uploadedPhotos?: string[];
}
