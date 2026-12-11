import { PlacePhotoAsset } from '../types/placeMedia';

type FallbackBucket =
  | 'cafe'
  | 'bakery'
  | 'bookstore'
  | 'teahouse'
  | 'garden'
  | 'library'
  | 'restaurant'
  | 'art'
  | 'attraction';

function toCommonsThumb330(uri960: string): string {
  return uri960.includes('/960px-')
    ? uri960.replace('/960px-', '/330px-')
    : uri960;
}

function makeCategoryAsset(
  uri: string,
  artist: string,
  license: string,
  filePageTitle: string,
  fallbackLabel: string
): PlacePhotoAsset {
  return {
    uri,
    thumbUri: toCommonsThumb330(uri),
    source: 'category-fallback',
    licenseNote: license,
    isFallback: true,
    fallbackLabel,
    attributions: [
      {
        displayName: `${artist} (${license})`,
        uri: `https://commons.wikimedia.org/wiki/${encodeURIComponent(
          filePageTitle.replace(/ /g, '_')
        )}`,
      },
    ],
  };
}

/**
 * Verified, HTTP-200 Wikimedia Commons category photographs used strictly as a
 * last-resort fallback when Google Places and place-specific Wikimedia lookups
 * return no verified venue photograph. Distinctly tagged via `isFallback: true`.
 */
const CATEGORY_PHOTO_POOLS: Record<FallbackBucket, PlacePhotoAsset[]> = {
  cafe: [
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Coffee_House_in_Kolkata_-_Interior_01.jpg/960px-Coffee_House_in_Kolkata_-_Interior_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Indrajit Das',
      'CC BY-SA 4.0',
      'File:Coffee House in Kolkata - Interior 01.jpg',
      'Café atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Cup_of_coffee_on_caf%C3%A9_table.jpg/960px-Cup_of_coffee_on_caf%C3%A9_table.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Ssu',
      'CC BY-SA 4.0',
      'File:Cup of coffee on café table.jpg',
      'Café atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Warm_cup_of_coffee_on_a_table_at_a_cafe.jpg/960px-Warm_cup_of_coffee_on_a_table_at_a_cafe.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Shixart1985',
      'CC BY 2.0',
      'File:Warm cup of coffee on a table at a cafe.jpg',
      'Café atmosphere preview'
    ),
  ],
  bakery: [
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Boudin_Bakery%27s_sourdough_bread_%2813989877354%29.jpg/960px-Boudin_Bakery%27s_sourdough_bread_%2813989877354%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Ruth Hartnup',
      'CC BY 2.0',
      "File:Boudin Bakery's sourdough bread (13989877354).jpg",
      'Bakery atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Bakery_in_Oslo%2C_Norway.jpg/960px-Bakery_in_Oslo%2C_Norway.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Ulflarsen',
      'CC BY-SA 4.0',
      'File:Bakery in Oslo, Norway.jpg',
      'Bakery atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Seeded_Sourdough_Breads_in_Gail%C2%B4s_Bakery_2024-07-15.jpg/960px-Seeded_Sourdough_Breads_in_Gail%C2%B4s_Bakery_2024-07-15.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Chandravathanaa',
      'CC BY 4.0',
      'File:Seeded Sourdough Breads in Gail´s Bakery 2024-07-15.jpg',
      'Bakery atmosphere preview'
    ),
  ],
  bookstore: [
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Interior_of_the_Paperback_Bookshop_May_2023.jpg/960px-Interior_of_the_Paperback_Bookshop_May_2023.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Nick-D',
      'CC BY-SA 4.0',
      'File:Interior of the Paperback Bookshop May 2023.jpg',
      'Bookstore atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Bookshop_interior_-_geograph.org.uk_-_7540912.jpg/960px-Bookshop_interior_-_geograph.org.uk_-_7540912.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      "Anthony O'Neil",
      'CC BY-SA 2.0',
      'File:Bookshop interior - geograph.org.uk - 7540912.jpg',
      'Bookstore atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Interior_of_Abbey%27s_Bookshop_December_2025.jpg/960px-Interior_of_Abbey%27s_Bookshop_December_2025.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Nick-D',
      'CC BY-SA 4.0',
      "File:Interior of Abbey's Bookshop December 2025.jpg",
      'Bookstore atmosphere preview'
    ),
  ],
  teahouse: [
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/A_cup_of_tea_on_Darjeeling_tea_fields.jpg/960px-A_cup_of_tea_on_Darjeeling_tea_fields.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Viraj87',
      'CC BY-SA 4.0',
      'File:A cup of tea on Darjeeling tea fields.jpg',
      'Tea house atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Darjeeling%2C_India%2C_Darjeeling_tea%2C_Black_tea.jpg/960px-Darjeeling%2C_India%2C_Darjeeling_tea%2C_Black_tea.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Vyacheslav Argenberg',
      'CC BY 4.0',
      'File:Darjeeling, India, Darjeeling tea, Black tea.jpg',
      'Tea house atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Darjeeling%2C_India%2C_Darjeeling_tea_in_variety%2C_Black_tea.jpg/960px-Darjeeling%2C_India%2C_Darjeeling_tea_in_variety%2C_Black_tea.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Vyacheslav Argenberg',
      'CC BY 4.0',
      'File:Darjeeling, India, Darjeeling tea in variety, Black tea.jpg',
      'Tea house atmosphere preview'
    ),
  ],
  garden: [
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Kolkata_botanical_garden_pathway.jpg/960px-Kolkata_botanical_garden_pathway.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Jeroje',
      'CC BY-SA 3.0',
      'File:Kolkata botanical garden pathway.jpg',
      'Garden atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/New_Orleans_Botanical_Garden_Pathway.jpg/960px-New_Orleans_Botanical_Garden_Pathway.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Reading Tom',
      'CC BY 2.0',
      'File:New Orleans Botanical Garden Pathway.jpg',
      'Garden atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Winding_brick_pathway_at_Nairobi_Botanical_Garden.jpg/960px-Winding_brick_pathway_at_Nairobi_Botanical_Garden.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Cynthia Omondi',
      'CC BY 4.0',
      'File:Winding brick pathway at Nairobi Botanical Garden.jpg',
      'Garden atmosphere preview'
    ),
  ],
  library: [
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/NYC_Public_Library_Research_Room_Jan_2006.jpg/960px-NYC_Public_Library_Research_Room_Jan_2006.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Diliff',
      'CC BY 2.5',
      'File:NYC Public Library Research Room Jan 2006.jpg',
      'Library atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/NYC_Public_Library_Research_Room_Jan_2006-1-_3.jpg/960px-NYC_Public_Library_Research_Room_Jan_2006-1-_3.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Diliff',
      'CC BY 2.5',
      'File:NYC Public Library Research Room Jan 2006-1- 3.jpg',
      'Library atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/LOC_Main_Reading_Room_Highsmith.jpg/960px-LOC_Main_Reading_Room_Highsmith.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Carol M. Highsmith',
      'Public domain',
      'File:LOC Main Reading Room Highsmith.jpg',
      'Library atmosphere preview'
    ),
  ],
  restaurant: [
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/A_cozy_place_for_couples_to_enjoy_brunch.jpg/960px-A_cozy_place_for_couples_to_enjoy_brunch.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Kaush949',
      'CC BY-SA 4.0',
      'File:A cozy place for couples to enjoy brunch.jpg',
      'Dining atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Interior_seating_and_lighting_at_Monki%27s_beltline_location.jpg/960px-Interior_seating_and_lighting_at_Monki%27s_beltline_location.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Kaush949',
      'CC BY-SA 4.0',
      "File:Interior seating and lighting at Monki's beltline location.jpg",
      'Dining atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/DSC28490%2C_Cabritos_Mexican_Bistro%2C_Sunnyvale%2C_CA_-_3801171132.jpg/960px-DSC28490%2C_Cabritos_Mexican_Bistro%2C_Sunnyvale%2C_CA_-_3801171132.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Jim G',
      'CC BY 2.0',
      'File:DSC28490, Cabritos Mexican Bistro, Sunnyvale, CA - 3801171132.jpg',
      'Dining atmosphere preview'
    ),
  ],
  art: [
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Melaka_Art_Gallery_-_Exhibition_Hall.jpg/960px-Melaka_Art_Gallery_-_Exhibition_Hall.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Chongkian',
      'CC BY-SA 4.0',
      'File:Melaka Art Gallery - Exhibition Hall.jpg',
      'Art space atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Schmucker_Art_Gallery_Interior%2C_Gettysburg_College.jpg/960px-Schmucker_Art_Gallery_Interior%2C_Gettysburg_College.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'RococoLouise',
      'CC BY 4.0',
      'File:Schmucker Art Gallery Interior, Gettysburg College.jpg',
      'Art space atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Okopod_-_Pottery_Studio.jpg/960px-Okopod_-_Pottery_Studio.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Lorna Satchell',
      'CC BY 4.0',
      'File:Okopod - Pottery Studio.jpg',
      'Creative studio preview'
    ),
  ],
  attraction: [
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Indian_Coffee_House_%28Kolkata-College_Street_Coffee_House%29_WP_20171224_10_31_36_Pro.jpg/960px-Indian_Coffee_House_%28Kolkata-College_Street_Coffee_House%29_WP_20171224_10_31_36_Pro.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'খাঁ শুভেন্দু',
      'CC BY-SA 4.0',
      'File:Indian Coffee House (Kolkata-College Street Coffee House) WP 20171224 10 31 36 Pro.jpg',
      'Local landmark atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Courtyard_of_Amer_Fort%2C_India.jpg/960px-Courtyard_of_Amer_Fort%2C_India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Vyacheslav Argenberg',
      'CC BY 4.0',
      'File:Courtyard of Amer Fort, India.jpg',
      'Heritage atmosphere preview'
    ),
    makeCategoryAsset(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Window_in_a_cafe_in_San_Gimignano_%2802182%292.jpg/960px-Window_in_a_cafe_in_San_Gimignano_%2802182%292.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
      'Rhododendrites',
      'CC BY-SA 4.0',
      'File:Window in a cafe in San Gimignano (02182)2.jpg',
      'Neighbourhood atmosphere preview'
    ),
  ],
};

function inferFallbackBucket(
  categoryHint?: string,
  placeName?: string
): FallbackBucket {
  const text = `${categoryHint ?? ''} ${placeName ?? ''}`.toLowerCase();

  if (text.includes('bakery') || text.includes('bakehouse') || text.includes('pastry')) {
    return 'bakery';
  }
  if (text.includes('bookstore') || text.includes('bookshop') || text.includes('books')) {
    return 'bookstore';
  }
  if (text.includes('tea')) {
    return 'teahouse';
  }
  if (text.includes('library')) {
    return 'library';
  }
  if (
    text.includes('garden') ||
    text.includes('park') ||
    text.includes('lake') ||
    text.includes('botanical')
  ) {
    return 'garden';
  }
  if (
    text.includes('art') ||
    text.includes('gallery') ||
    text.includes('creative') ||
    text.includes('studio')
  ) {
    return 'art';
  }
  if (text.includes('restaurant') || text.includes('bistro') || text.includes('dining')) {
    return 'restaurant';
  }
  if (
    text.includes('café') ||
    text.includes('cafe') ||
    text.includes('coffee') ||
    text.includes('hangout')
  ) {
    return 'cafe';
  }
  return 'attraction';
}

function stableHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Returns 3 verified, rotated category-atmosphere Wikimedia Commons photographs
 * so places without live venue photos still offer multi-photo previews while
 * never impersonating a venue-specific photograph.
 */
export function getCategoryFallbackPhotos(
  placeKey: string,
  categoryHint?: string,
  placeName?: string
): PlacePhotoAsset[] {
  const bucket = inferFallbackBucket(categoryHint, placeName);
  const pool = CATEGORY_PHOTO_POOLS[bucket];
  if (!pool || pool.length === 0) return [];

  const shift = stableHash(placeKey || placeName || bucket) % pool.length;
  return pool.map((_, idx) => pool[(idx + shift) % pool.length]);
}
