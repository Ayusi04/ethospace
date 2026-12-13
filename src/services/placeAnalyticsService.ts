import { EMOTION_CATEGORIES, EMOTION_META_MAP, PLACE_CATEGORIES } from '../data/westBengalPlaces';
import {
  CommunityObservation,
  EmotionCategory,
  ExperienceSubmissionInput,
  ObservatoryAggregateSummary,
  PlaceCategory,
  PlaceRecord,
  SentimentProfile,
  SentimentTier,
  SortOption,
} from '../types/place';

const STORAGE_KEY = 'ethospace_community_contributions_v1';

export interface StoredContribution {
  placeId: string;
  observation: CommunityObservation;
  emotion: EmotionCategory;
}

export function getSentimentProfile(peiScore: number): SentimentProfile {
  if (peiScore >= 75) {
    return {
      tier: 'restorative',
      label: 'Positive & Restorative',
      symbol: '●',
      textClass: 'text-[#D8FF4B]',
      accentHex: '#D8FF4B',
      borderClass: 'border-[#D8FF4B]/35',
      markerClass: 'etho-marker--peaceful',
      description: 'Predominantly calm, welcoming, and emotionally restorative.',
    };
  }
  if (peiScore >= 55) {
    return {
      tier: 'mixed',
      label: 'Mixed & Dynamic',
      symbol: '◐',
      textClass: 'text-[#C6B7E2]',
      accentHex: '#C6B7E2',
      borderClass: 'border-[#C6B7E2]/35',
      markerClass: 'etho-marker--nostalgic',
      description: 'Energetic and culturally vivid with noticeable spatial friction.',
    };
  }
  return {
    tier: 'tense',
    label: 'High Sensory Load',
    symbol: '▲',
    textClass: 'text-[#F09B8C]',
    accentHex: '#F09B8C',
    borderClass: 'border-[#F09B8C]/35',
    markerClass: 'etho-marker--overwhelming',
    description: 'Elevated crowding, navigational complexity, or sensory strain.',
  };
}

export function emotionToSentimentTier(emotion: EmotionCategory): SentimentTier {
  switch (emotion) {
    case 'Peaceful':
    case 'Joyful':
    case 'Inspiring':
    case 'Nostalgic':
      return 'positive';
    case 'Energetic':
    case 'Lonely':
      return 'neutral';
    case 'Overwhelming':
      return 'negative';
  }
}

export function getObservationBadgeStyle(sentiment: SentimentTier): {
  symbol: string;
  label: string;
  textClass: string;
} {
  if (sentiment === 'positive') {
    return { symbol: '●', label: 'Resonant', textClass: 'text-[#D8FF4B]' };
  }
  if (sentiment === 'neutral') {
    return { symbol: '◐', label: 'Reflective', textClass: 'text-[#C6B7E2]' };
  }
  return { symbol: '▲', label: 'Sensory Load', textClass: 'text-[#F09B8C]' };
}

export function loadStoredContributions(): StoredContribution[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredContribution[]) : [];
  } catch {
    return [];
  }
}

export function saveContributionToStorage(input: ExperienceSubmissionInput): StoredContribution {
  const now = new Date();
  const timeWindow = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const sentiment = emotionToSentimentTier(input.emotion);
  const cleanedReflection = input.reflection.trim();

  const contribution: StoredContribution = {
    placeId: input.placeId,
    emotion: input.emotion,
    observation: {
      id: `user-obs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      visitorProfile: 'Community Contributor',
      context: `Voluntary ${input.emotion} reflection`,
      sentiment,
      emotion: input.emotion,
      excerpt:
        cleanedReflection.length > 0
          ? cleanedReflection
          : `Marked this place as feeling ${input.emotion.toLowerCase()}.`,
      timeWindow: `${timeWindow} Local`,
      isUserSubmitted: true,
    },
  };

  try {
    const existing = loadStoredContributions();
    const updated = [contribution, ...existing].slice(0, 80);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Fail gracefully if localStorage is restricted
  }

  return contribution;
}

export function mergeContributionsIntoPlaces(
  basePlaces: PlaceRecord[],
  contributions: StoredContribution[]
): PlaceRecord[] {
  if (contributions.length === 0) return basePlaces;

  return basePlaces.map((place) => {
    const matching = contributions.filter((c) => c.placeId === place.id);
    if (matching.length === 0) return place;

    const updatedWeights = { ...place.emotionWeights };
    let posBoost = 0;
    let neuBoost = 0;
    let negBoost = 0;

    matching.forEach((item) => {
      updatedWeights[item.emotion] = Math.min(100, (updatedWeights[item.emotion] ?? 30) + 4);
      const tier = emotionToSentimentTier(item.emotion);
      if (tier === 'positive') posBoost += 1;
      else if (tier === 'neutral') neuBoost += 1;
      else negBoost += 1;
    });

    const totalBase = 100;
    const rawPos = place.emotions.positive + posBoost * 2;
    const rawNeu = place.emotions.neutral + neuBoost * 2;
    const rawNeg = place.emotions.negative + negBoost * 2;
    const sum = rawPos + rawNeu + rawNeg || totalBase;

    const positive = Math.round((rawPos / sum) * 100);
    const neutral = Math.round((rawNeu / sum) * 100);
    const negative = Math.max(0, 100 - positive - neutral);

    const sortedEmotions = (Object.entries(updatedWeights) as [EmotionCategory, number][])
      .sort((a, b) => b[1] - a[1]);

    return {
      ...place,
      primaryEmotion: sortedEmotions[0][0],
      secondaryEmotion: sortedEmotions[1][0],
      emotionWeights: updatedWeights,
      experienceCount: place.experienceCount + matching.length,
      observations: [
        ...matching.map((m) => m.observation),
        ...place.observations,
      ],
      emotions: {
        positive,
        neutral,
        negative,
        dominantEmotions: sortedEmotions.slice(0, 4).map(([label, intensity]) => ({
          label,
          intensity,
          sentiment: emotionToSentimentTier(label),
        })),
      },
    };
  });
}

export function filterAndSortPlaces(
  places: PlaceRecord[],
  options: {
    query: string;
    category: PlaceCategory | 'All';
    emotionCategory: EmotionCategory | 'All';
    sentimentFilter: 'all' | 'restorative' | 'mixed' | 'tense';
    sortBy: SortOption;
  }
): PlaceRecord[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = places.filter((place) => {
    if (options.category !== 'All' && place.category !== options.category) {
      return false;
    }

    if (options.emotionCategory !== 'All') {
      const target = options.emotionCategory;
      const matchesEmotion =
        place.primaryEmotion === target ||
        place.secondaryEmotion === target ||
        (place.emotionWeights[target] ?? 0) >= 65;
      if (!matchesEmotion) return false;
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
      place.supabaseCategory ?? '',
      ...(place.vibes ?? []),
      place.primaryEmotion,
      place.secondaryEmotion,
      ...place.relatedImpressions,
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
      emotionCategoryTotals: EMOTION_CATEGORIES.map((meta) => ({
        emotion: meta.id,
        intensity: 0,
        placeCount: 0,
        hex: meta.hex,
        glyph: meta.glyph,
      })),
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

  const emotionCategoryTotals = EMOTION_CATEGORIES.map((meta) => {
    const totalWeight = places.reduce(
      (sum, p) => sum + (p.emotionWeights[meta.id] ?? 0),
      0
    );
    const placeCount = places.filter(
      (p) =>
        p.primaryEmotion === meta.id ||
        p.secondaryEmotion === meta.id ||
        (p.emotionWeights[meta.id] ?? 0) >= 65
    ).length;

    return {
      emotion: meta.id,
      intensity: Math.round(totalWeight / count),
      placeCount,
      hex: meta.hex,
      glyph: meta.glyph,
    };
  });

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
    emotionCategoryTotals,
    categoryAverages,
  };
}

export function getPlaceEmotionMeta(emotion: EmotionCategory) {
  return EMOTION_META_MAP[emotion];
}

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
