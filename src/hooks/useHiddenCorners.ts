import { useCallback, useMemo, useState } from 'react';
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

  const displayedCorners = useMemo(() => {
    const base = matchedResults.map((r) => r.place);
    if (subTab === 'saved') {
      return base.filter((p) => savedIds.includes(p.id));
    }
    return base;
  }, [matchedResults, subTab, savedIds]);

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

    if (!query) {
      return;
    }

    setIsSearchingOsm(true);
    try {
      const result = await searchCityOrNeighbourhoodCorners(query);
      setMapCenter(result.center);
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
          `Found ${result.places.length} OpenStreetMap cafés & bakeries near ${query}.`
        );
      } else {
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

  const exploreNearby = useCallback(() => {
    setDiscoveryError(null);
    setDiscoveryStatusMessage(null);

    if (!('geolocation' in navigator)) {
      setDiscoveryError(
        'Geolocation is not supported in this browser. Try searching by city or neighbourhood instead.'
      );
      return;
    }

    setIsLocatingNearby(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords: Coordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setMapCenter(coords);
        try {
          const nearby = await discoverNearbyPlacesFromOsm(coords, 0.035);
          setLiveDiscoveredPlaces((prev) => {
            const map = new Map<string, HiddenCornerPlace>();
            for (const p of [...nearby, ...prev]) map.set(p.id, p);
            return Array.from(map.values());
          });
          setAppliedCityFilter('');
          if (nearby.length > 0) {
            setActiveMapCornerId(nearby[0].id);
            setDiscoveryStatusMessage(
              `Discovered ${nearby.length} independent places near your current coordinates.`
            );
          } else {
            setDiscoveryStatusMessage(
              'No independent cafés or bakeries found in OpenStreetMap within ~3.5 km of your location.'
            );
          }
        } catch {
          setDiscoveryError(
            'Unable to reach OpenStreetMap right now. You can still browse verified West Bengal corners below.'
          );
        } finally {
          setIsLocatingNearby(false);
        }
      },
      (geoError) => {
        setIsLocatingNearby(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setDiscoveryError(
            'Location permission was declined. Use city or neighbourhood search below to explore any area.'
          );
        } else if (geoError.code === geoError.TIMEOUT) {
          setDiscoveryError(
            'Location lookup timed out. Please search a city or neighbourhood manually.'
          );
        } else {
          setDiscoveryError(
            'Could not determine your location. Please search a city or neighbourhood manually.'
          );
        }
      },
      { enableHighAccuracy: false, timeout: 9000, maximumAge: 60000 }
    );
  }, []);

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

  const clearHiddenCornerFilters = useCallback(() => {
    setCitySearchInput('');
    setAppliedCityFilter('');
    setEmotionQuery('');
    setSelectedCategory('All');
    setDiscoveryError(null);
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
    discoveryStatusMessage,
    discoveryError,
    searchCityOrNeighbourhood,
    exploreNearby,
    submitCommunityCorner,
    submitCafeExperience,
    clearHiddenCornerFilters,
  };
}
