import {
  ObservatoryAggregateSummary,
  PlaceCategory,
  PlaceRecord,
  SentimentProfile,
  SentimentTier,
  SortOption,
} from '../types/place';
import { PLACE_CATEGORIES } from '../data/westBengalPlaces';

export function getSentimentProfile(peiScore: number): SentimentProfile {
  if (peiScore >= 75) {
    return {
      tier: 'restorative',
      label: 'Positive & Restorative',
      symbol: '●',
      textClass: 'text-teal-300',
      accentHex: '#2DD4BF',
      borderClass: 'border-teal-400/25',
      markerClass: 'etho-marker--positive',
      description: 'Predominantly calm, welcoming, and emotionally restorative.',
    };
  }
  if (peiScore >= 55) {
    return {
      tier: 'mixed',
      label: 'Mixed & Dynamic',
      symbol: '◐',
      textClass: 'text-amber-300',
      accentHex: '#F59E0B',
      borderClass: 'border-amber-400/25',
      markerClass: 'etho-marker--mixed',
      description: 'Energetic and culturally vivid with noticeable spatial friction.',
    };
  }
  return {
    tier: 'tense',
    label: 'High Sensory Load',
    symbol: '▲',
    textClass: 'text-rose-300',
    accentHex: '#FB7185',
    borderClass: 'border-rose-400/25',
    markerClass: 'etho-marker--tense',
    description: 'Elevated crowding, navigational complexity, or sensory strain.',
  };
}

export function getObservationBadgeStyle(sentiment: SentimentTier): {
  symbol: string;
  label: string;
  textClass: string;
} {
  if (sentiment === 'positive') {
    return { symbol: '●', label: 'Positive', textClass: 'text-teal-300' };
  }
  if (sentiment === 'neutral') {
    return { symbol: '◐', label: 'Neutral', textClass: 'text-amber-300' };
  }
  return { symbol: '▲', label: 'Friction', textClass: 'text-rose-300' };
}

export function filterAndSortPlaces(
  places: PlaceRecord[],
  options: {
    query: string;
    category: PlaceCategory | 'All';
    sentimentFilter: 'all' | 'restorative' | 'mixed' | 'tense';
    sortBy: SortOption;
  }
): PlaceRecord[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = places.filter((place) => {
    if (options.category !== 'All' && place.category !== options.category) {
      return false;
    }

    if (options.sentimentFilter !== 'all') {
      const profile = getSentimentProfile(place.metrics.peiScore);
      if (profile.tier !== options.sentimentFilter) {
        return false;
      }
    }

    if (!normalizedQuery) return true;

    const searchableText = [
      place.name,
      place.location,
      place.city,
      place.district,
      place.category,
      ...place.emotions.dominantEmotions.map((emotion) => emotion.label),
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });

  return [...filtered].sort((a, b) => {
    switch (options.sortBy) {
      case 'pei-desc':
        return b.metrics.peiScore - a.metrics.peiScore;
      case 'pei-asc':
        return a.metrics.peiScore - b.metrics.peiScore;
      case 'experiences-desc':
        return b.experienceCount - a.experienceCount;
      case 'name-asc':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });
}

export function computeObservatorySummary(places: PlaceRecord[]): ObservatoryAggregateSummary {
  const count = places.length;
  if (count === 0) {
    return {
      totalPlaces: 0,
      totalExperiences: 0,
      averagePei: 0,
      averagePositivePct: 0,
      averageNeutralPct: 0,
      averageNegativePct: 0,
      topDominantEmotions: [],
      categoryAverages: [],
    };
  }

  let peiSum = 0;
  let posSum = 0;
  let neuSum = 0;
  let negSum = 0;
  let totalExperiences = 0;

  const emotionMap = new Map<string, { count: number; totalIntensity: number }>();

  for (const place of places) {
    peiSum += place.metrics.peiScore;
    posSum += place.emotions.positive;
    neuSum += place.emotions.neutral;
    negSum += place.emotions.negative;
    totalExperiences += place.experienceCount;

    for (const emotion of place.emotions.dominantEmotions) {
      const current = emotionMap.get(emotion.label) ?? { count: 0, totalIntensity: 0 };
      emotionMap.set(emotion.label, {
        count: current.count + 1,
        totalIntensity: current.totalIntensity + emotion.intensity,
      });
    }
  }

  const topDominantEmotions = Array.from(emotionMap.entries())
    .map(([label, stats]) => ({
      label,
      count: stats.count,
      avgIntensity: Math.round(stats.totalIntensity / stats.count),
    }))
    .sort((a, b) => b.avgIntensity - a.avgIntensity)
    .slice(0, 6);

  const categoryAverages = PLACE_CATEGORIES.map((category) => {
    const items = places.filter((p) => p.category === category);
    if (items.length === 0) {
      return {
        category,
        count: 0,
        avgPei: 0,
        positive: 0,
        neutral: 0,
        negative: 0,
      };
    }
    const len = items.length;
    return {
      category,
      count: len,
      avgPei: Math.round(items.reduce((acc, p) => acc + p.metrics.peiScore, 0) / len),
      positive: Math.round(items.reduce((acc, p) => acc + p.emotions.positive, 0) / len),
      neutral: Math.round(items.reduce((acc, p) => acc + p.emotions.neutral, 0) / len),
      negative: Math.round(items.reduce((acc, p) => acc + p.emotions.negative, 0) / len),
    };
  }).filter((row) => row.count > 0);

  return {
    totalPlaces: count,
    totalExperiences,
    averagePei: Math.round(peiSum / count),
    averagePositivePct: Math.round(posSum / count),
    averageNeutralPct: Math.round(neuSum / count),
    averageNegativePct: Math.round(negSum / count),
    topDominantEmotions,
    categoryAverages,
  };
}

/**
 * Future AI/ML pipeline adapter preview:
 * Normalizes UI place telemetry into structured feature vectors for downstream
 * sentiment inference or clustering endpoints.
 */
export function buildMlPipelinePayload(place: PlaceRecord) {
  return {
    placeId: place.id,
    schemaVersion: place.mlFeatures.modelReadyVersion,
    coordinates: place.coordinates,
    features: {
      peiComposite: place.metrics.peiScore,
      valence: place.mlFeatures.valenceScore,
      arousal: place.mlFeatures.arousalScore,
      spatialFriction: place.mlFeatures.spatialFrictionIndex,
      accessibilityNorm: Number((place.metrics.accessibilityRating / 5).toFixed(2)),
      infrastructureNorm: Number((place.metrics.infrastructureRating / 5).toFixed(2)),
      navigationNorm: Number((place.metrics.navigationRating / 5).toFixed(2)),
    },
    sampleSize: place.experienceCount,
    isDemonstrationSample: place.isDemonstrationData,
  };
}
