import { useCallback, useMemo, useState } from 'react';
import { WEST_BENGAL_PLACES } from '../data/westBengalPlaces';
import {
  computeObservatorySummary,
  filterAndSortPlaces,
  loadStoredContributions,
  mergeContributionsIntoPlaces,
  saveContributionToStorage,
  StoredContribution,
} from '../services/placeAnalyticsService';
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

export function usePlaceExplorer() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('home');
  const [explorePage, setExplorePage] = useState<ExplorePageNumber>(1);
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('overview');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PlaceCategory | 'All'>('All');
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionCategory | 'All'>('All');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'restorative' | 'mixed' | 'tense'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('pei-desc');
  const [selectedDetailPlaceId, setSelectedDetailPlaceId] = useState<string | null>(null);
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

  const [savedAtlasIds, setSavedAtlasIds] = useState<string[]>(() =>
    loadSavedAtlasIds()
  );

  const allPlaces = useMemo(
    () => mergeContributionsIntoPlaces(WEST_BENGAL_PLACES, contributions),
    [contributions]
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

  const savedAtlasPlaces = useMemo(
    () => allPlaces.filter((p) => savedAtlasIds.includes(p.id)),
    [allPlaces, savedAtlasIds]
  );

  const toggleSaveAtlasPlace = useCallback((placeId: string) => {
    setSavedAtlasIds((prev) => {
      const exists = prev.includes(placeId);
      const next = exists ? prev.filter((id) => id !== placeId) : [placeId, ...prev];
      persistSavedAtlasIds(next);
      return next;
    });
  }, []);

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
    resetFilters,
    isMethodologyOpen,
    setIsMethodologyOpen,
  };
}
