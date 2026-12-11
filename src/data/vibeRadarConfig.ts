import afterHoursPhoto from '../assets/images/corner_after_hours_tea_window_1796910111280.jpg';
import artisanBakeryPhoto from '../assets/images/corner_artisan_bakery_hideout_1796910108642.jpg';
import creativeRoasteryPhoto from '../assets/images/corner_creative_roastery_space_1796910108630.jpg';
import greenCourtyardPhoto from '../assets/images/corner_green_courtyard_cafe_1796910108521.jpg';
import heroCafePhoto from '../assets/images/hidden_corners_hero_cafe_1796910106383.jpg';
import artGalleryPhoto from '../assets/images/viberadar_art_gallery_1796910956092.jpg';
import botanicalGardenPhoto from '../assets/images/viberadar_botanical_garden_1796910954960.jpg';
import indieBookstorePhoto from '../assets/images/viberadar_indie_bookstore_1796910955365.jpg';
import librarySanctuaryPhoto from '../assets/images/viberadar_library_sanctuary_1796910954364.jpg';
import {
  RadarCategoryMeta,
  RadarPlaceCategory,
  RadarVibe,
  RadarVibeMeta,
} from '../types/vibeRadar';

export const RADAR_VIBE_META: RadarVibeMeta[] = [
  {
    id: 'Peaceful',
    label: 'Peaceful',
    glyph: '◯',
    accentHex: '#9BE0B8',
    hint: 'Calm corners, stillness, leafy air',
    preferredCategories: ['Garden', 'Library', 'Bookstore', 'Café'],
    affinityKeywords: ['quiet', 'peaceful', 'garden', 'park', 'library', 'tea', 'outdoor seating', 'botanical', 'calm'],
  },
  {
    id: 'Cozy',
    label: 'Cozy',
    glyph: '◈',
    accentHex: '#D8FF4B',
    hint: 'Warm interiors, pastries, unhurried seating',
    preferredCategories: ['Café', 'Bakery', 'Restaurant', 'Bookstore'],
    affinityKeywords: ['cozy', 'bakery', 'café', 'restaurant', 'bistro', 'pastry', 'sourdough', 'croissant', 'coffee', 'warm', 'intimate'],
  },
  {
    id: 'Creative',
    label: 'Creative',
    glyph: '✧',
    accentHex: '#C6B7E2',
    hint: 'Galleries, studios, craft & design',
    preferredCategories: ['Art Gallery', 'Creative Space', 'Bookstore', 'Attraction', 'Café'],
    affinityKeywords: ['art', 'gallery', 'museum', 'creative', 'studio', 'exhibition', 'ceramic', 'design', 'cultural'],
  },
  {
    id: 'Focus Mode',
    label: 'Focus Mode',
    glyph: '⌖',
    accentHex: '#F5EFE2',
    hint: 'Reading rooms, Wi-Fi, study tables',
    preferredCategories: ['Library', 'Bookstore', 'Café'],
    affinityKeywords: ['library', 'books', 'wi-fi', 'study', 'read', 'reading', 'quiet', 'pour-over'],
  },
  {
    id: 'Social',
    label: 'Social',
    glyph: '✦',
    accentHex: '#D8FF4B',
    hint: 'Lively tables, local hangouts, late hours',
    preferredCategories: ['Local Hangout', 'Restaurant', 'Café', 'Bakery'],
    affinityKeywords: ['hangout', 'social', 'restaurant', 'dining', 'outdoor seating', 'evening', 'bakery', 'café', 'community'],
  },
  {
    id: 'Nostalgic',
    label: 'Nostalgic',
    glyph: '◫',
    accentHex: '#C6B7E2',
    hint: 'Heritage shelves, vintage charm, tea rooms',
    preferredCategories: ['Bookstore', 'Library', 'Attraction', 'Café', 'Local Hangout'],
    affinityKeywords: ['heritage', 'nostalgic', 'historic', 'monument', 'tea', 'bookstore', 'library', 'retro', 'vintage'],
  },
  {
    id: 'Dreamy',
    label: 'Dreamy',
    glyph: '☾',
    accentHex: '#C6B7E2',
    hint: 'Atmospheric lighting, greenery, artful corners',
    preferredCategories: ['Art Gallery', 'Garden', 'Attraction', 'Bookstore', 'Café'],
    affinityKeywords: ['gallery', 'garden', 'viewpoint', 'window', 'evening', 'mist', 'twilight', 'courtyard', 'artistic'],
  },
  {
    id: 'Adventurous',
    label: 'Adventurous',
    glyph: '↗',
    accentHex: '#D8FF4B',
    hint: 'Exploratory neighbourhood walks & wider finds',
    preferredCategories: ['Attraction', 'Garden', 'Art Gallery', 'Creative Space', 'Local Hangout'],
    affinityKeywords: ['attraction', 'viewpoint', 'museum', 'trail', 'park', 'gallery', 'independent', 'neighbourhood', 'market', 'cultural'],
  },
  {
    id: 'Nature Lover',
    label: 'Nature Lover',
    glyph: '❀',
    accentHex: '#9BE0B8',
    hint: 'Botanical gardens, open-air lawns, shade',
    preferredCategories: ['Garden', 'Attraction', 'Café', 'Local Hangout'],
    affinityKeywords: ['garden', 'park', 'botanical', 'viewpoint', 'outdoor seating', 'greenery', 'trees', 'lawn', 'open-air'],
  },
  {
    id: 'Hidden Gem Hunter',
    label: 'Hidden Gem Hunter',
    glyph: '◇',
    accentHex: '#D8FF4B',
    hint: 'Independent spots off major commercial strips',
    preferredCategories: ['Bookstore', 'Creative Space', 'Bakery', 'Restaurant', 'Local Hangout', 'Café'],
    affinityKeywords: ['independent', 'local', 'artisan', 'neighbourhood', 'sourdough', 'studio', 'specialty'],
  },
];

export const RADAR_CATEGORY_META: Record<RadarPlaceCategory, RadarCategoryMeta> = {
  Café: {
    id: 'Café',
    label: 'Café',
    glyph: '☕',
    hex: '#C6B7E2',
    markerClass: 'radar-marker--cafe',
    photo: heroCafePhoto,
  },
  Restaurant: {
    id: 'Restaurant',
    label: 'Restaurant',
    glyph: '🍽',
    hex: '#F09B8C',
    markerClass: 'radar-marker--restaurant',
    photo: greenCourtyardPhoto,
  },
  Bakery: {
    id: 'Bakery',
    label: 'Bakery',
    glyph: '🥐',
    hex: '#D8FF4B',
    markerClass: 'radar-marker--bakery',
    photo: artisanBakeryPhoto,
  },
  Bookstore: {
    id: 'Bookstore',
    label: 'Bookstore',
    glyph: '📖',
    hex: '#C6B7E2',
    markerClass: 'radar-marker--bookstore',
    photo: indieBookstorePhoto,
  },
  Library: {
    id: 'Library',
    label: 'Library',
    glyph: '🏛',
    hex: '#F5EFE2',
    markerClass: 'radar-marker--library',
    photo: librarySanctuaryPhoto,
  },
  Garden: {
    id: 'Garden',
    label: 'Garden',
    glyph: '🌿',
    hex: '#9BE0B8',
    markerClass: 'radar-marker--garden',
    photo: botanicalGardenPhoto,
  },
  'Art Gallery': {
    id: 'Art Gallery',
    label: 'Art Gallery',
    glyph: '🎨',
    hex: '#D8FF4B',
    markerClass: 'radar-marker--gallery',
    photo: artGalleryPhoto,
  },
  Attraction: {
    id: 'Attraction',
    label: 'Attraction',
    glyph: '✦',
    hex: '#D8FF4B',
    markerClass: 'radar-marker--attraction',
    photo: botanicalGardenPhoto,
  },
  'Creative Space': {
    id: 'Creative Space',
    label: 'Creative Space',
    glyph: '✧',
    hex: '#C6B7E2',
    markerClass: 'radar-marker--creative',
    photo: creativeRoasteryPhoto,
  },
  'Local Hangout': {
    id: 'Local Hangout',
    label: 'Local Hangout',
    glyph: '◈',
    hex: '#F5EFE2',
    markerClass: 'radar-marker--hangout',
    photo: afterHoursPhoto,
  },
};

export const RADAR_PHOTO_FALLBACKS = {
  greenCourtyardPhoto,
};

export const RADAR_RADIUS_PRESETS = [1, 3, 5, 10] as const;

export const RADAR_REGIONAL_ANCHORS = [
  {
    id: 'kolkata-south',
    label: 'South Kolkata · Manoharpukur',
    coordinates: { lat: 22.5175, lng: 88.3578 },
  },
  {
    id: 'kolkata-central',
    label: 'Central Kolkata · Park Street & Maidan',
    coordinates: { lat: 22.5525, lng: 88.3515 },
  },
  {
    id: 'darjeeling-ridge',
    label: 'Darjeeling · Mall & Ridge',
    coordinates: { lat: 27.0419, lng: 88.2663 },
  },
  {
    id: 'shantiniketan',
    label: 'Santiniketan · Bolpur',
    coordinates: { lat: 23.6795, lng: 87.6852 },
  },
];

export const VIBE_LABEL_MAP = RADAR_VIBE_META.reduce<Record<RadarVibe, RadarVibeMeta>>(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<RadarVibe, RadarVibeMeta>
);
