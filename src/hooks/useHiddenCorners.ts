import { useCallback, useMemo, useState } from 'react';
import {
  detectCurrentLocation,
  reverseGeocodeLocation,
} from '../services/geolocationService';
import {
  addCafeCommunityExperience,
  discoverNearbyPlacesFromOsm,
  loadCafeExperiencesMap,
  loadCommunityHiddenCorners,
  loadSavedPlaceIds,
  matchPlacesByEmotionQuery,
  mergeHiddenCornersWithExperiences,
  persistSavedPlaceIds,
  saveCommunityHiddenCorner,
  searchCityOrNeighbourhoodCorners,
} from '../services/hiddenCornersService';
import { haversineDistanceKm } from '../services/vibeRadarService';
import {
  CafeCommunityExperience,
  DiscoveryCategory,
  HiddenCornerPlace,
  HiddenCornerSubmissionInput,
} from '../types/hiddenCorners';
import { Coordinates } from '../types/place';

export type HiddenCornersSubTab = 'discover' | 'saved' | 'suggest';

export function useHiddenCorners() {
  const [subTab, setSubTab] = useState<HiddenCornersSubTab>('discover');
  const [citySearchInput, setCitySearchInput] = useState('');
  const [appliedCityFilter, setAppliedCityFilter] = useState('');
  const [emotionQuery, setEmotionQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DiscoveryCategory | 'All'>('All');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const [liveDiscoveredPlaces, setLiveDiscoveredPlaces] = useState<HiddenCornerPlace[]>([]);
  const [communityPlaces, setCommunityPlaces] = useState<HiddenCornerPlace[]>(() =>
    loadCommunityHiddenCorners()
  );
  const [experiencesMap, setExperiencesMap] = useState<
    Record<string, CafeCommunityExperience[]>
  >(() => loadCafeExperiencesMap());
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedPlaceIds());

  const [mapCenter, setMapCenter] = useState<Coordinates>({
    lat: 22.5175,
    lng: 88.3578,
  });
  const [activeMapCornerId, setActiveMapCornerId] = useState<string | null>(
    'osm-7030462685'
  );
  const [detailCornerId, setDetailCornerId] = useState<string | null>(null);

  const [isSearchingOsm, setIsSearchingOsm] = useState(false);
  const [isLocatingNearby, setIsLocatingNearby] = useState(false);
  const [nearbyAnchor, setNearbyAnchor] = useState<Coordinates | null>(null);
  const [detectedLocationLabel, setDetectedLocationLabel] = useState<string | null>(
    null
  );
  const [nearbyPermissionHelp, setNearbyPermissionHelp] = useState<string | null>(
    null
  );
  const [canRetryNearby, setCanRetryNearby] = useState(false);
  const [discoveryStatusMessage, setDiscoveryStatusMessage] = useState<string | null>(
    null
  );
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);

  const allCorners = useMemo(
    () =>
      mergeHiddenCornersWithExperiences(
        liveDiscoveredPlaces,
        communityPlaces,
        experiencesMap
      ),
    [liveDiscoveredPlaces, communityPlaces, experiencesMap]
  );

  const matchedResults = useMemo(
    () =>
      matchPlacesByEmotionQuery(
        allCorners,
        emotionQuery,
        selectedCategory,
        appliedCityFilter
      ),
    [allCorners, emotionQuery, selectedCategory, appliedCityFilter]
  );

  const distanceKmById = useMemo(() => {
    if (!nearbyAnchor) return {} as Record<string, number>;
    const map: Record<string, number> = {};
    for (const p of allCorners) {
      map[p.id] = haversineDistanceKm(nearbyAnchor, p.coordinates);
    }
    return map;
  }, [allCorners, nearbyAnchor]);

  const displayedCorners = useMemo(() => {
    let base = matchedResults.map((r) => r.place);
    if (subTab === 'saved') {
      base = base.filter((p) => savedIds.includes(p.id));
    } else if (nearbyAnchor) {
      base = base
        .filter((p) => (distanceKmById[p.id] ?? Infinity) <= 15)
        .sort(
          (a, b) =>
            (distanceKmById[a.id] ?? Infinity) - (distanceKmById[b.id] ?? Infinity)
        );
    }
    return base;
  }, [matchedResults, subTab, savedIds, nearbyAnchor, distanceKmById]);

  const savedCorners = useMemo(
    () => allCorners.filter((p) => savedIds.includes(p.id)),
    [allCorners, savedIds]
  );

  const detailCorner = useMemo(() => {
    if (!detailCornerId) return null;
    return allCorners.find((p) => p.id === detailCornerId) ?? null;
  }, [allCorners, detailCornerId]);

  const toggleSaveCorner = useCallback((placeId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(placeId);
      const next = exists ? prev.filter((id) => id !== placeId) : [placeId, ...prev];
      persistSavedPlaceIds(next);
      return next;
    });
  }, []);

  const searchCityOrNeighbourhood = useCallback(async (rawQuery: string) => {
    const query = rawQuery.trim();
    setAppliedCityFilter(query);
    setDiscoveryError(null);
    setDiscoveryStatusMessage(null);
    setNearbyPermissionHelp(null);
    setCanRetryNearby(false);
    setNearbyAnchor(null);
    setDetectedLocationLabel(null);

    if (!query) {
      return;
    }

    setIsSearchingOsm(true);
    try {
      const result = await searchCityOrNeighbourhoodCorners(query);
      setMapCenter(result.center);
      setNearbyAnchor(result.center);
      setDetectedLocationLabel(query);
      setLiveDiscoveredPlaces((prev) => {
        const merged = [...result.places, ...prev];
        const map = new Map<string, HiddenCornerPlace>();
        for (const p of merged) map.set(p.id, p);
        return Array.from(map.values());
      });

      if (result.places.length > 0) {
        setActiveMapCornerId(result.places[0].id);
        setAppliedCityFilter('');
        setDiscoveryStatusMessage(
          `Found ${result.places.length} OpenStreetMap cafés & spots near ${query}.`
        );
      } else {
        setNearbyAnchor(null);
        setDetectedLocationLabel(null);
        setDiscoveryStatusMessage(
          `No independent cafés mapped in OpenStreetMap around "${query}". Showing local matches if available.`
        );
      }
    } catch (err) {
      setDiscoveryError(
        err instanceof Error
          ? err.message
          : 'Could not complete OpenStreetMap lookup. Showing local matching listings.'
      );
    } finally {
      setIsSearchingOsm(false);
    }
  }, []);

  const exploreNearby = useCallback(async () => {
    if (isLocatingNearby) return;

    setDiscoveryError(null);
    setDiscoveryStatusMessage('Detecting your location...');
    setNearbyPermissionHelp(null);
    setCanRetryNearby(false);
    setIsLocatingNearby(true);

    const outcome = await detectCurrentLocation();

    if (!outcome.ok) {
      setIsLocatingNearby(false);
      setDiscoveryStatusMessage(null);
      setDiscoveryError(outcome.message);
      setNearbyPermissionHelp(outcome.permissionInstructions ?? null);
      setCanRetryNearby(outcome.canRetry);
      return;
    }

    const coords = outcome.coordinates;
    setMapCenter(coords);
    setNearbyAnchor(coords);
    setSubTab('discover');

    const reverseResult = await reverseGeocodeLocation(coords);
    setDetectedLocationLabel(reverseResult.label);

    try {
      const nearby = await discoverNearbyPlacesFromOsm(coords, 0.055);
      setLiveDiscoveredPlaces((prev) => {
        const map = new Map<string, HiddenCornerPlace>();
        for (const p of [...nearby, ...prev]) map.set(p.id, p);
        return Array.from(map.values());
      });
      setAppliedCityFilter('');
      if (nearby.length > 0) {
        const sorted = [...nearby].sort(
          (a, b) =>
            haversineDistanceKm(coords, a.coordinates) -
            haversineDistanceKm(coords, b.coordinates)
        );
        setActiveMapCornerId(sorted[0].id);
        setDiscoveryStatusMessage(
          `Detected ${reverseResult.label} · showing ${nearby.length} nearby spots sorted by proximity.`
        );
      } else {
        setDiscoveryStatusMessage(
          `Detected ${reverseResult.label}, but no OpenStreetMap cafés or local gems were found within 6 km.`
        );
      }
    } catch (err) {
      console.error('[Ethospace HiddenCorners] Nearby lookup failed:', err);
      setDiscoveryError(
        'Detected your location, though OpenStreetMap could not be reached right now. Please retry in a moment.'
      );
      setCanRetryNearby(true);
    } finally {
      setIsLocatingNearby(false);
    }
  }, [isLocatingNearby]);

  const submitCommunityCorner = useCallback((input: HiddenCornerSubmissionInput) => {
    const created = saveCommunityHiddenCorner(input);
    setCommunityPlaces((prev) => [created, ...prev]);
    setMapCenter(created.coordinates);
    setActiveMapCornerId(created.id);
    return created;
  }, []);

  const submitCafeExperience = useCallback(
    (placeId: string, reflection: string, atmosphereFelt: string) => {
      const next = addCafeCommunityExperience(placeId, reflection, atmosphereFelt);
      setExperiencesMap(next);
    },
    []
  );

  const clearNearbyFilter = useCallback(() => {
    setNearbyAnchor(null);
    setDetectedLocationLabel(null);
    setDiscoveryStatusMessage(null);
    setDiscoveryError(null);
    setNearbyPermissionHelp(null);
    setCanRetryNearby(false);
  }, []);

  const clearHiddenCornerFilters = useCallback(() => {
    setCitySearchInput('');
    setAppliedCityFilter('');
    setEmotionQuery('');
    setSelectedCategory('All');
    setNearbyAnchor(null);
    setDetectedLocationLabel(null);
    setDiscoveryError(null);
    setNearbyPermissionHelp(null);
    setCanRetryNearby(false);
    setDiscoveryStatusMessage(null);
  }, []);

  return {
    subTab,
    setSubTab,
    citySearchInput,
    setCitySearchInput,
    appliedCityFilter,
    emotionQuery,
    setEmotionQuery,
    selectedCategory,
    setSelectedCategory,
    viewMode,
    setViewMode,
    allCorners,
    matchedResults,
    displayedCorners,
    savedCorners,
    savedIds,
    toggleSaveCorner,
    mapCenter,
    setMapCenter,
    activeMapCornerId,
    setActiveMapCornerId,
    detailCorner,
    detailCornerId,
    setDetailCornerId,
    isSearchingOsm,
    isLocatingNearby,
    nearbyAnchor,
    detectedLocationLabel,
    nearbyPermissionHelp,
    canRetryNearby,
    distanceKmById,
    discoveryStatusMessage,
    discoveryError,
    searchCityOrNeighbourhood,
    exploreNearby,
    clearNearbyFilter,
    submitCommunityCorner,
    submitCafeExperience,
    clearHiddenCornerFilters,
  };
}
