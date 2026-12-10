import {
  EmotionCategory,
  EmotionCategoryMeta,
  PlaceCategory,
  PlaceRecord,
} from '../types/place';

export const PLACE_CATEGORIES: PlaceCategory[] = [
  'Colleges',
  'Parks',
  'Railway Stations',
  'Public Spaces',
  'Markets',
];

export const EMOTION_CATEGORIES: EmotionCategoryMeta[] = [
  {
    id: 'Peaceful',
    label: 'Peaceful',
    glyph: '◯',
    hex: '#5CE1E6',
    markerClass: 'etho-marker--peaceful',
    atmosphereBg: 'rgba(92, 225, 230, 0.10)',
    description: 'Unhurried stillness, acoustic shelter, and gentle breathing room.',
  },
  {
    id: 'Energetic',
    label: 'Energetic',
    glyph: '◈',
    hex: '#FF6B6B',
    markerClass: 'etho-marker--energetic',
    atmosphereBg: 'rgba(255, 107, 107, 0.10)',
    description: 'Vibrant human motion, dialogue, and lively social pulse.',
  },
  {
    id: 'Nostalgic',
    label: 'Nostalgic',
    glyph: '◇',
    hex: '#F2C57C',
    markerClass: 'etho-marker--nostalgic',
    atmosphereBg: 'rgba(242, 197, 124, 0.10)',
    description: 'Layered collective memory, heritage textures, and quiet familiarity.',
  },
  {
    id: 'Lonely',
    label: 'Lonely',
    glyph: '◌',
    hex: '#B8B2D8',
    markerClass: 'etho-marker--lonely',
    atmosphereBg: 'rgba(184, 178, 216, 0.10)',
    description: 'Solitary moments inside vast architecture or fleeting transit crowds.',
  },
  {
    id: 'Joyful',
    label: 'Joyful',
    glyph: '✦',
    hex: '#6EE7B7',
    markerClass: 'etho-marker--joyful',
    atmosphereBg: 'rgba(110, 231, 183, 0.10)',
    description: 'Shared warmth, open lawns, and celebratory public gathering.',
  },
  {
    id: 'Overwhelming',
    label: 'Overwhelming',
    glyph: '▲',
    hex: '#FB7185',
    markerClass: 'etho-marker--overwhelming',
    atmosphereBg: 'rgba(251, 113, 133, 0.10)',
    description: 'Dense crowding, overlapping soundscapes, and navigational urgency.',
  },
  {
    id: 'Inspiring',
    label: 'Inspiring',
    glyph: '✧',
    hex: '#93C5FD',
    markerClass: 'etho-marker--inspiring',
    atmosphereBg: 'rgba(147, 197, 253, 0.10)',
    description: 'Curiosity, architectural awe, and spacious mental clarity.',
  },
];

export const EMOTION_META_MAP: Record<EmotionCategory, EmotionCategoryMeta> =
  EMOTION_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<EmotionCategory, EmotionCategoryMeta>
  );

export const WEST_BENGAL_PLACES: PlaceRecord[] = [
  {
    id: 'wb-presidency-university',
    slug: 'presidency-university',
    name: 'Presidency University',
    location: '86/1 College Street',
    city: 'Kolkata',
    district: 'Kolkata',
    category: 'Colleges',
    primaryEmotion: 'Inspiring',
    secondaryEmotion: 'Nostalgic',
    emotionWeights: {
      Peaceful: 58,
      Energetic: 44,
      Nostalgic: 82,
      Lonely: 24,
      Joyful: 52,
      Overwhelming: 28,
      Inspiring: 89,
    },
    relatedImpressions: [
      'Portico acoustics',
      'Weathered red brick',
      'Intellectual dialogue',
      'Afternoon courtyard shade',
    ],
    coordinates: { lat: 22.5764, lng: 88.3636 },
    overview:
      'Historic academic quadrangle framed by porticoes, red-brick corridors, and neighboring second-hand bookstalls along College Street.',
    physicalIdentity:
      'Heritage colonnaded campus buildings with shaded courtyards and high pedestrian density outside the main gate.',
    emotionalIdentity:
      'Deep intellectual curiosity and pride anchored in quiet courtyard moments, contrasted with hurried street-edge noise.',
    metrics: {
      peiScore: 81,
      accessibilityRating: 3.6,
      infrastructureRating: 4.1,
      navigationRating: 4.0,
      sensoryComfort: 3.9,
      safetyPerception: 4.4,
    },
    emotions: {
      positive: 68,
      neutral: 23,
      negative: 9,
      dominantEmotions: [
        { label: 'Inspiring', intensity: 89, sentiment: 'positive' },
        { label: 'Nostalgic', intensity: 82, sentiment: 'positive' },
        { label: 'Peaceful', intensity: 58, sentiment: 'neutral' },
        { label: 'Overwhelming', intensity: 28, sentiment: 'negative' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 74, neutral: 20, negative: 6, pei: 84 },
      { period: 'Midday', positive: 64, neutral: 25, negative: 11, pei: 78 },
      { period: 'Evening', positive: 72, neutral: 21, negative: 7, pei: 83 },
      { period: 'Night', positive: 58, neutral: 30, negative: 12, pei: 74 },
    ],
    navigationExperienceSummary:
      'Interior courtyard paths are intuitive with legible building blocks; street-side entry requires navigating dense tram and pedestrian crossings.',
    communityFeedbackSummary:
      'Visitors and students consistently describe a sense of continuity and calm once stepping past the main gate, though heritage staircases limit step-free access in older wings.',
    observations: [
      {
        id: 'obs-pres-1',
        visitorProfile: 'Postgraduate Student',
        context: 'Afternoon courtyard study',
        sentiment: 'positive',
        emotion: 'Inspiring',
        excerpt:
          'Stepping inside from College Street feels like entering an acoustic shelter where conversation slows down naturally.',
        timeWindow: '14:30 IST',
      },
      {
        id: 'obs-pres-2',
        visitorProfile: 'First-Time Visitor',
        context: 'Department office wayfinding',
        sentiment: 'neutral',
        emotion: 'Nostalgic',
        excerpt:
          'Main lawn signage is clear, though locating upper-floor seminar rooms in the older annex takes a quick inquiry.',
        timeWindow: '11:15 IST',
      },
      {
        id: 'obs-pres-3',
        visitorProfile: 'Evening Commuter',
        context: 'Gate exit onto College Street',
        sentiment: 'negative',
        emotion: 'Overwhelming',
        excerpt:
          'Sidewalk encroachment near the crossing makes evening dispersal tight for large student groups.',
        timeWindow: '18:10 IST',
      },
    ],
    experienceCount: 342,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.74,
      arousalScore: 0.42,
      spatialFrictionIndex: 0.24,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-jadavpur-university',
    slug: 'jadavpur-university',
    name: 'Jadavpur University (Main Campus)',
    location: 'Raja S.C. Mallick Road, Jadavpur',
    city: 'Kolkata',
    district: 'Kolkata',
    category: 'Colleges',
    primaryEmotion: 'Energetic',
    secondaryEmotion: 'Inspiring',
    emotionWeights: {
      Peaceful: 54,
      Energetic: 88,
      Nostalgic: 66,
      Lonely: 18,
      Joyful: 79,
      Overwhelming: 24,
      Inspiring: 84,
    },
    relatedImpressions: [
      'Open-air amphitheater',
      'Evening guitar circles',
      'Rain-tree canopy',
      'Collaborative warmth',
    ],
    coordinates: { lat: 22.4989, lng: 88.3714 },
    overview:
      'Tree-lined urban campus celebrated for open-air amphitheater gatherings, student dialogue, and accessible pedestrian walkways.',
    physicalIdentity:
      'Expansive green lawns interspersed with mid-century academic blocks, shaded benches, and multi-gate neighbourhood connections.',
    emotionalIdentity:
      'Open, expressive, and socially warm—experienced by students and locals as a rare urban commons for unhurried conversation.',
    metrics: {
      peiScore: 84,
      accessibilityRating: 4.0,
      infrastructureRating: 4.0,
      navigationRating: 3.9,
      sensoryComfort: 4.2,
      safetyPerception: 4.5,
    },
    emotions: {
      positive: 73,
      neutral: 19,
      negative: 8,
      dominantEmotions: [
        { label: 'Energetic', intensity: 88, sentiment: 'positive' },
        { label: 'Inspiring', intensity: 84, sentiment: 'positive' },
        { label: 'Joyful', intensity: 79, sentiment: 'positive' },
        { label: 'Overwhelming', intensity: 24, sentiment: 'negative' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 76, neutral: 18, negative: 6, pei: 85 },
      { period: 'Midday', positive: 69, neutral: 22, negative: 9, pei: 81 },
      { period: 'Evening', positive: 78, neutral: 16, negative: 6, pei: 87 },
      { period: 'Night', positive: 66, neutral: 23, negative: 11, pei: 79 },
    ],
    navigationExperienceSummary:
      'Level paved lanes connect most major faculties cleanly; multiple numbered gates can confuse first-time guests arriving by bus.',
    communityFeedbackSummary:
      'Strong sense of belonging and creative vitality across the open-air spaces; afternoon traffic near Gate 4 introduces brief auditory strain.',
    observations: [
      {
        id: 'obs-ju-1',
        visitorProfile: 'Undergraduate Researcher',
        context: 'Open Air Theatre dusk',
        sentiment: 'positive',
        emotion: 'Energetic',
        excerpt:
          'Tree canopy and informal seating turn late afternoons into a welcoming, low-pressure community hub.',
        timeWindow: '17:20 IST',
      },
      {
        id: 'obs-ju-2',
        visitorProfile: 'Visiting Lecturer',
        context: 'Gate 2 arrival',
        sentiment: 'neutral',
        emotion: 'Peaceful',
        excerpt:
          'Campus map boards near the entrance are helpful, though shaded footpaths branch quickly between science blocks.',
        timeWindow: '10:05 IST',
      },
    ],
    experienceCount: 418,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.79,
      arousalScore: 0.56,
      spatialFrictionIndex: 0.21,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-visva-bharati',
    slug: 'visva-bharati-santiniketan',
    name: 'Visva-Bharati Campus',
    location: 'Santiniketan, Bolpur',
    city: 'Santiniketan',
    district: 'Birbhum',
    category: 'Colleges',
    primaryEmotion: 'Peaceful',
    secondaryEmotion: 'Inspiring',
    emotionWeights: {
      Peaceful: 93,
      Energetic: 34,
      Nostalgic: 81,
      Lonely: 29,
      Joyful: 75,
      Overwhelming: 10,
      Inspiring: 90,
    },
    relatedImpressions: [
      'Red laterite trails',
      'Banyan shade classes',
      'Terracotta reliefs',
      'Slow bicycle bells',
    ],
    coordinates: { lat: 23.6788, lng: 87.6851 },
    overview:
      'Open-air educational sanctuary rooted in red-laterite pathways, banyan-shaded outdoor classrooms, and sculptural murals.',
    physicalIdentity:
      'Low-rise terracotta-toned pavilions integrated into open groves with minimal boundary walls and bicycle-friendly lanes.',
    emotionalIdentity:
      'Profound stillness, unhurried wonder, and harmony between architecture, foliage, and human pace.',
    metrics: {
      peiScore: 91,
      accessibilityRating: 4.2,
      infrastructureRating: 3.9,
      navigationRating: 4.1,
      sensoryComfort: 4.8,
      safetyPerception: 4.7,
    },
    emotions: {
      positive: 83,
      neutral: 13,
      negative: 4,
      dominantEmotions: [
        { label: 'Peaceful', intensity: 93, sentiment: 'positive' },
        { label: 'Inspiring', intensity: 90, sentiment: 'positive' },
        { label: 'Nostalgic', intensity: 81, sentiment: 'positive' },
        { label: 'Lonely', intensity: 29, sentiment: 'neutral' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 89, neutral: 9, negative: 2, pei: 94 },
      { period: 'Midday', positive: 76, neutral: 18, negative: 6, pei: 87 },
      { period: 'Evening', positive: 86, neutral: 11, negative: 3, pei: 92 },
      { period: 'Night', positive: 78, neutral: 16, negative: 6, pei: 88 },
    ],
    navigationExperienceSummary:
      'Flat terrain and wide shaded paths support effortless walking and cycling; directional stones blend naturally into the landscape.',
    communityFeedbackSummary:
      'Celebrated for restorative sensory quietness and emotional clarity, with seasonal midday heat being the main physical friction point.',
    observations: [
      {
        id: 'obs-vb-1',
        visitorProfile: 'Design Fellow',
        context: 'Morning walk past Kala Bhavana',
        sentiment: 'positive',
        emotion: 'Peaceful',
        excerpt:
          'Holding classes beneath mature trees alters posture and attention—everyone moves with noticeably calmer rhythm.',
        timeWindow: '08:15 IST',
      },
      {
        id: 'obs-vb-2',
        visitorProfile: 'Weekend Traveller',
        context: 'Midday laterite trail',
        sentiment: 'neutral',
        emotion: 'Nostalgic',
        excerpt:
          'Deep shade pockets feel cool, though exposed stretches between heritage buildings warm up quickly after noon.',
        timeWindow: '13:30 IST',
      },
    ],
    experienceCount: 289,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.89,
      arousalScore: 0.28,
      spatialFrictionIndex: 0.14,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-rabindra-sarobar',
    slug: 'rabindra-sarobar-lake',
    name: 'Rabindra Sarobar Lake & Park',
    location: 'Southern Avenue, Lake Gardens',
    city: 'Kolkata',
    district: 'Kolkata',
    category: 'Parks',
    primaryEmotion: 'Peaceful',
    secondaryEmotion: 'Nostalgic',
    emotionWeights: {
      Peaceful: 91,
      Energetic: 42,
      Nostalgic: 76,
      Lonely: 35,
      Joyful: 69,
      Overwhelming: 12,
      Inspiring: 72,
    },
    relatedImpressions: [
      'Dawn water reflections',
      'Rowing oars cadence',
      'Shaded stone benches',
      'Birdsong canopy',
    ],
    coordinates: { lat: 22.5122, lng: 88.3561 },
    overview:
      'Urban waterbody and tree-canopied walking circuit serving generations of morning walkers, rowers, and quiet observers.',
    physicalIdentity:
      'Continuous lakeside promenade, dense banyan and rain-tree canopy, stone benches, and paved jogging tracks.',
    emotionalIdentity:
      'Grounding, restorative, and rhythmically calm—an emotional counterweight to South Kolkata’s dense arterial streets.',
    metrics: {
      peiScore: 88,
      accessibilityRating: 4.3,
      infrastructureRating: 4.2,
      navigationRating: 4.5,
      sensoryComfort: 4.7,
      safetyPerception: 4.4,
    },
    emotions: {
      positive: 79,
      neutral: 16,
      negative: 5,
      dominantEmotions: [
        { label: 'Peaceful', intensity: 91, sentiment: 'positive' },
        { label: 'Nostalgic', intensity: 76, sentiment: 'positive' },
        { label: 'Inspiring', intensity: 72, sentiment: 'neutral' },
        { label: 'Lonely', intensity: 35, sentiment: 'neutral' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 88, neutral: 9, negative: 3, pei: 93 },
      { period: 'Midday', positive: 71, neutral: 22, negative: 7, pei: 82 },
      { period: 'Evening', positive: 82, neutral: 13, negative: 5, pei: 89 },
      { period: 'Night', positive: 64, neutral: 24, negative: 12, pei: 76 },
    ],
    navigationExperienceSummary:
      'Looping waterside paths with clear entry gates along Southern Avenue allow effortless orientation with minimal cognitive load.',
    communityFeedbackSummary:
      'Morning and sunset visitors report high emotional relief and social warmth; uneven root-lifted pavers appear in isolated older segments.',
    observations: [
      {
        id: 'obs-rs-1',
        visitorProfile: 'Daily Walker',
        context: '06:30 lakeside loop',
        sentiment: 'positive',
        emotion: 'Peaceful',
        excerpt:
          'Reflections on the water and steady birdcall create an immediate drop in mental fatigue within five minutes of entering.',
        timeWindow: '06:40 IST',
      },
      {
        id: 'obs-rs-2',
        visitorProfile: 'Wheelchair User',
        context: 'Southern Gate approach',
        sentiment: 'neutral',
        emotion: 'Lonely',
        excerpt:
          'Primary perimeter track is smooth and wide, though two secondary footbridges remain steep without ramp assists.',
        timeWindow: '16:45 IST',
      },
    ],
    experienceCount: 512,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.85,
      arousalScore: 0.25,
      spatialFrictionIndex: 0.17,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-eco-park',
    slug: 'eco-park-new-town',
    name: 'Eco Park (Prakriti Tirtha)',
    location: 'Major Arterial Road, New Town',
    city: 'New Town',
    district: 'North 24 Parganas',
    category: 'Parks',
    primaryEmotion: 'Joyful',
    secondaryEmotion: 'Peaceful',
    emotionWeights: {
      Peaceful: 74,
      Energetic: 66,
      Nostalgic: 38,
      Lonely: 22,
      Joyful: 88,
      Overwhelming: 21,
      Inspiring: 76,
    },
    relatedImpressions: [
      'Open horizon breeze',
      'Boardwalk sunset',
      'Family cycling lanes',
      'Wide barrier-free lawns',
    ],
    coordinates: { lat: 22.6025, lng: 88.4671 },
    overview:
      'Vast contemporary ecological park arranged around an expansive central lake with themed gardens, boardwalks, and cycling tracks.',
    physicalIdentity:
      'Wide barrier-free avenues, modern signage, shaded pavilions, and long-horizon lakeside vistas.',
    emotionalIdentity:
      'Expansive, uplifting, and family-friendly—delivering breathing room and openness, moderated by walking distances in peak sun.',
    metrics: {
      peiScore: 83,
      accessibilityRating: 4.6,
      infrastructureRating: 4.5,
      navigationRating: 4.2,
      sensoryComfort: 4.1,
      safetyPerception: 4.6,
    },
    emotions: {
      positive: 74,
      neutral: 18,
      negative: 8,
      dominantEmotions: [
        { label: 'Joyful', intensity: 88, sentiment: 'positive' },
        { label: 'Inspiring', intensity: 76, sentiment: 'positive' },
        { label: 'Peaceful', intensity: 74, sentiment: 'positive' },
        { label: 'Overwhelming', intensity: 21, sentiment: 'negative' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 79, neutral: 16, negative: 5, pei: 86 },
      { period: 'Midday', positive: 58, neutral: 27, negative: 15, pei: 73 },
      { period: 'Evening', positive: 84, neutral: 12, negative: 4, pei: 90 },
      { period: 'Night', positive: 72, neutral: 20, negative: 8, pei: 82 },
    ],
    navigationExperienceSummary:
      'Smooth paved ramps, clear gate numbers, and internal shuttle carts make the 480-acre footprint approachable for elderly and mobility-aid visitors.',
    communityFeedbackSummary:
      'Praised for clean restrooms, accessible pathways, and evening breeze; weekend ticket queues and mid-afternoon sun exposure lower comfort scores.',
    observations: [
      {
        id: 'obs-ep-1',
        visitorProfile: 'Parent with Stroller',
        context: 'Gate 2 lakeside promenade',
        sentiment: 'positive',
        emotion: 'Joyful',
        excerpt:
          'Gentle curb cuts and wide paths mean you never have to worry about crowding or awkward detours.',
        timeWindow: '17:05 IST',
      },
      {
        id: 'obs-ep-2',
        visitorProfile: 'Solo Cyclist',
        context: 'Midday outer loop',
        sentiment: 'neutral',
        emotion: 'Peaceful',
        excerpt:
          'Great spatial legibility, though shade structures are sparse along the western connector stretch.',
        timeWindow: '12:50 IST',
      },
    ],
    experienceCount: 467,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.77,
      arousalScore: 0.48,
      spatialFrictionIndex: 0.19,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-howrah-junction',
    slug: 'howrah-junction',
    name: 'Howrah Junction Railway Station',
    location: 'Station Road, Howrah',
    city: 'Howrah',
    district: 'Howrah',
    category: 'Railway Stations',
    primaryEmotion: 'Overwhelming',
    secondaryEmotion: 'Energetic',
    emotionWeights: {
      Peaceful: 14,
      Energetic: 82,
      Nostalgic: 59,
      Lonely: 56,
      Joyful: 28,
      Overwhelming: 89,
      Inspiring: 44,
    },
    relatedImpressions: [
      'Echoing clock hall',
      'Urgent platform chimes',
      'Poignant departures',
      'Hooghly bridge threshold',
    ],
    coordinates: { lat: 22.5839, lng: 88.3426 },
    overview:
      'India’s busiest heritage rail terminus connecting suburban commuters and long-distance travellers across twenty-three platforms.',
    physicalIdentity:
      'Monumental red-brick facade opening onto high-volume concourses, elevated footbridges, cab stands, and riverfront ferry piers.',
    emotionalIdentity:
      'Charged, urgent, and deeply human—marked by poignant farewells and high sensory intensity during peak commuter waves.',
    metrics: {
      peiScore: 49,
      accessibilityRating: 3.1,
      infrastructureRating: 3.5,
      navigationRating: 2.8,
      sensoryComfort: 2.2,
      safetyPerception: 3.4,
    },
    emotions: {
      positive: 27,
      neutral: 31,
      negative: 42,
      dominantEmotions: [
        { label: 'Overwhelming', intensity: 89, sentiment: 'negative' },
        { label: 'Energetic', intensity: 82, sentiment: 'neutral' },
        { label: 'Nostalgic', intensity: 59, sentiment: 'positive' },
        { label: 'Lonely', intensity: 56, sentiment: 'negative' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 24, neutral: 30, negative: 46, pei: 45 },
      { period: 'Midday', positive: 34, neutral: 35, negative: 31, pei: 55 },
      { period: 'Evening', positive: 21, neutral: 29, negative: 50, pei: 42 },
      { period: 'Night', positive: 31, neutral: 33, negative: 36, pei: 52 },
    ],
    navigationExperienceSummary:
      'Splitting between Old and New Complexes (Platforms 1–15 vs 17–23) frequently disorients unfamiliar travellers under tight transfer windows.',
    communityFeedbackSummary:
      'Metro integration and battery carts ease luggage burden for some, yet overlapping PA announcements, heat, and curb-side cab friction drive elevated stress.',
    observations: [
      {
        id: 'obs-hw-1',
        visitorProfile: 'Outstation Traveller',
        context: 'Old-to-New Complex transfer',
        sentiment: 'negative',
        emotion: 'Overwhelming',
        excerpt:
          'Carrying luggage between platform clusters during evening office rush feels disorienting without clearer overhead color coding.',
        timeWindow: '18:40 IST',
      },
      {
        id: 'obs-hw-2',
        visitorProfile: 'Daily Suburban Commuter',
        context: 'Ferry jetty link',
        sentiment: 'neutral',
        emotion: 'Energetic',
        excerpt:
          'Once you know your platform wing, movement is fast; stepping straight out toward the Hooghly ferry offers instant relief.',
        timeWindow: '09:10 IST',
      },
      {
        id: 'obs-hw-3',
        visitorProfile: 'Heritage Enthusiast',
        context: 'Main concourse clock hall',
        sentiment: 'positive',
        emotion: 'Nostalgic',
        excerpt:
          'Late at night, the sheer scale of the brick arches carries an unmistakable sense of cinematic history.',
        timeWindow: '23:15 IST',
      },
    ],
    experienceCount: 684,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.36,
      arousalScore: 0.89,
      spatialFrictionIndex: 0.68,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-sealdah-station',
    slug: 'sealdah-railway-station',
    name: 'Sealdah Railway Station',
    location: 'Belaghata Road, Sealdah',
    city: 'Kolkata',
    district: 'Kolkata',
    category: 'Railway Stations',
    primaryEmotion: 'Overwhelming',
    secondaryEmotion: 'Lonely',
    emotionWeights: {
      Peaceful: 16,
      Energetic: 79,
      Nostalgic: 41,
      Lonely: 64,
      Joyful: 24,
      Overwhelming: 84,
      Inspiring: 29,
    },
    relatedImpressions: [
      'Suburban rush tide',
      'Cool metro escalators',
      'Solitude inside crowds',
      'Fluorescent concourse',
    ],
    coordinates: { lat: 22.5675, lng: 88.3706 },
    overview:
      'Dense eastern suburban rail hub divided into North, Main, and South terminals feeding central Kolkata’s daily workforce.',
    physicalIdentity:
      'Multi-wing concourse with overhead metro interchange, rapid turnstiles, and high-throughput street portals.',
    emotionalIdentity:
      'Relentlessly brisk and utilitarian—efficiency for seasoned commuters, sensory compression and quiet anonymity for newcomers.',
    metrics: {
      peiScore: 52,
      accessibilityRating: 3.3,
      infrastructureRating: 3.4,
      navigationRating: 3.1,
      sensoryComfort: 2.4,
      safetyPerception: 3.5,
    },
    emotions: {
      positive: 29,
      neutral: 34,
      negative: 37,
      dominantEmotions: [
        { label: 'Overwhelming', intensity: 84, sentiment: 'negative' },
        { label: 'Energetic', intensity: 79, sentiment: 'neutral' },
        { label: 'Lonely', intensity: 64, sentiment: 'neutral' },
        { label: 'Nostalgic', intensity: 41, sentiment: 'positive' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 22, neutral: 32, negative: 46, pei: 44 },
      { period: 'Midday', positive: 36, neutral: 38, negative: 26, pei: 59 },
      { period: 'Evening', positive: 24, neutral: 31, negative: 45, pei: 46 },
      { period: 'Night', positive: 35, neutral: 36, negative: 29, pei: 58 },
    ],
    navigationExperienceSummary:
      'Green Line Metro link beneath the concourse streamlines transfers, though surface exits onto APC Road bottleneck rapidly.',
    communityFeedbackSummary:
      'Commuters value predictable train frequency and direct metro connectivity, while acoustic reverberation and narrow street aprons lower sensory scores.',
    observations: [
      {
        id: 'obs-sd-1',
        visitorProfile: 'Metro-to-Rail Commuter',
        context: 'Underground interchange corridor',
        sentiment: 'positive',
        emotion: 'Energetic',
        excerpt:
          'The air-conditioned metro escalator corridor cuts ten minutes of surface chaos out of my daily transfer.',
        timeWindow: '09:30 IST',
      },
      {
        id: 'obs-sd-2',
        visitorProfile: 'Senior Citizen',
        context: 'South wing concourse',
        sentiment: 'negative',
        emotion: 'Lonely',
        excerpt:
          'Limited quiet seating near the South platforms forces prolonged standing while waiting for delayed locals.',
        timeWindow: '17:55 IST',
      },
    ],
    experienceCount: 539,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.41,
      arousalScore: 0.84,
      spatialFrictionIndex: 0.62,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-kharagpur-station',
    slug: 'kharagpur-junction',
    name: 'Kharagpur Junction Station',
    location: 'Railway Settlement, Kharagpur',
    city: 'Kharagpur',
    district: 'Paschim Medinipur',
    category: 'Railway Stations',
    primaryEmotion: 'Lonely',
    secondaryEmotion: 'Nostalgic',
    emotionWeights: {
      Peaceful: 48,
      Energetic: 45,
      Nostalgic: 71,
      Lonely: 74,
      Joyful: 39,
      Overwhelming: 35,
      Inspiring: 56,
    },
    relatedImpressions: [
      'Endless platform horizon',
      'Late-night chai steam',
      'Distant express horn',
      'Colonial iron trusses',
    ],
    coordinates: { lat: 22.3401, lng: 87.3264 },
    overview:
      'Expansive regional railway junction famous for one of the longest platforms in the world and unhurried intercity pacing.',
    physicalIdentity:
      'Long linear covered platforms, wide colonial-era roof trusses, and broad foot-overbridges spanning multiple tracks.',
    emotionalIdentity:
      'Expectant, contemplative, and spacious—a twilight station where long distances feel tangible.',
    metrics: {
      peiScore: 67,
      accessibilityRating: 3.7,
      infrastructureRating: 3.8,
      navigationRating: 3.9,
      sensoryComfort: 3.4,
      safetyPerception: 4.0,
    },
    emotions: {
      positive: 49,
      neutral: 35,
      negative: 16,
      dominantEmotions: [
        { label: 'Lonely', intensity: 74, sentiment: 'neutral' },
        { label: 'Nostalgic', intensity: 71, sentiment: 'positive' },
        { label: 'Inspiring', intensity: 56, sentiment: 'positive' },
        { label: 'Overwhelming', intensity: 35, sentiment: 'negative' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 53, neutral: 34, negative: 13, pei: 70 },
      { period: 'Midday', positive: 46, neutral: 37, negative: 17, pei: 65 },
      { period: 'Evening', positive: 50, neutral: 33, negative: 17, pei: 68 },
      { period: 'Night', positive: 45, neutral: 36, negative: 19, pei: 64 },
    ],
    navigationExperienceSummary:
      'Straightforward linear platform numbering, though walking between far coach positions on the kilometer-long platform demands stamina.',
    communityFeedbackSummary:
      'Students and intercity passengers appreciate cleaner air and less jostling, noting that coach-position display spacing could be denser.',
    observations: [
      {
        id: 'obs-kgp-1',
        visitorProfile: 'Institute Student',
        context: 'Platform 1 night boarding',
        sentiment: 'positive',
        emotion: 'Lonely',
        excerpt:
          'Standing at the quiet far end of the kilometer-long platform at night feels peaceful and cinematically solitary.',
        timeWindow: '21:40 IST',
      },
      {
        id: 'obs-kgp-2',
        visitorProfile: 'Family Traveller',
        context: 'End-coach walk',
        sentiment: 'neutral',
        emotion: 'Nostalgic',
        excerpt:
          'Trolley porters help, yet walking to coach B12 from the central footbridge takes longer than expected.',
        timeWindow: '15:10 IST',
      },
    ],
    experienceCount: 248,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.61,
      arousalScore: 0.49,
      spatialFrictionIndex: 0.34,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-victoria-memorial',
    slug: 'victoria-memorial-grounds',
    name: 'Victoria Memorial & Maidan Grounds',
    location: '1 Queens Way, Maidan',
    city: 'Kolkata',
    district: 'Kolkata',
    category: 'Public Spaces',
    primaryEmotion: 'Inspiring',
    secondaryEmotion: 'Peaceful',
    emotionWeights: {
      Peaceful: 84,
      Energetic: 49,
      Nostalgic: 80,
      Lonely: 26,
      Joyful: 82,
      Overwhelming: 15,
      Inspiring: 91,
    },
    relatedImpressions: [
      'Dusk Makrana marble',
      'Mirror reflecting pools',
      'Unfolded evening lawns',
      'Civic memory',
    ],
    coordinates: { lat: 22.5448, lng: 88.3426 },
    overview:
      'Luminous white Makrana marble monument surrounded by sixty-four acres of manicured lawns, reflecting pools, and ceremonial avenues.',
    physicalIdentity:
      'Symmetrical gardens, broad gravel and stone promenades, shaded tree clusters, and monumental architectural sightlines.',
    emotionalIdentity:
      'Awe-inspiring, dignified, and celebratory—evoking civic pride and unhurried companionship across generations.',
    metrics: {
      peiScore: 89,
      accessibilityRating: 4.4,
      infrastructureRating: 4.6,
      navigationRating: 4.5,
      sensoryComfort: 4.5,
      safetyPerception: 4.7,
    },
    emotions: {
      positive: 81,
      neutral: 14,
      negative: 5,
      dominantEmotions: [
        { label: 'Inspiring', intensity: 91, sentiment: 'positive' },
        { label: 'Peaceful', intensity: 84, sentiment: 'positive' },
        { label: 'Joyful', intensity: 82, sentiment: 'positive' },
        { label: 'Nostalgic', intensity: 80, sentiment: 'positive' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 86, neutral: 11, negative: 3, pei: 92 },
      { period: 'Midday', positive: 71, neutral: 20, negative: 9, pei: 82 },
      { period: 'Evening', positive: 87, neutral: 10, negative: 3, pei: 93 },
      { period: 'Night', positive: 79, neutral: 16, negative: 5, pei: 88 },
    ],
    navigationExperienceSummary:
      'Clear radial walkways and visible monument landmarks make spatial orientation effortless from every garden quadrant.',
    communityFeedbackSummary:
      'Widely regarded as Kolkata’s emotional anchor for both solitude and celebration; evening illumination amplifies collective warmth.',
    observations: [
      {
        id: 'obs-vm-1',
        visitorProfile: 'Architectural Photographer',
        context: 'Golden hour south lawn',
        sentiment: 'positive',
        emotion: 'Inspiring',
        excerpt:
          'When dusk settles over the marble dome and reflecting pond, conversation across the lawn softens to a gentle hum.',
        timeWindow: '17:50 IST',
      },
      {
        id: 'obs-vm-2',
        visitorProfile: 'Elderly Visitor',
        context: 'North gate garden path',
        sentiment: 'positive',
        emotion: 'Joyful',
        excerpt:
          'Well-maintained ramps and frequent shaded benches let grandparents explore comfortably alongside grandchildren.',
        timeWindow: '08:45 IST',
      },
    ],
    experienceCount: 625,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.87,
      arousalScore: 0.36,
      spatialFrictionIndex: 0.15,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-darjeeling-chowrasta',
    slug: 'darjeeling-chowrasta',
    name: 'Darjeeling Chowrasta (The Mall)',
    location: 'Mall Road, Chauk Bazaar',
    city: 'Darjeeling',
    district: 'Darjeeling',
    category: 'Public Spaces',
    primaryEmotion: 'Joyful',
    secondaryEmotion: 'Peaceful',
    emotionWeights: {
      Peaceful: 86,
      Energetic: 60,
      Nostalgic: 78,
      Lonely: 28,
      Joyful: 89,
      Overwhelming: 11,
      Inspiring: 87,
    },
    relatedImpressions: [
      'Drifting ridge mist',
      'Horn-free plaza',
      'Cedar mountain wind',
      'Shared wooden benches',
    ],
    coordinates: { lat: 27.0439, lng: 88.2663 },
    overview:
      'Pedestrian-only ridge-top promenade and historic town square opening onto sweeping Himalayan valley views.',
    physicalIdentity:
      'Vehicle-free cobbled plaza lined with benches, heritage bookshops, cedar-shaded ridge paths, and open mountain horizons.',
    emotionalIdentity:
      'Exhilarating clarity and communal warmth—people linger effortlessly as mist drifts across the promenade.',
    metrics: {
      peiScore: 90,
      accessibilityRating: 3.5,
      infrastructureRating: 4.1,
      navigationRating: 4.4,
      sensoryComfort: 4.7,
      safetyPerception: 4.8,
    },
    emotions: {
      positive: 82,
      neutral: 14,
      negative: 4,
      dominantEmotions: [
        { label: 'Joyful', intensity: 89, sentiment: 'positive' },
        { label: 'Inspiring', intensity: 87, sentiment: 'positive' },
        { label: 'Peaceful', intensity: 86, sentiment: 'positive' },
        { label: 'Nostalgic', intensity: 78, sentiment: 'positive' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 88, neutral: 10, negative: 2, pei: 93 },
      { period: 'Midday', positive: 80, neutral: 15, negative: 5, pei: 89 },
      { period: 'Evening', positive: 84, neutral: 12, negative: 4, pei: 91 },
      { period: 'Night', positive: 74, neutral: 20, negative: 6, pei: 85 },
    ],
    navigationExperienceSummary:
      'Zero motor traffic creates high pedestrian confidence on the ridge; steep approach roads from lower bazaar demand moderate physical effort.',
    communityFeedbackSummary:
      'Absence of vehicle horns transforms public mood immediately; benches encourage prolonged shared stillness between residents and visitors.',
    observations: [
      {
        id: 'obs-dc-1',
        visitorProfile: 'Local Resident',
        context: 'Morning mist clearing',
        sentiment: 'positive',
        emotion: 'Peaceful',
        excerpt:
          'Without engines or honking, you hear footsteps, wind in the pines, and neighbours greeting each other.',
        timeWindow: '07:30 IST',
      },
      {
        id: 'obs-dc-2',
        visitorProfile: 'Trekking Visitor',
        context: 'Approach climb from Gandhi Road',
        sentiment: 'neutral',
        emotion: 'Inspiring',
        excerpt:
          'Final incline up to the square tests your breath, but the open horizon at the top instantly rewards the climb.',
        timeWindow: '15:40 IST',
      },
    ],
    experienceCount: 394,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.88,
      arousalScore: 0.44,
      spatialFrictionIndex: 0.22,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-new-market',
    slug: 'new-market-kolkata',
    name: 'New Market (Sir Stuart Hogg Market)',
    location: '19 Lindsay Street, Dharmatala',
    city: 'Kolkata',
    district: 'Kolkata',
    category: 'Markets',
    primaryEmotion: 'Energetic',
    secondaryEmotion: 'Overwhelming',
    emotionWeights: {
      Peaceful: 18,
      Energetic: 87,
      Nostalgic: 74,
      Lonely: 22,
      Joyful: 61,
      Overwhelming: 76,
      Inspiring: 46,
    },
    relatedImpressions: [
      'Cardamom & bakery air',
      'Gothic brick arcades',
      'Festive bargain hum',
      'Labyrinthine corridors',
    ],
    coordinates: { lat: 22.5602, lng: 88.3522 },
    overview:
      'Labyrinthine Gothic-brick Victorian arcade housing over two thousand stalls across spices, textiles, bakeries, and seasonal crafts.',
    physicalIdentity:
      'High-roofed heritage brick halls crisscrossed by narrow interior alleys, dense signage, and bustling kerbside lanes.',
    emotionalIdentity:
      'Tactile, nostalgic, and sensory-dense—exhilarating cultural vibrancy paired with spatial disorientation for newcomers.',
    metrics: {
      peiScore: 63,
      accessibilityRating: 2.8,
      infrastructureRating: 3.1,
      navigationRating: 2.6,
      sensoryComfort: 2.9,
      safetyPerception: 3.7,
    },
    emotions: {
      positive: 46,
      neutral: 30,
      negative: 24,
      dominantEmotions: [
        { label: 'Energetic', intensity: 87, sentiment: 'positive' },
        { label: 'Overwhelming', intensity: 76, sentiment: 'negative' },
        { label: 'Nostalgic', intensity: 74, sentiment: 'positive' },
        { label: 'Joyful', intensity: 61, sentiment: 'positive' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 54, neutral: 30, negative: 16, pei: 69 },
      { period: 'Midday', positive: 48, neutral: 31, negative: 21, pei: 65 },
      { period: 'Evening', positive: 41, neutral: 28, negative: 31, pei: 58 },
      { period: 'Night', positive: 43, neutral: 32, negative: 25, pei: 61 },
    ],
    navigationExperienceSummary:
      'Unmarked interior corridor intersections make wayfinding difficult without vendor guidance; narrow thresholds impede wheelchairs.',
    communityFeedbackSummary:
      'Beloved for sensory richness, heritage bakeries, and festive energy, though uneven flooring, heat pockets, and crowd density create friction.',
    observations: [
      {
        id: 'obs-nm-1',
        visitorProfile: 'Culinary Traveller',
        context: 'Bakery & spice aisle',
        sentiment: 'positive',
        emotion: 'Nostalgic',
        excerpt:
          'Aromas of freshly baked fruitcake and cardamom beneath century-old brick arches give the market unmistakable soul.',
        timeWindow: '11:45 IST',
      },
      {
        id: 'obs-nm-2',
        visitorProfile: 'First-Time Shopper',
        context: 'Central textile wing',
        sentiment: 'negative',
        emotion: 'Overwhelming',
        excerpt:
          'Every corridor looks nearly identical once inside; finding the exact exit back toward Lindsay Street took ten minutes.',
        timeWindow: '18:20 IST',
      },
    ],
    experienceCount: 476,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.56,
      arousalScore: 0.79,
      spatialFrictionIndex: 0.58,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
  {
    id: 'wb-college-street-boi-para',
    slug: 'college-street-boi-para',
    name: 'College Street Boi Para',
    location: 'Bankim Chatterjee Street to Mahatma Gandhi Road',
    city: 'Kolkata',
    district: 'Kolkata',
    category: 'Markets',
    primaryEmotion: 'Nostalgic',
    secondaryEmotion: 'Inspiring',
    emotionWeights: {
      Peaceful: 39,
      Energetic: 72,
      Nostalgic: 90,
      Lonely: 25,
      Joyful: 68,
      Overwhelming: 48,
      Inspiring: 83,
    },
    relatedImpressions: [
      'Ink & old paper scent',
      'Coffee House chatter',
      'Tram-bell rhythm',
      'Hand-written book spines',
    ],
    coordinates: { lat: 22.5752, lng: 88.3627 },
    overview:
      'World-renowned open-air book market stretching along historic pavements, iconic coffee houses, and timber-framed publishing houses.',
    physicalIdentity:
      'Continuous pavement bookstalls beneath awnings, tram tracks down the carriageway, and tight pedestrian arcades.',
    emotionalIdentity:
      'Intimately curious, conversational, and affectionate—readers browse shoulder-to-shoulder despite chaotic sidewalk geometry.',
    metrics: {
      peiScore: 76,
      accessibilityRating: 2.9,
      infrastructureRating: 3.3,
      navigationRating: 3.6,
      sensoryComfort: 3.5,
      safetyPerception: 4.2,
    },
    emotions: {
      positive: 63,
      neutral: 25,
      negative: 12,
      dominantEmotions: [
        { label: 'Nostalgic', intensity: 90, sentiment: 'positive' },
        { label: 'Inspiring', intensity: 83, sentiment: 'positive' },
        { label: 'Energetic', intensity: 72, sentiment: 'positive' },
        { label: 'Overwhelming', intensity: 48, sentiment: 'negative' },
      ],
    },
    diurnalPattern: [
      { period: 'Morning', positive: 68, neutral: 23, negative: 9, pei: 79 },
      { period: 'Midday', positive: 60, neutral: 27, negative: 13, pei: 74 },
      { period: 'Evening', positive: 65, neutral: 23, negative: 12, pei: 77 },
      { period: 'Night', positive: 55, neutral: 29, negative: 16, pei: 71 },
    ],
    navigationExperienceSummary:
      'Linear street corridor makes overall orientation simple, though overflowing book tables narrow pedestrian walkways significantly.',
    communityFeedbackSummary:
      'Emotional affection for rare-book discovery and Coffee House conversations consistently outweighs frustration over tight pavement space.',
    observations: [
      {
        id: 'obs-bp-1',
        visitorProfile: 'Literature Student',
        context: 'Second-hand stall browsing',
        sentiment: 'positive',
        emotion: 'Nostalgic',
        excerpt:
          'Vendors remember titles by heart and recommend obscure editions—the street feels like a living collective memory.',
        timeWindow: '16:15 IST',
      },
      {
        id: 'obs-bp-2',
        visitorProfile: 'Pedestrian Commuter',
        context: 'Afternoon sidewalk walk',
        sentiment: 'neutral',
        emotion: 'Overwhelming',
        excerpt:
          'Wonderful atmosphere for browsing slowly, though impossible to pass quickly without stepping onto the carriageway.',
        timeWindow: '13:45 IST',
      },
    ],
    experienceCount: 381,
    isDemonstrationData: true,
    mlFeatures: {
      valenceScore: 0.72,
      arousalScore: 0.57,
      spatialFrictionIndex: 0.43,
      modelReadyVersion: 'etho-schema-v2',
    },
  },
];
