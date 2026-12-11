/**
 * Verified Wikipedia article titles for West Bengal Atlas landmarks.
 * Used strictly as a fallback source (with Wikimedia attribution & coordinate check)
 * only if live Google Places API (New) returns no photo or reaches quota.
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
  'wb-darjeeling-chowrasta': 'Chowrasta, Darjeeling',
  'wb-new-market': 'New Market, Kolkata',
  'wb-college-street-boi-para': 'College Street (Kolkata)',
};
