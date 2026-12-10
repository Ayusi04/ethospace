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
  PlaceCategory,
  PlaceRecord,
  SortOption,
} from '../types/place';

export function usePlaceExplorer() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('explore');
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

  const openShareForPlace = useCallback((placeId?: string) => {
    if (placeId) {
      setSharePresetPlaceId(placeId);
    }
    setSelectedDetailPlaceId(null);
    setActiveSection('share');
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
    resetFilters,
    isMethodologyOpen,
    setIsMethodologyOpen,
  };
}
