import { motion } from 'framer-motion';
import {
  Camera,
  Coffee,
  Compass,
  Landmark,
  List,
  Map as MapIcon,
  Palette,
  Search,
  ShoppingBag,
  Trees,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { HiddenCornerPlace } from '../../../types/hiddenCorners';
import { PlaceRecord, SortOption } from '../../../types/place';
import { HiddenCornerCard } from '../../hiddenCorners/HiddenCornerCard';
import { LeafletExperienceMap } from '../../map/LeafletExperienceMap';
import { PlaceCard } from '../PlaceCard';

export type ExploreCategoryId =
  | 'all'
  | 'cafes-restaurants'
  | 'nature-outdoors'
  | 'art-culture'
  | 'photography-spots'
  | 'shopping-markets'
  | 'historical-places';

interface CategoryTileMeta {
  id: Exclude<ExploreCategoryId, 'all'>;
  title: string;
  subtitle: string;
  icon: typeof Coffee;
  accentHex: string;
}

export const EXPLORE_CATEGORIES: CategoryTileMeta[] = [
  {
    id: 'cafes-restaurants',
    title: 'Cafés & Restaurants',
    subtitle: 'Independent coffee houses, tea rooms & artisan bakeries',
    icon: Coffee,
    accentHex: '#D8FF4B',
  },
  {
    id: 'nature-outdoors',
    title: 'Nature & Outdoors',
    subtitle: 'Botanical gardens, lakesides, parks & open ridges',
    icon: Trees,
    accentHex: '#9BE0B8',
  },
  {
    id: 'art-culture',
    title: 'Art & Culture',
    subtitle: 'Cultural campuses, creative studios & literary corners',
    icon: Palette,
    accentHex: '#C6B7E2',
  },
  {
    id: 'photography-spots',
    title: 'Photography Spots',
    subtitle: 'Architectural porticos, golden-hour lawns & mist windows',
    icon: Camera,
    accentHex: '#F5EFE2',
  },
  {
    id: 'shopping-markets',
    title: 'Shopping & Markets',
    subtitle: 'Historic book alleys, bazaars & independent bakehouses',
    icon: ShoppingBag,
    accentHex: '#D8FF4B',
  },
  {
    id: 'historical-places',
    title: 'Historical Places',
    subtitle: 'Centuries-old colleges, memorials & heritage junctions',
    icon: Landmark,
    accentHex: '#F5EFE2',
  },
];

function placeMatchesCategory(
  place: PlaceRecord,
  categoryId: ExploreCategoryId
): boolean {
  if (categoryId === 'all') return true;
  const dbCat = (place.supabaseCategory ?? '').toLowerCase();
  const vibeText = (place.vibes ?? []).join(' ').toLowerCase();
  const impressionText = [
    place.overview,
    ...place.relatedImpressions,
  ]
    .join(' ')
    .toLowerCase();

  switch (categoryId) {
    case 'cafes-restaurants':
      return (
        dbCat.includes('cafe') ||
        dbCat.includes('café') ||
        dbCat.includes('coffee') ||
        dbCat.includes('restaurant') ||
        dbCat.includes('bakery') ||
        dbCat.includes('food') ||
        dbCat.includes('dining') ||
        vibeText.includes('cafe') ||
        vibeText.includes('café') ||
        vibeText.includes('coffee') ||
        vibeText.includes('restaurant') ||
        vibeText.includes('bakery') ||
        vibeText.includes('food') ||
        vibeText.includes('dining') ||
        impressionText.includes('coffee house') ||
        impressionText.includes('bakery')
      );
    case 'nature-outdoors':
      return (
        place.category === 'Parks' ||
        place.id === 'wb-darjeeling-chowrasta' ||
        dbCat.includes('hill') ||
        dbCat.includes('beach') ||
        dbCat.includes('wildlife') ||
        dbCat.includes('adventure') ||
        vibeText.includes('nature') ||
        vibeText.includes('mountains')
      );
    case 'art-culture':
      return (
        place.category === 'Colleges' ||
        place.id === 'wb-victoria-memorial' ||
        place.id === 'wb-college-street-boi-para' ||
        dbCat.includes('cultural') ||
        dbCat.includes('heritage') ||
        dbCat.includes('architecture') ||
        vibeText.includes('culture') ||
        vibeText.includes('literature')
      );
    case 'photography-spots':
      return (
        place.category === 'Parks' ||
        place.id === 'wb-victoria-memorial' ||
        place.id === 'wb-darjeeling-chowrasta' ||
        place.id === 'wb-howrah-junction' ||
        place.id === 'wb-presidency-university' ||
        dbCat.includes('architecture') ||
        dbCat.includes('hill') ||
        dbCat.includes('heritage') ||
        dbCat.includes('wildlife') ||
        vibeText.includes('photography') ||
        vibeText.includes('architecture') ||
        vibeText.includes('scenic')
      );
    case 'shopping-markets':
      return place.category === 'Markets';
    case 'historical-places':
      return (
        place.id === 'wb-presidency-university' ||
        place.id === 'wb-victoria-memorial' ||
        place.id === 'wb-howrah-junction' ||
        place.id === 'wb-sealdah-station' ||
        place.id === 'wb-new-market' ||
        place.id === 'wb-visva-bharati' ||
        dbCat.includes('heritage') ||
        dbCat.includes('historical') ||
        dbCat.includes('architecture') ||
        vibeText.includes('history')
      );
  }
}

function cornerMatchesCategory(
  corner: HiddenCornerPlace,
  categoryId: ExploreCategoryId
): boolean {
  if (categoryId === 'all') return true;
  const tagsLower = corner.atmosphereTags.map((t) => t.toLowerCase());
  switch (categoryId) {
    case 'cafes-restaurants':
      return true;
    case 'nature-outdoors':
      return corner.categories.includes('Green Escapes');
    case 'art-culture':
      return (
        corner.categories.includes('Creative Spaces') ||
        corner.placeKind === 'Bookstore Café'
      );
    case 'photography-spots':
      return (
        corner.categories.includes('Window Stories') ||
        tagsLower.some((t) =>
          ['window', 'view', 'heritage', 'garden', 'greenery', 'aesthetic'].some((kw) =>
            t.includes(kw)
          )
        )
      );
    case 'shopping-markets':
      return corner.placeKind === 'Bakery' || corner.placeKind === 'Bookstore Café';
    case 'historical-places':
      return (
        tagsLower.includes('heritage') ||
        tagsLower.includes('nostalgic')
      );
  }
}

interface ExploreByCategoryPageProps {
  allPlaces: PlaceRecord[];
  allCorners: HiddenCornerPlace[];
  savedAtlasIds: string[];
  onToggleSaveAtlasPlace: (placeId: string) => void;
  savedCornerIds: string[];
  onToggleSaveCorner: (cornerId: string) => void;
  mapActivePlaceId: string | null;
  mapViewMode: 'map' | 'list';
  onViewModeChange: (mode: 'map' | 'list') => void;
  onInspectPlace: (placeId: string) => void;
  onInspectCorner: (cornerId: string) => void;
  onShareForPlace: (placeId: string) => void;
  onLocateOnMap: (placeId: string) => void;
}

export function ExploreByCategoryPage({
  allPlaces,
  allCorners,
  savedAtlasIds,
  onToggleSaveAtlasPlace,
  savedCornerIds,
  onToggleSaveCorner,
  mapActivePlaceId,
  mapViewMode,
  onViewModeChange,
  onInspectPlace,
  onInspectCorner,
  onShareForPlace,
  onLocateOnMap,
}: ExploreByCategoryPageProps) {
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<ExploreCategoryId>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('pei-desc');
  const viewMode = mapViewMode === 'map' ? 'map' : 'grid';
  const setViewMode = (mode: 'grid' | 'map') =>
    onViewModeChange(mode === 'map' ? 'map' : 'list');
  const [mapActiveId, setMapActiveId] = useState<string | null>(
    mapActivePlaceId ?? allPlaces[0]?.id ?? null
  );
  const [mapActiveCornerId, setMapActiveCornerId] = useState<string | null>(
    allCorners[0]?.id ?? null
  );

  useEffect(() => {
    if (mapActivePlaceId) {
      setMapActiveId(mapActivePlaceId);
    }
  }, [mapActivePlaceId]);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingPlaces = useMemo(() => {
    const filtered = allPlaces.filter((place) => {
      if (!placeMatchesCategory(place, selectedCategoryId)) return false;
      if (!normalizedQuery) return true;
      return [
        place.name,
        place.city,
        place.location,
        place.district,
        place.category,
        place.supabaseCategory ?? '',
        ...(place.vibes ?? []),
        place.primaryEmotion,
        place.secondaryEmotion,
        ...place.relatedImpressions,
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'pei-desc') return b.metrics.peiScore - a.metrics.peiScore;
      if (sortBy === 'pei-asc') return a.metrics.peiScore - b.metrics.peiScore;
      if (sortBy === 'experiences-desc') return b.experienceCount - a.experienceCount;
      return a.name.localeCompare(b.name);
    });
  }, [allPlaces, selectedCategoryId, normalizedQuery, sortBy]);

  const matchingCorners = useMemo(() => {
    return allCorners.filter((corner) => {
      if (!cornerMatchesCategory(corner, selectedCategoryId)) return false;
      if (!normalizedQuery) return true;
      return [
        corner.name,
        corner.city,
        corner.neighbourhood,
        corner.placeKind,
        corner.personality,
        ...corner.atmosphereTags,
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [allCorners, selectedCategoryId, normalizedQuery]);

  const totalMatches = matchingPlaces.length + matchingCorners.length;

  const effectiveMapActivePlaceId = useMemo(() => {
    if (matchingPlaces.length === 0) return null;
    if (mapActiveId && matchingPlaces.some((p) => p.id === mapActiveId)) {
      return mapActiveId;
    }
    return matchingPlaces[0].id;
  }, [matchingPlaces, mapActiveId]);

  const effectiveMapActiveCornerId = useMemo(() => {
    if (matchingCorners.length === 0) return null;
    if (mapActiveCornerId && matchingCorners.some((c) => c.id === mapActiveCornerId)) {
      return mapActiveCornerId;
    }
    return matchingCorners[0].id;
  }, [matchingCorners, mapActiveCornerId]);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* 6 Discovery Category Selector Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#D8FF4B]">
              Six Curated Realms
            </p>
            <h2 className="mt-1 font-display text-2xl font-normal text-[#F5EFE2]">
              Pick a Place Category
            </h2>
          </div>

          {selectedCategoryId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className="text-xs font-medium text-[#D8FF4B] hover:underline underline-offset-4"
            >
              Show all 6 categories
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {EXPLORE_CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            const isSelected = selectedCategoryId === cat.id;
            const count =
              allPlaces.filter((p) => placeMatchesCategory(p, cat.id)).length +
              allCorners.filter((c) => cornerMatchesCategory(c, cat.id)).length;

            return (
              <motion.button
                key={cat.id}
                type="button"
                onClick={() =>
                  setSelectedCategoryId(isSelected ? 'all' : cat.id)
                }
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.03 }}
                whileHover={{ y: -2 }}
                className={`group relative flex items-start gap-4 border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B] ${
                  isSelected
                    ? 'border-[#D8FF4B] bg-[#1B3D30]'
                    : 'border-[#F5EFE2]/12 bg-[#143025] hover:border-[#F5EFE2]/30'
                }`}
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#F5EFE2]/15 bg-[#0E231B]"
                  style={{ color: cat.accentHex }}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                      {cat.title}
                    </h3>
                    <span className="font-mono-tabular text-[11px] text-[#C6B7E2] shrink-0">
                      {count}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#C6B7E2]">
                    {cat.subtitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Search + Sort + Grid/Map Switcher (preserves Page 04) */}
      <div className="flex flex-col gap-3 border border-[#F5EFE2]/12 bg-[#143025] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D8FF4B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search places within selected category..."
            aria-label="Search places by category"
            className="min-h-[42px] w-full rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] pl-10 pr-9 text-xs text-[#F5EFE2] placeholder:text-[#C6B7E2]/65 focus:border-[#D8FF4B] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C6B7E2] hover:text-[#F5EFE2]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <label htmlFor="cat-sort-select" className="sr-only">
            Sort places
          </label>
          <select
            id="cat-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[42px] rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] px-3 text-xs font-medium text-[#F5EFE2] focus:border-[#D8FF4B] focus:outline-none"
          >
            <option value="pei-desc">Sort: Highest Resonance (PEI)</option>
            <option value="pei-asc">Sort: Highest Sensory Load</option>
            <option value="experiences-desc">Sort: Most Reflections</option>
            <option value="name-asc">Sort: Name (A–Z)</option>
          </select>

          <div
            role="group"
            aria-label="Toggle category view mode"
            className="inline-flex items-center gap-1 rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-sm px-3 text-xs font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#D8FF4B] text-[#0E231B]'
                  : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cards ({totalMatches})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-sm px-3 text-xs font-medium transition-colors ${
                viewMode === 'map'
                  ? 'bg-[#D8FF4B] text-[#0E231B]'
                  : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Atlas Map</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results View */}
      {totalMatches === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#F5EFE2]/12 bg-[#143025] px-6 py-16 text-center">
          <Compass className="h-9 w-9 text-[#C6B7E2]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-medium text-[#F5EFE2]">
            No places matched this category filter
          </h3>
          <p className="mt-1 text-xs text-[#C6B7E2]">
            Try clearing your search term or switching back to all six categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategoryId('all');
            }}
            className="mt-4 rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B]"
          >
            Reset Category Filters
          </button>
        </div>
      ) : viewMode === 'map' && (matchingPlaces.length > 0 || matchingCorners.length > 0) ? (
        <div className="space-y-4">
          <LeafletExperienceMap
            places={matchingPlaces}
            corners={matchingCorners}
            activePlaceId={effectiveMapActivePlaceId}
            activeCornerId={effectiveMapActiveCornerId}
            onSelectMarker={(id) => {
              setMapActiveId(id);
            }}
            onSelectCornerMarker={(cornerId) => {
              setMapActiveCornerId(cornerId);
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C6B7E2]">
            {matchingPlaces.length > 0 ? (
              <>
                <span>
                  Showing {matchingPlaces.length} mapped West Bengal landmarks
                </span>
                {effectiveMapActivePlaceId && (
                  <button
                    type="button"
                    onClick={() => onInspectPlace(effectiveMapActivePlaceId)}
                    className="font-semibold text-[#D8FF4B] hover:underline underline-offset-4"
                  >
                    Open Selected Place Dossier →
                  </button>
                )}
              </>
            ) : (
              <>
                <span>
                  Showing {matchingCorners.length} mapped cafés &amp; hidden corners
                </span>
                {effectiveMapActiveCornerId && (
                  <button
                    type="button"
                    onClick={() => onInspectCorner(effectiveMapActiveCornerId)}
                    className="font-semibold text-[#D8FF4B] hover:underline underline-offset-4"
                  >
                    Open Selected Corner →
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          {matchingPlaces.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#F5EFE2]/10 pb-2.5">
                <h3 className="font-display text-xl font-normal text-[#F5EFE2]">
                  Landmarks &amp; Civic Spaces ({matchingPlaces.length})
                </h3>
                <button
                  type="button"
                  onClick={() => onLocateOnMap(matchingPlaces[0].id)}
                  className="text-xs font-medium text-[#D8FF4B] hover:underline underline-offset-4"
                >
                  Open on Map
                </button>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {matchingPlaces.map((place, idx) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    index={idx}
                    isSaved={savedAtlasIds.includes(place.id)}
                    onToggleSave={onToggleSaveAtlasPlace}
                    onViewExperience={onInspectPlace}
                    onShareForPlace={onShareForPlace}
                  />
                ))}
              </div>
            </div>
          )}

          {matchingCorners.length > 0 && (
            <div className="space-y-4">
              <div className="border-b border-[#F5EFE2]/10 pb-2.5">
                <h3 className="font-display text-xl font-normal text-[#F5EFE2]">
                  Cafés, Bookstores &amp; Neighbourhood Hideouts ({matchingCorners.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {matchingCorners.map((corner, idx) => (
                  <HiddenCornerCard
                    key={corner.id}
                    place={corner}
                    index={idx}
                    isSaved={savedCornerIds.includes(corner.id)}
                    onToggleSave={onToggleSaveCorner}
                    onOpenDetail={onInspectCorner}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
