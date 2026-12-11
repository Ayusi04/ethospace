import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RADAR_REGIONAL_ANCHORS } from '../data/vibeRadarConfig';
import {
  detectCurrentLocation,
  reverseGeocodeLocation,
} from '../services/geolocationService';
import {
  fetchNearbyPlacesForRadar,
  formatDistance,
  geocodeRadarLocation,
  loadVibeCollection,
  rankAndExplainPlaces,
  removeVibeCollectionById,
  toggleVibeCollectionPlace,
} from '../services/vibeRadarService';
import {
  LocationPermissionState,
  RadarAnchor,
  RadarPlaceCategory,
  RadarPlaceRecord,
  RadarPreferences,
  RadarVibe,
  RawRadarPlace,
  SavedRadarPlace,
} from '../types/vibeRadar';

const DEFAULT_PREFERENCES: RadarPreferences = {
  freeEntryOnly: false,
  wifiListedOnly: false,
  outdoorOnly: false,
  wheelchairAccessibleOnly: false,
  openNowOnly: false,
};

export function useVibeRadar() {
  const [anchor, setAnchor] = useState<RadarAnchor | null>(null);
  const [locationState, setLocationState] = useState<LocationPermissionState>('idle');
  const [locationError, setLocationError] = useState<string | null>(null);
  const [permissionInstructions, setPermissionInstructions] = useState<string | null>(null);
  const [canRetryLocation, setCanRetryLocation] = useState(false);
  const [manualQuery, setManualQuery] = useState('');

  const [selectedVibes, setSelectedVibes] = useState<RadarVibe[]>([]);
  const [radiusKm, setRadiusKm] = useState<number>(3);
  const [isCustomRadius, setIsCustomRadius] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<RadarPlaceCategory[]>([]);
  const [preferences, setPreferences] = useState<RadarPreferences>(DEFAULT_PREFERENCES);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const [rawPlaces, setRawPlaces] = useState<RawRadarPlace[]>([]);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveryWarning, setDiscoveryWarning] = useState<string | null>(null);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);

  const [activePlaceId, setActivePlaceId] = useState<string | null>(null);
  const [detailPlaceId, setDetailPlaceId] = useState<string | null>(null);

  const [surpriseResult, setSurpriseResult] = useState<{
    place: RadarPlaceRecord;
    reason: string;
  } | null>(null);

  const [collection, setCollection] = useState<SavedRadarPlace[]>(() =>
    loadVibeCollection()
  );
  const [isCollectionOpen, setIsCollectionOpen] = useState(false);

  const fetchedHorizonRef = useRef<{ key: string; radius: number }>({
    key: '',
    radius: 0,
  });

  const runDiscoveryForAnchor = useCallback(
    async (
      targetAnchor: RadarAnchor,
      targetRadiusKm: number,
      forceRefresh = false
    ) => {
      const anchorKey = `${targetAnchor.coordinates.lat.toFixed(3)},${targetAnchor.coordinates.lng.toFixed(3)}`;
      if (
        !forceRefresh &&
        fetchedHorizonRef.current.key === anchorKey &&
        fetchedHorizonRef.current.radius >= targetRadiusKm
      ) {
        return;
      }

      setIsDiscovering(true);
      setDiscoveryError(null);
      if (targetAnchor.reverseGeocodeResolved !== false) {
        setDiscoveryWarning(null);
      }
      try {
        const { places, partialWarning } = await fetchNearbyPlacesForRadar(
          targetAnchor.coordinates,
          targetRadiusKm
        );
        setRawPlaces(places);
        if (partialWarning) {
          setDiscoveryWarning(partialWarning);
        }
        fetchedHorizonRef.current = {
          key: anchorKey,
          radius: Math.max(targetRadiusKm, 5),
        };
      } catch (err) {
        setDiscoveryError(
          err instanceof Error
            ? err.message
            : 'Unable to fetch nearby OpenStreetMap places.'
        );
      } finally {
        setIsDiscovering(false);
      }
    },
    []
  );

  const discoverAroundMe = useCallback(async () => {
    if (locationState === 'locating') return;

    setLocationError(null);
    setPermissionInstructions(null);
    setCanRetryLocation(false);
    setDiscoveryWarning(null);
    setDiscoveryError(null);
    setSurpriseResult(null);
    setLocationState('locating');

    const outcome = await detectCurrentLocation();

    if (!outcome.ok) {
      setLocationState(
        outcome.kind === 'insecure-context' ? 'insecure-context' : outcome.kind
      );
      setLocationError(outcome.message);
      setPermissionInstructions(outcome.permissionInstructions ?? null);
      setCanRetryLocation(outcome.canRetry);
      return;
    }

    const reverseResult = await reverseGeocodeLocation(outcome.coordinates);
    setLocationState('granted');
    setLocationError(null);
    setPermissionInstructions(null);
    setCanRetryLocation(false);

    if (!reverseResult.resolved) {
      setDiscoveryWarning(
        'Detected your coordinates, though neighbourhood naming could not be resolved right now. Showing nearby places around your position.'
      );
    }

    const liveAnchor: RadarAnchor = {
      coordinates: outcome.coordinates,
      label: reverseResult.label,
      source: 'gps-live',
      accuracyMeters: outcome.accuracyMeters,
      reverseGeocodeResolved: reverseResult.resolved,
    };
    setAnchor(liveAnchor);
    await runDiscoveryForAnchor(liveAnchor, radiusKm, true);
  }, [locationState, radiusKm, runDiscoveryForAnchor]);

  const searchManualLocation = useCallback(
    async (queryInput?: string) => {
      const q = (queryInput ?? manualQuery).trim();
      if (!q) {
        setLocationError('Enter a city, street, or neighbourhood to scan.');
        setPermissionInstructions(null);
        setCanRetryLocation(false);
        return;
      }
      setLocationState('locating');
      setLocationError(null);
      setPermissionInstructions(null);
      setCanRetryLocation(false);
      setSurpriseResult(null);

      try {
        const resolved = await geocodeRadarLocation(q);
        if (!resolved) {
          setLocationState('manual');
          setLocationError(
            `No OpenStreetMap location matched "${q}". Try adding the city name.`
          );
          return;
        }
        setLocationState('manual');
        setAnchor(resolved);
        await runDiscoveryForAnchor(resolved, radiusKm, true);
      } catch (err) {
        setLocationState('manual');
        setLocationError(
          err instanceof Error ? err.message : 'Unable to geocode that location.'
        );
      }
    },
    [manualQuery, radiusKm, runDiscoveryForAnchor]
  );

  const selectRegionalAnchor = useCallback(
    async (presetId: string) => {
      const found = RADAR_REGIONAL_ANCHORS.find((a) => a.id === presetId);
      if (!found) return;
      setLocationError(null);
      setPermissionInstructions(null);
      setCanRetryLocation(false);
      setSurpriseResult(null);
      setLocationState('manual');
      const nextAnchor: RadarAnchor = {
        coordinates: found.coordinates,
        label: found.label,
        source: 'regional-anchor',
        reverseGeocodeResolved: true,
      };
      setAnchor(nextAnchor);
      await runDiscoveryForAnchor(nextAnchor, radiusKm, true);
    },
    [radiusKm, runDiscoveryForAnchor]
  );

  const updateRadius = useCallback(
    async (nextRadiusKm: number, customMode = false) => {
      const clamped = Math.min(25, Math.max(0.5, nextRadiusKm));
      setRadiusKm(clamped);
      setIsCustomRadius(customMode);
      setSurpriseResult(null);
      if (anchor) {
        await runDiscoveryForAnchor(anchor, clamped);
      }
    },
    [anchor, runDiscoveryForAnchor]
  );

  const toggleVibe = useCallback((vibe: RadarVibe) => {
    setSurpriseResult(null);
    setSelectedVibes((prev) =>
      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : [...prev, vibe]
    );
  }, []);

  const clearVibes = useCallback(() => {
    setSurpriseResult(null);
    setSelectedVibes([]);
  }, []);

  const toggleCategory = useCallback((cat: RadarPlaceCategory) => {
    setSurpriseResult(null);
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }, []);

  const togglePreference = useCallback((key: keyof RadarPreferences) => {
    setSurpriseResult(null);
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const resetAllFilters = useCallback(() => {
    setSelectedVibes([]);
    setSelectedCategories([]);
    setPreferences(DEFAULT_PREFERENCES);
    setSurpriseResult(null);
  }, []);

  const filteredPlaces: RadarPlaceRecord[] = useMemo(() => {
    if (!anchor) return [];
    return rankAndExplainPlaces(
      rawPlaces,
      anchor.coordinates,
      radiusKm,
      selectedVibes,
      selectedCategories,
      preferences
    );
  }, [
    anchor,
    rawPlaces,
    radiusKm,
    selectedVibes,
    selectedCategories,
    preferences,
  ]);

  useEffect(() => {
    if (filteredPlaces.length === 0) {
      setActivePlaceId(null);
      return;
    }
    if (!activePlaceId || !filteredPlaces.some((p) => p.id === activePlaceId)) {
      setActivePlaceId(filteredPlaces[0].id);
    }
  }, [filteredPlaces, activePlaceId]);

  const triggerSurpriseMe = useCallback(() => {
    if (filteredPlaces.length === 0) return;
    const pool =
      filteredPlaces.length > 1 && surpriseResult
        ? filteredPlaces.filter((p) => p.id !== surpriseResult.place.id)
        : filteredPlaces;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (!picked) return;

    const vibeText =
      picked.matchedVibes.length > 0
        ? `matches your ${picked.matchedVibes.join(' + ')} mood`
        : 'fits within your current discovery scan';

    const amenityNote =
      picked.facilities.some((f) => f.available === true)
        ? ` with ${picked.facilities
            .filter((f) => f.available === true)
            .slice(0, 2)
            .map((f) => f.label.toLowerCase())
            .join(' & ')}`
        : '';

    const reason = `Selected from ${filteredPlaces.length} verified nearby spots: ${picked.name} is ${formatDistance(
      picked.distanceKm
    )} away, ${vibeText}${amenityNote}.`;

    setActivePlaceId(picked.id);
    setSurpriseResult({ place: picked, reason });
  }, [filteredPlaces, surpriseResult]);

  const toggleSavePlace = useCallback((place: RadarPlaceRecord) => {
    const updated = toggleVibeCollectionPlace(place);
    setCollection(updated);
  }, []);

  const removeCollectionItem = useCallback((id: string) => {
    const updated = removeVibeCollectionById(id);
    setCollection(updated);
  }, []);

  const savedIds = useMemo(() => collection.map((item) => item.id), [collection]);

  const detailPlace = useMemo(
    () => filteredPlaces.find((p) => p.id === detailPlaceId) ?? null,
    [filteredPlaces, detailPlaceId]
  );

  return {
    anchor,
    locationState,
    locationError,
    permissionInstructions,
    canRetryLocation,
    manualQuery,
    setManualQuery,
    discoverAroundMe,
    searchManualLocation,
    selectRegionalAnchor,
    selectedVibes,
    toggleVibe,
    clearVibes,
    radiusKm,
    isCustomRadius,
    updateRadius,
    selectedCategories,
    toggleCategory,
    preferences,
    togglePreference,
    resetAllFilters,
    viewMode,
    setViewMode,
    filteredPlaces,
    isDiscovering,
    discoveryWarning,
    discoveryError,
    activePlaceId,
    setActivePlaceId,
    detailPlace,
    setDetailPlaceId,
    surpriseResult,
    setSurpriseResult,
    triggerSurpriseMe,
    collection,
    savedIds,
    toggleSavePlace,
    removeCollectionItem,
    isCollectionOpen,
    setIsCollectionOpen,
  };
}
