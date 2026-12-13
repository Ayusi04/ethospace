export type PlaceCategory =
  | 'Colleges'
  | 'Parks'
  | 'Railway Stations'
  | 'Public Spaces'
  | 'Markets';

export type EmotionCategory =
  | 'Peaceful'
  | 'Energetic'
  | 'Nostalgic'
  | 'Lonely'
  | 'Joyful'
  | 'Overwhelming'
  | 'Inspiring';

export type SentimentTier = 'positive' | 'neutral' | 'negative';

export type SortOption = 'pei-desc' | 'pei-asc' | 'experiences-desc' | 'name-asc';

export type ActiveSection = 'home' | 'explore' | 'saved' | 'profile';

export type ExplorePageNumber = 1 | 2 | 3 | 4 | 5;

export type ProfileSubTab = 'overview' | 'share' | 'suggest';

export interface EmotionCategoryMeta {
  id: EmotionCategory;
  label: EmotionCategory;
  glyph: string;
  hex: string;
  markerClass: string;
  atmosphereBg: string;
  description: string;
}

export interface DominantEmotionSignal {
  label: string;
  intensity: number; // 0 to 100
  sentiment: SentimentTier;
}

export interface EmotionDistribution {
  positive: number; // percentage 0-100
  neutral: number;  // percentage 0-100
  negative: number; // percentage 0-100
  dominantEmotions: DominantEmotionSignal[];
}

export interface PlaceMetrics {
  peiScore: number;            // Place Experience Index (0-100)
  accessibilityRating: number; // 0.0 - 5.0
  infrastructureRating: number; // 0.0 - 5.0
  navigationRating: number;    // 0.0 - 5.0
  sensoryComfort: number;      // 0.0 - 5.0
  safetyPerception: number;    // 0.0 - 5.0
}

export interface DiurnalEmotionPoint {
  period: string;
  positive: number;
  neutral: number;
  negative: number;
  pei: number;
}

export interface CommunityObservation {
  id: string;
  visitorProfile: string;
  context: string;
  sentiment: SentimentTier;
  emotion?: EmotionCategory;
  excerpt: string;
  timeWindow: string;
  isUserSubmitted?: boolean;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface MlFeatureVector {
  valenceScore: number;
  arousalScore: number;
  spatialFrictionIndex: number;
  modelReadyVersion: string;
}

export interface PlaceRecord {
  id: string;
  slug: string;
  name: string;
  location: string;
  city: string;
  district: string;
  category: PlaceCategory;
  primaryEmotion: EmotionCategory;
  secondaryEmotion: EmotionCategory;
  emotionWeights: Record<EmotionCategory, number>; // 0-100 relative emotional footprint
  relatedImpressions: string[];
  coordinates: Coordinates;
  overview: string;
  physicalIdentity: string;
  emotionalIdentity: string;
  metrics: PlaceMetrics;
  emotions: EmotionDistribution;
  diurnalPattern: DiurnalEmotionPoint[];
  navigationExperienceSummary: string;
  communityFeedbackSummary: string;
  observations: CommunityObservation[];
  experienceCount: number;
  isDemonstrationData: boolean;
  mlFeatures: MlFeatureVector;
  googlePlaceId?: string;
  wikiTitle?: string;
  supabasePlaceId?: string;
  supabaseCategory?: string;
  vibes?: string[];
  priceRange?: string | null;
}

export interface SentimentProfile {
  tier: 'restorative' | 'mixed' | 'tense';
  label: string;
  symbol: string;
  textClass: string;
  accentHex: string;
  borderClass: string;
  markerClass: string;
  description: string;
}

export interface ObservatoryAggregateSummary {
  totalPlaces: number;
  totalExperiences: number;
  averagePei: number;
  averagePositivePct: number;
  averageNeutralPct: number;
  averageNegativePct: number;
  topDominantEmotions: { label: string; count: number; avgIntensity: number }[];
  emotionCategoryTotals: {
    emotion: EmotionCategory;
    intensity: number;
    placeCount: number;
    hex: string;
    glyph: string;
  }[];
  categoryAverages: {
    category: PlaceCategory;
    count: number;
    avgPei: number;
    positive: number;
    neutral: number;
    negative: number;
  }[];
}

export interface ExperienceSubmissionInput {
  placeId: string;
  emotion: EmotionCategory;
  reflection: string;
}
