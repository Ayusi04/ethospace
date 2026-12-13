import { useEffect, useRef, useState } from 'react';
import {
  fetchPlaceFullDetails,
  getCachedPlaceMediaSummary,
  resolvePlaceMediaSummary,
  subscribeSupabasePhotosSeeded,
} from '../services/googlePlacesService';
import {
  PlaceFullDetails,
  PlaceLookupTarget,
  PlaceMediaSummary,
} from '../types/placeMedia';

interface UsePlaceMediaOptions {
  lazy?: boolean;
  enabled?: boolean;
}

export function usePlaceMedia(
  target: PlaceLookupTarget | null,
  options: UsePlaceMediaOptions = {}
) {
  const { lazy = true, enabled = true } = options;
  const elementRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(!lazy);

  const placeKey = target?.placeKey ?? '';
  const name = target?.name ?? '';
  const city = target?.city ?? '';
  const address = target?.address ?? '';
  const lat = target?.coordinates?.lat;
  const lng = target?.coordinates?.lng;
  const googlePlaceId = target?.googlePlaceId;
  const supabasePlaceId = target?.supabasePlaceId;
  const wikiPageId = target?.wikiPageId;
  const wikiTitle = target?.wikiTitle;
  const categoryHint = target?.categoryHint;
  const uploadedKey = (target?.uploadedPhotos ?? []).join('|');

  const [prevPlaceKey, setPrevPlaceKey] = useState(placeKey);
  const [summary, setSummary] = useState<PlaceMediaSummary | null>(() =>
    placeKey ? getCachedPlaceMediaSummary(placeKey) : null
  );
  const [isLoading, setIsLoading] = useState(false);

  if (prevPlaceKey !== placeKey) {
    setPrevPlaceKey(placeKey);
    setSummary(placeKey ? getCachedPlaceMediaSummary(placeKey) : null);
  }

  useEffect(() => {
    if (!lazy) {
      setIsVisible(true);
      return;
    }
    const el = elementRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '360px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [lazy, placeKey]);

  useEffect(() => {
    if (!enabled || !isVisible || !placeKey || !name) return;

    const cached = getCachedPlaceMediaSummary(placeKey);
    if (
      cached &&
      cached.photos.length > 0 &&
      (cached.resolvedFrom === 'supabase' || !supabasePlaceId)
    ) {
      setSummary(cached);
      return;
    }

    let cancelled = false;
    if (!cached || cached.photos.length === 0) {
      setIsLoading(true);
    }

    resolvePlaceMediaSummary({
      placeKey,
      name,
      city: city || undefined,
      address: address || undefined,
      coordinates:
        lat !== undefined && lng !== undefined ? { lat, lng } : undefined,
      googlePlaceId,
      supabasePlaceId,
      wikiPageId,
      wikiTitle,
      categoryHint,
      uploadedPhotos: uploadedKey ? uploadedKey.split('|') : undefined,
    })
      .then((res) => {
        if (!cancelled) {
          setSummary(res);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    const unsubscribe = subscribeSupabasePhotosSeeded(() => {
      if (cancelled) return;
      const updated = getCachedPlaceMediaSummary(placeKey);
      if (updated && updated.resolvedFrom === 'supabase' && updated.photos.length > 0) {
        setSummary(updated);
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [
    enabled,
    isVisible,
    placeKey,
    name,
    city,
    address,
    lat,
    lng,
    googlePlaceId,
    supabasePlaceId,
    wikiPageId,
    wikiTitle,
    categoryHint,
    uploadedKey,
  ]);

  return {
    elementRef,
    summary,
    isLoading,
  };
}

export function usePlaceFullDetails(target: PlaceLookupTarget | null) {
  const placeKey = target?.placeKey ?? '';
  const name = target?.name ?? '';
  const city = target?.city ?? '';
  const address = target?.address ?? '';
  const lat = target?.coordinates?.lat;
  const lng = target?.coordinates?.lng;
  const googlePlaceId = target?.googlePlaceId;
  const supabasePlaceId = target?.supabasePlaceId;
  const wikiPageId = target?.wikiPageId;
  const wikiTitle = target?.wikiTitle;
  const categoryHint = target?.categoryHint;
  const uploadedKey = (target?.uploadedPhotos ?? []).join('|');

  const [details, setDetails] = useState<PlaceFullDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!placeKey || !name) {
      setDetails(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    fetchPlaceFullDetails({
      placeKey,
      name,
      city: city || undefined,
      address: address || undefined,
      coordinates:
        lat !== undefined && lng !== undefined ? { lat, lng } : undefined,
      googlePlaceId,
      supabasePlaceId,
      wikiPageId,
      wikiTitle,
      categoryHint,
      uploadedPhotos: uploadedKey ? uploadedKey.split('|') : undefined,
    })
      .then((res) => {
        if (!cancelled) {
          setDetails(res);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    const unsubscribe = subscribeSupabasePhotosSeeded(() => {
      if (cancelled) return;
      const updated = getCachedPlaceMediaSummary(placeKey);
      if (updated && updated.resolvedFrom === 'supabase' && updated.photos.length > 0) {
        setDetails((prev) =>
          prev
            ? {
                ...prev,
                photos: updated.photos,
                resolvedFrom: 'supabase',
              }
            : {
                ...updated,
                editorialSummary: null,
                websiteUri: null,
                reviews: [],
              }
        );
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [
    placeKey,
    name,
    city,
    address,
    lat,
    lng,
    googlePlaceId,
    supabasePlaceId,
    wikiPageId,
    wikiTitle,
    categoryHint,
    uploadedKey,
  ]);

  return { details, isLoading };
}
