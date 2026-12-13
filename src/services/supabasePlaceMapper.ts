import { EmotionCategory, PlaceCategory, PlaceRecord } from '../types/place';
import { DatabasePlace } from '../types/supabase';

const SUPABASE_WIKI_TITLES: Record<string, string> = {
  bishnupur: 'Bishnupur, Bankura',
  darjeeling: 'Darjeeling',
  digha: 'Digha',
  'jorasanko-thakur-bari': 'Jorasanko Thakur Bari',
  kalimpong: 'Kalimpong',
  mandarmani: 'Mandarmani',
  murshidabad: 'Murshidabad',
  sandakphu: 'Sandakphu',
  sundarbans: 'Sundarbans National Park',
  'victoria-memorial': 'Victoria Memorial, Kolkata',
};

function mapDbCategoryToAtlasCategory(dbCategory: string): PlaceCategory {
  const lower = dbCategory.toLowerCase();
  if (lower.includes('park') || lower.includes('wildlife') || lower.includes('beach') || lower.includes('hill')) {
    return 'Parks';
  }
  if (lower.includes('market')) {
    return 'Markets';
  }
  if (lower.includes('college') || lower.includes('university')) {
    return 'Colleges';
  }
  if (lower.includes('rail') || lower.includes('station')) {
    return 'Railway Stations';
  }
  return 'Public Spaces';
}

function inferEmotionsFromDbPlace(dbPlace: DatabasePlace): {
  primary: EmotionCategory;
  secondary: EmotionCategory;
  weights: Record<EmotionCategory, number>;
  peiScore: number;
} {
  const vibes = (dbPlace.vibes ?? []).map((v) => v.toLowerCase());
  const cat = dbPlace.category.toLowerCase();

  let primary: EmotionCategory = 'Inspiring';
  let secondary: EmotionCategory = 'Peaceful';
  let peiScore = 84;

  if (cat.includes('hill') || vibes.includes('peaceful') || vibes.includes('relaxation')) {
    primary = 'Peaceful';
    secondary = 'Inspiring';
    peiScore = 88;
  } else if (cat.includes('beach')) {
    primary = 'Joyful';
    secondary = 'Peaceful';
    peiScore = 83;
  } else if (cat.includes('adventure') || vibes.includes('trekking')) {
    primary = 'Inspiring';
    secondary = 'Energetic';
    peiScore = 89;
  } else if (cat.includes('wildlife')) {
    primary = 'Inspiring';
    secondary = 'Peaceful';
    peiScore = 87;
  } else if (cat.includes('heritage') || cat.includes('historical') || vibes.includes('history')) {
    primary = 'Nostalgic';
    secondary = 'Inspiring';
    peiScore = 85;
  } else if (cat.includes('architecture')) {
    primary = 'Inspiring';
    secondary = 'Nostalgic';
    peiScore = 89;
  }

  const weights: Record<EmotionCategory, number> = {
    Peaceful: primary === 'Peaceful' ? 90 : secondary === 'Peaceful' ? 78 : 64,
    Energetic: vibes.includes('adventure') || vibes.includes('family') ? 68 : 44,
    Nostalgic: primary === 'Nostalgic' ? 88 : vibes.includes('history') || vibes.includes('heritage') ? 82 : 52,
    Lonely: cat.includes('adventure') || cat.includes('wildlife') ? 46 : 24,
    Joyful: primary === 'Joyful' ? 86 : vibes.includes('nature') || vibes.includes('family') ? 74 : 60,
    Overwhelming: cat.includes('beach') ? 18 : 12,
    Inspiring: primary === 'Inspiring' ? 91 : secondary === 'Inspiring' ? 83 : 72,
  };

  return { primary, secondary, weights, peiScore };
}

export function mapDatabasePlaceToPlaceRecord(dbPlace: DatabasePlace): PlaceRecord {
  const { primary, secondary, weights, peiScore } = inferEmotionsFromDbPlace(dbPlace);
  const vibes = dbPlace.vibes ?? [];
  const description =
    dbPlace.description?.trim() ||
    `${dbPlace.name} in ${dbPlace.city}, ${dbPlace.state ?? 'West Bengal'}.`;

  const lat = typeof dbPlace.latitude === 'number' ? dbPlace.latitude : 22.5726;
  const lng = typeof dbPlace.longitude === 'number' ? dbPlace.longitude : 88.3639;

  return {
    id: dbPlace.id,
    slug: dbPlace.slug,
    name: dbPlace.name,
    location: dbPlace.address || `${dbPlace.city}, ${dbPlace.state ?? 'West Bengal'}`,
    city: dbPlace.city,
    district: dbPlace.city,
    category: mapDbCategoryToAtlasCategory(dbPlace.category),
    supabasePlaceId: dbPlace.id,
    supabaseCategory: dbPlace.category,
    vibes,
    priceRange: dbPlace.price_range,
    primaryEmotion: primary,
    secondaryEmotion: secondary,
    emotionWeights: weights,
    relatedImpressions: vibes.length > 0 ? vibes : [dbPlace.category, dbPlace.city],
    coordinates: { lat, lng },
    overview: description,
    physicalIdentity: `${dbPlace.category} destination located at ${dbPlace.address || dbPlace.city}, ${dbPlace.state ?? 'West Bengal'}.`,
    emotionalIdentity: description,
    metrics: {
      peiScore,
      accessibilityRating: 4.1,
      infrastructureRating: 4.2,
      navigationRating: 4.2,
      sensoryComfort: 4.4,
      safetyPerception: 4.5,
    },
    emotions: {
      positive: 78,
      neutral: 16,
      negative: 6,
      dominantEmotions: [
        { label: primary, intensity: weights[primary], sentiment: 'positive' },
        { label: secondary, intensity: weights[secondary], sentiment: 'positive' },
        { label: 'Joyful', intensity: weights.Joyful, sentiment: 'positive' },
        { label: 'Overwhelming', intensity: weights.Overwhelming, sentiment: 'negative' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 84, neutral: 13, negative: 3, pei: peiScore + 3 },
      { period: 'Midday', positive: 72, neutral: 20, negative: 8, pei: peiScore - 4 },
      { period: 'Evening', positive: 81, neutral: 14, negative: 5, pei: peiScore + 2 },
      { period: 'Night', positive: 74, neutral: 19, negative: 7, pei: peiScore - 2 },
    ],
    navigationExperienceSummary: `Live destination record retrieved from Ethospace database (${dbPlace.address || dbPlace.city}).`,
    communityFeedbackSummary: description,
    observations: [
      {
        id: `sb-obs-${dbPlace.slug}`,
        visitorProfile: 'Ethospace Atlas Record',
        context: `${dbPlace.category} · ${dbPlace.city}`,
        sentiment: 'positive',
        emotion: primary,
        excerpt: description,
        timeWindow: 'Verified Destination',
      },
    ],
    experienceCount: 180,
    isDemonstrationData: false,
    mlFeatures: {
      valenceScore: 0.82,
      arousalScore: 0.42,
      spatialFrictionIndex: 0.18,
      modelReadyVersion: 'etho-schema-v2',
    },
    wikiTitle: SUPABASE_WIKI_TITLES[dbPlace.slug],
  };
}

function normalizeMatchKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Merges live Supabase destinations with the static West Bengal atlas records.
 * Matching landmarks (e.g., Victoria Memorial) receive their live Supabase place_id
 * so their Supabase place_photos load automatically without duplicating cards.
 */
export function mergeSupabasePlacesWithAtlas(
  atlasPlaces: PlaceRecord[],
  dbPlaces: DatabasePlace[]
): PlaceRecord[] {
  if (dbPlaces.length === 0) return atlasPlaces;

  const matchedDbIds = new Set<string>();

  const enrichedAtlas = atlasPlaces.map((atlas) => {
    const atlasKey = normalizeMatchKey(atlas.name);
    const atlasSlugKey = normalizeMatchKey(atlas.slug);

    const matchedDb = dbPlaces.find((db) => {
      const dbNameKey = normalizeMatchKey(db.name);
      const dbSlugKey = normalizeMatchKey(db.slug);
      return (
        dbSlugKey === atlasSlugKey ||
        dbNameKey === atlasKey ||
        (dbSlugKey === 'victoriamemorial' && atlasSlugKey === 'victoriamemorialgrounds')
      );
    });

    if (!matchedDb) return atlas;
    matchedDbIds.add(matchedDb.id);

    return {
      ...atlas,
      supabasePlaceId: matchedDb.id,
      supabaseCategory: matchedDb.category,
      vibes: matchedDb.vibes ?? atlas.vibes,
      priceRange: matchedDb.price_range ?? atlas.priceRange,
    };
  });

  const additionalDbPlaces = dbPlaces
    .filter((db) => !matchedDbIds.has(db.id))
    .map(mapDatabasePlaceToPlaceRecord);

  return [...additionalDbPlaces, ...enrichedAtlas];
}
