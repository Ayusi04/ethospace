import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WEST_BENGAL_PLACES } from '../data/westBengalPlaces';
import { seedSupabasePhotosInSession } from '../services/googlePlacesService';
import {
  computeObservatorySummary,
  filterAndSortPlaces,
  loadStoredContributions,
  mergeContributionsIntoPlaces,
  saveContributionToStorage,
  StoredContribution,
} from '../services/placeAnalyticsService';
import { mergeSupabasePlacesWithAtlas } from '../services/supabasePlaceMapper';
import {
  addFavourite,
  fetchAllPlacePhotos,
  fetchFavourites,
  fetchPlaces,
  isUuid,
  removeFavourite,
  resolveSupabasePlaceUuid,
  syncFavourites,
} from '../services/supabaseService';
import { DatabasePlace } from '../types/supabase';
import {
  ActiveSection,
  EmotionCategory,
  ExperienceSubmissionInput,
  ExplorePageNumber,
  PlaceCategory,
  PlaceRecord,
  ProfileSubTab,
  SortOption,
} from '../types/place';

const SAVED_ATLAS_STORAGE_KEY = 'ethospace_saved_atlas_places_v1';

function loadSavedAtlasIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_ATLAS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedAtlasIds(ids: string[]): void {
  try {
    window.localStorage.setItem(SAVED_ATLAS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

function getInitialStateFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const section = params.get('section') as ActiveSection;
    const validSections: ActiveSection[] = ['home', 'explore', 'saved', 'profile'];
    const activeSec = validSections.includes(section) ? section : 'home';
    const pageParam = parseInt(params.get('page') || '1', 10);
    const page: ExplorePageNumber = (pageParam >= 1 && pageParam <= 5 ? pageParam : 1) as ExplorePageNumber;
    const placeId = params.get('place') || null;
    return { activeSec, page, placeId };
  } catch {
    return { activeSec: 'home' as ActiveSection, page: 1 as ExplorePageNumber, placeId: null };
  }
}

export function usePlaceExplorer(authUserId: string | null = null) {
  const initialNav = useMemo(() => getInitialStateFromUrl(), []);
  const [activeSection, setActiveSection] = useState<ActiveSection>(initialNav.activeSec);
  const [explorePage, setExplorePage] = useState<ExplorePageNumber>(initialNav.page);
  const [selectedDetailPlaceId, setSelectedDetailPlaceId] = useState<string | null>(initialNav.placeId);
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('overview');

  const isPopStateRef = useRef(false);

  const syncHistory = useCallback((sec: ActiveSection, page: ExplorePageNumber, placeId: string | null) => {
    try {
      const params = new URLSearchParams();
      if (sec !== 'home') {
        params.set('section', sec);
      }
      if (sec === 'explore' && page !== 1) {
        params.set('page', String(page));
      }
      if (placeId) {
        params.set('place', placeId);
      }
      const search = params.toString();
      const newUrl = search ? `/?${search}` : window.location.pathname;

      const currentSearch = window.location.search;
      const targetSearch = search ? `?${search}` : '';
      if (currentSearch === targetSearch) return;

      window.history.pushState(
        { section: sec, explorePage: page, detailPlaceId: placeId },
        '',
        newUrl
      );
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      isPopStateRef.current = true;
      const state = event.state as {
        section?: ActiveSection;
        explorePage?: ExplorePageNumber;
        detailPlaceId?: string | null;
      } | null;
      if (state && typeof state.section === 'string') {
        setActiveSection(state.section);
        if (state.explorePage) setExplorePage(state.explorePage);
        setSelectedDetailPlaceId(state.detailPlaceId ?? null);
      } else {
        const nav = getInitialStateFromUrl();
        setActiveSection(nav.activeSec);
        setExplorePage(nav.page);
        setSelectedDetailPlaceId(nav.placeId);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (isPopStateRef.current) {
      isPopStateRef.current = false;
      return;
    }
    syncHistory(activeSection, explorePage, selectedDetailPlaceId);
  }, [activeSection, explorePage, selectedDetailPlaceId, syncHistory]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PlaceCategory | 'All'>('All');
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionCategory | 'All'>('All');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'restorative' | 'mixed' | 'tense'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('pei-desc');
  const [mapActivePlaceId, setMapActivePlaceId] = useState<string | null>(
    WEST_BENGAL_PLACES[0]?.id ?? null
  );
  const [mapViewMode, setMapViewMode] = useState<'map' | 'list'>('map');
  const [isMethodologyOpen, setIsMethodologyOpen] = useState(false);
  const [sharePresetPlaceId, setSharePresetPlaceId] = useState<string>(
    WEST_BENGAL_PLACES[0]?.id ?? ''
  );

  const [contributions, setContributions] = useState<StoredContribution[]>(() =>
    loadStoredContributions()
  );

  // Guest localStorage bookmarks — always preserved across login and logout
  const [guestSavedAtlasIds, setGuestSavedAtlasIds] = useState<string[]>(() =>
    loadSavedAtlasIds()
  );
  // Authenticated user's public.favourites place_ids (strictly UUIDs, memory-only per session)
  const [dbFavouritePlaceIds, setDbFavouritePlaceIds] = useState<string[]>([]);
  const [isSyncingFavourites, setIsSyncingFavourites] = useState<boolean>(false);
  const [favouritesError, setFavouritesError] = useState<string | null>(null);

  const migratedUuidsByUserRef = useRef<Map<string, Set<string>>>(new Map());
  const loadedFavouritesForUserRef = useRef<string | null>(null);
  const pendingFavToggleRef = useRef<Set<string>>(new Set());

  const [supabasePlaces, setSupabasePlaces] = useState<DatabasePlace[]>([]);
  const [isLoadingSupabase, setIsLoadingSupabase] = useState<boolean>(true);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const retrySupabaseLoad = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadLivePlacesAndPhotos() {
      setIsLoadingSupabase(true);
      setSupabaseError(null);
      try {
        const [{ places, error: placesError }, { photos, error: photosError }] =
          await Promise.all([fetchPlaces(false), fetchAllPlacePhotos()]);

        if (cancelled) return;

        if (placesError || photosError) {
          if (placesError) {
            console.error('[Ethospace Supabase] Places load failed:', placesError);
          }
          if (photosError) {
            console.error('[Ethospace Supabase] Place photos load failed:', photosError);
          }
          setSupabaseError(
            placesError ??
              photosError ??
              'Unable to load live destinations from the database.'
          );
        }

        if (places.length > 0) {
          const merged = mergeSupabasePlacesWithAtlas(WEST_BENGAL_PLACES, places);
          const aliasMap: Record<string, string[]> = {};
          for (const p of merged) {
            if (p.supabasePlaceId && p.id !== p.supabasePlaceId) {
              aliasMap[p.supabasePlaceId] = [
                ...(aliasMap[p.supabasePlaceId] ?? []),
                p.id,
              ];
            }
          }
          if (photos.length > 0) {
            seedSupabasePhotosInSession(photos, aliasMap);
          }
          setSupabasePlaces(places);
        } else if (photos.length > 0) {
          seedSupabasePhotosInSession(photos);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : String(err);
          console.error('[Ethospace Supabase] Unexpected load failure:', message);
          setSupabaseError(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingSupabase(false);
        }
      }
    }

    loadLivePlacesAndPhotos();
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const basePlaces = useMemo(
    () => mergeSupabasePlacesWithAtlas(WEST_BENGAL_PLACES, supabasePlaces),
    [supabasePlaces]
  );

  const allPlaces = useMemo(
    () => mergeContributionsIntoPlaces(basePlaces, contributions),
    [basePlaces, contributions]
  );

  const filteredPlaces = useMemo(
    () =>
      filterAndSortPlaces(allPlaces, {
        query: searchQuery,
        category: selectedCategory,
        emotionCategory: selectedEmotion,
        sentimentFilter,
        sortBy,
      }),
    [allPlaces, searchQuery, selectedCategory, selectedEmotion, sentimentFilter, sortBy]
  );

  const observatorySummary = useMemo(
    () => computeObservatorySummary(filteredPlaces),
    [filteredPlaces]
  );

  const globalSummary = useMemo(
    () => computeObservatorySummary(allPlaces),
    [allPlaces]
  );

  const detailPlace: PlaceRecord | null = useMemo(() => {
    if (!selectedDetailPlaceId) return null;
    return allPlaces.find((p) => p.id === selectedDetailPlaceId) ?? null;
  }, [allPlaces, selectedDetailPlaceId]);

  // Sync eligible guest bookmarks to Supabase and load authenticated favourites on login;
  // clear authenticated DB favourites from memory on logout without deleting guest localStorage.
  useEffect(() => {
    if (!authUserId || !isUuid(authUserId)) {
      setDbFavouritePlaceIds([]);
      setFavouritesError(null);
      setIsSyncingFavourites(false);
      loadedFavouritesForUserRef.current = null;
      return;
    }

    if (isLoadingSupabase) {
      return;
    }

    let cancelled = false;

    const eligibleGuestUuids = Array.from(
      new Set(
        guestSavedAtlasIds
          .map((savedId) => {
            const matchedPlace = allPlaces.find((p) => p.id === savedId);
            if (matchedPlace) {
              return resolveSupabasePlaceUuid(matchedPlace);
            }
            return isUuid(savedId) ? savedId : null;
          })
          .filter((uuid): uuid is string => Boolean(uuid && isUuid(uuid)))
      )
    );

    const alreadyMigrated =
      migratedUuidsByUserRef.current.get(authUserId) ?? new Set<string>();
    const toMigrate = eligibleGuestUuids.filter((uuid) => !alreadyMigrated.has(uuid));
    const needsInitialLoad = loadedFavouritesForUserRef.current !== authUserId;

    if (needsInitialLoad) {
      setDbFavouritePlaceIds([]);
    }

    if (toMigrate.length === 0 && !needsInitialLoad) {
      return;
    }

    async function reconcileFavourites() {
      setIsSyncingFavourites(true);
      setFavouritesError(null);

      try {
        if (toMigrate.length > 0) {
          const syncRes = await syncFavourites(authUserId!, toMigrate);
          if (cancelled) return;
          if (syncRes.error) {
            setFavouritesError(syncRes.error);
          } else {
            const nextSet = new Set(alreadyMigrated);
            for (const uuid of toMigrate) nextSet.add(uuid);
            migratedUuidsByUserRef.current.set(authUserId!, nextSet);
          }
        }

        const favRes = await fetchFavourites(authUserId!);
        if (cancelled) return;

        if (favRes.error) {
          setFavouritesError(favRes.error);
        } else {
          const validUuids = Array.from(
            new Set(
              favRes.favourites
                .map((row) => row.place_id)
                .filter((id): id is string => isUuid(id))
            )
          );
          setDbFavouritePlaceIds(validUuids);
          loadedFavouritesForUserRef.current = authUserId!;
        }
      } finally {
        if (!cancelled) {
          setIsSyncingFavourites(false);
        }
      }
    }

    reconcileFavourites();

    return () => {
      cancelled = true;
    };
  }, [authUserId, isLoadingSupabase, allPlaces, guestSavedAtlasIds]);

  const savedAtlasIds = useMemo(() => {
    if (!authUserId) {
      return guestSavedAtlasIds;
    }

    const mappedDbIds = dbFavouritePlaceIds.map((uuid) => {
      const matched = allPlaces.find(
        (p) => p.supabasePlaceId === uuid || p.id === uuid
      );
      return matched ? matched.id : uuid;
    });

    // Keep non-Supabase guest Atlas bookmarks (e.g., static wb-* items) locally visible
    const nonSupabaseGuestIds = guestSavedAtlasIds.filter((savedId) => {
      const matched = allPlaces.find((p) => p.id === savedId);
      if (matched) {
        return resolveSupabasePlaceUuid(matched) === null;
      }
      return !isUuid(savedId);
    });

    return Array.from(new Set([...mappedDbIds, ...nonSupabaseGuestIds]));
  }, [authUserId, guestSavedAtlasIds, dbFavouritePlaceIds, allPlaces]);

  const savedAtlasPlaces = useMemo(
    () => allPlaces.filter((p) => savedAtlasIds.includes(p.id)),
    [allPlaces, savedAtlasIds]
  );

  const toggleSaveAtlasPlace = useCallback(
    async (placeId: string) => {
      const targetPlace = allPlaces.find((p) => p.id === placeId);
      const supabaseUuid = resolveSupabasePlaceUuid(
        targetPlace ?? (isUuid(placeId) ? { id: placeId } : null)
      );

      // Guest mode or non-Supabase destination: store in localStorage only
      if (!authUserId || !supabaseUuid) {
        setGuestSavedAtlasIds((prev) => {
          const exists = prev.includes(placeId);
          const next = exists
            ? prev.filter((id) => id !== placeId)
            : [placeId, ...prev];
          persistSavedAtlasIds(next);
          return next;
        });
        return;
      }

      if (pendingFavToggleRef.current.has(supabaseUuid)) {
        return;
      }
      pendingFavToggleRef.current.add(supabaseUuid);
      setFavouritesError(null);

      const currentlySaved = dbFavouritePlaceIds.includes(supabaseUuid);

      // Optimistic UI update
      setDbFavouritePlaceIds((prev) =>
        currentlySaved
          ? prev.filter((id) => id !== supabaseUuid)
          : [supabaseUuid, ...prev]
      );

      try {
        if (currentlySaved) {
          const res = await removeFavourite(authUserId, supabaseUuid);
          if (res.error) {
            setDbFavouritePlaceIds((prev) =>
              prev.includes(supabaseUuid) ? prev : [supabaseUuid, ...prev]
            );
            setFavouritesError(res.error);
          }
        } else {
          const res = await addFavourite(authUserId, supabaseUuid);
          if (res.error) {
            setDbFavouritePlaceIds((prev) =>
              prev.filter((id) => id !== supabaseUuid)
            );
            setFavouritesError(res.error);
          }
        }
      } finally {
        pendingFavToggleRef.current.delete(supabaseUuid);
      }
    },
    [authUserId, allPlaces, dbFavouritePlaceIds]
  );

  const openPlaceDetail = useCallback((placeId: string) => {
    setSelectedDetailPlaceId(placeId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closePlaceDetail = useCallback(() => {
    setSelectedDetailPlaceId(null);
  }, []);

  const navigateToSection = useCallback((section: ActiveSection) => {
    setSelectedDetailPlaceId(null);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openExplorePage = useCallback((page: ExplorePageNumber) => {
    setSelectedDetailPlaceId(null);
    setExplorePage(page);
    setActiveSection('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openShareForPlace = useCallback((placeId?: string) => {
    if (placeId) {
      setSharePresetPlaceId(placeId);
    }
    setSelectedDetailPlaceId(null);
    setProfileSubTab('share');
    setActiveSection('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const submitExperience = useCallback((input: ExperienceSubmissionInput) => {
    const saved = saveContributionToStorage(input);
    setContributions((prev) => [saved, ...prev]);
    setMapActivePlaceId(input.placeId);
    return saved;
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedEmotion('All');
    setSentimentFilter('all');
    setSortBy('pei-desc');
  }, []);

  return {
    allPlaces,
    filteredPlaces,
    observatorySummary,
    globalSummary,
    activeSection,
    explorePage,
    setExplorePage,
    openExplorePage,
    profileSubTab,
    setProfileSubTab,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedEmotion,
    setSelectedEmotion,
    sentimentFilter,
    setSentimentFilter,
    sortBy,
    setSortBy,
    detailPlace,
    openPlaceDetail,
    closePlaceDetail,
    mapActivePlaceId,
    setMapActivePlaceId,
    mapViewMode,
    setMapViewMode,
    navigateToSection,
    openShareForPlace,
    sharePresetPlaceId,
    submitExperience,
    contributions,
    savedAtlasIds,
    savedAtlasPlaces,
    toggleSaveAtlasPlace,
    isSyncingFavourites,
    favouritesError,
    resetFilters,
    isMethodologyOpen,
    setIsMethodologyOpen,
    isLoadingSupabase,
    supabaseError,
    retrySupabaseLoad,
  };
}
