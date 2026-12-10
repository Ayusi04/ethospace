import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RADAR_REGIONAL_ANCHORS } from '../data/vibeRadarConfig';
import {
  fetchNearbyPlacesForRadar,
  formatDistance,
  geocodeRadarLocation,
  loadVibeCollection,
  rankAndExplainPlaces,
  removeVibeCollectionById,
  reverseGeocodeNominatim,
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
  const [manualQuery, setManualQuery] = useState('');

  const [selectedVibes, setSelectedVibes] = useState<RadarVibe[]>([
    'Peaceful',
    'Cozy',
  ]);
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
    async (targetAnchor: RadarAnchor, targetRadiusKm: number) => {
      const anchorKey = `${targetAnchor.coordinates.lat.toFixed(3)},${targetAnchor.coordinates.lng.toFixed(3)}`;
      if (
        fetchedHorizonRef.current.key === anchorKey &&
        fetchedHorizonRef.current.radius >= targetRadiusKm
      ) {
        return;
      }

      setIsDiscovering(true);
      setDiscoveryError(null);
      setDiscoveryWarning(null);
      try {
        const { places, partialWarning } = await fetchNearbyPlacesForRadar(
          targetAnchor.coordinates,
          targetRadiusKm
        );
        setRawPlaces(places);
        setDiscoveryWarning(partialWarning);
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

  const discoverAroundMe = useCallback(() => {
    setLocationError(null);
    setSurpriseResult(null);

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setLocationState('unsupported');
      setLocationError(
        'Your browser does not expose geolocation. Use the manual neighbourhood search below.'
      );
      return;
    }

    setLocationState('locating');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        const accuracyMeters = Math.round(position.coords.accuracy || 0);
        setLocationState('granted');
        setLocationError(null);

        const areaLabel = await reverseGeocodeNominatim(coords);
        const liveAnchor: RadarAnchor = {
          coordinates: coords,
          label: areaLabel,
          source: 'gps-live',
          accuracyMeters,
        };
        setAnchor(liveAnchor);
        await runDiscoveryForAnchor(liveAnchor, radiusKm);
      },
      (geoErr) => {
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setLocationState('denied');
          setLocationError(
            'Location permission was declined. Search any city or neighbourhood below—your coordinates are never stored.'
          );
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setLocationState('timeout');
          setLocationError(
            'Location detection timed out. Try again or enter a neighbourhood manually.'
          );
        } else {
          setLocationState('unavailable');
          setLocationError(
            'Current GPS position is unavailable in this environment. Use manual location search or choose a neighbourhood below.'
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, [radiusKm, runDiscoveryForAnchor]);

  const searchManualLocation = useCallback(
    async (queryInput?: string) => {
      const q = (queryInput ?? manualQuery).trim();
      if (!q) {
        setLocationError('Enter a city, street, or neighbourhood to scan.');
        return;
      }
      setLocationState('locating');
      setLocationError(null);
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
        await runDiscoveryForAnchor(resolved, radiusKm);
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
      setSurpriseResult(null);
      setLocationState('manual');
      const nextAnchor: RadarAnchor = {
        coordinates: found.coordinates,
        label: found.label,
        source: 'regional-anchor',
      };
      setAnchor(nextAnchor);
      await runDiscoveryForAnchor(nextAnchor, radiusKm);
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
