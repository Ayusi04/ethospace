/**
 * Verified Wikipedia article titles and Wikimedia Commons search queries
 * for West Bengal Atlas landmarks and known local places.
 * Used as a verified fallback source (with Wikimedia attribution & coordinate check)
 * whenever Google Places API (New) is unavailable or returns fewer than 2 photos.
 */
export const ATLAS_LANDMARK_WIKI_TITLES: Record<string, string> = {
  'wb-presidency-university': 'Presidency University, Kolkata',
  'wb-jadavpur-university': 'Jadavpur University',
  'wb-visva-bharati': 'Visva-Bharati University',
  'wb-rabindra-sarobar': 'Rabindra Sarobar',
  'wb-eco-park': 'Eco Park, New Town',
  'wb-howrah-junction': 'Howrah railway station',
  'wb-sealdah-station': 'Sealdah railway station',
  'wb-kharagpur-station': 'Kharagpur Junction railway station',
  'wb-victoria-memorial': 'Victoria Memorial, Kolkata',
  'wb-darjeeling-chowrasta': 'Chowrasta (Darjeeling)',
  'wb-new-market': 'New Market, Kolkata',
  'wb-college-street-boi-para': 'College Street (Kolkata)',
};

/**
 * Curated Wikimedia Commons search queries for landmarks whose Wikipedia articles
 * carry fewer than 3 photographs, plus Hidden Corners situated at verified Commons landmarks.
 */
export const PLACE_COMMONS_SEARCH_QUERIES: Record<string, string> = {
  'wb-presidency-university': 'Presidency University Kolkata',
  'wb-howrah-junction': 'Howrah railway station',
  'wb-kharagpur-station': 'Kharagpur railway station',
  'wb-rabindra-sarobar': 'Rabindra Sarobar Kolkata',
  'wb-darjeeling-chowrasta': 'Darjeeling Chowrasta',
  'wb-college-street-boi-para': 'College Street Kolkata Coffee House',
  'osm-12369403576': 'Dali Monastery Darjeeling',
};
