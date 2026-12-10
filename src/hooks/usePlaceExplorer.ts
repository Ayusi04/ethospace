import { useCallback, useMemo, useState } from 'react';
import { WEST_BENGAL_PLACES } from '../data/westBengalPlaces';
import {
  computeObservatorySummary,
  filterAndSortPlaces,
} from '../services/placeAnalyticsService';
import {
  ActiveSection,
  PlaceCategory,
  PlaceRecord,
  SortOption,
} from '../types/place';

export function usePlaceExplorer() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('explore');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PlaceCategory | 'All'>('All');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'restorative' | 'mixed' | 'tense'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('pei-desc');
  const [selectedDetailPlaceId, setSelectedDetailPlaceId] = useState<string | null>(null);
  const [mapActivePlaceId, setMapActivePlaceId] = useState<string | null>(
    WEST_BENGAL_PLACES[0]?.id ?? null
  );
  const [mapViewMode, setMapViewMode] = useState<'map' | 'list'>('map');
  const [isMethodologyOpen, setIsMethodologyOpen] = useState(false);

  const filteredPlaces = useMemo(
    () =>
      filterAndSortPlaces(WEST_BENGAL_PLACES, {
        query: searchQuery,
        category: selectedCategory,
        sentimentFilter,
        sortBy,
      }),
    [searchQuery, selectedCategory, sentimentFilter, sortBy]
  );

  const observatorySummary = useMemo(
    () => computeObservatorySummary(filteredPlaces),
    [filteredPlaces]
  );

  const globalSummary = useMemo(
    () => computeObservatorySummary(WEST_BENGAL_PLACES),
    []
  );

  const detailPlace: PlaceRecord | null = useMemo(() => {
    if (!selectedDetailPlaceId) return null;
    return WEST_BENGAL_PLACES.find((p) => p.id === selectedDetailPlaceId) ?? null;
  }, [selectedDetailPlaceId]);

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

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSentimentFilter('all');
    setSortBy('pei-desc');
  }, []);

  return {
    allPlaces: WEST_BENGAL_PLACES,
    filteredPlaces,
    observatorySummary,
    globalSummary,
    activeSection,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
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
    resetFilters,
    isMethodologyOpen,
    setIsMethodologyOpen,
  };
}
