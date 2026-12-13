import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CameraOff,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Images,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { ReactNode, TouchEvent, useRef, useState } from 'react';
import { usePlaceMedia } from '../../hooks/usePlaceMedia';
import { getResolvedCategoryFallbacks } from '../../services/googlePlacesService';
import { Coordinates } from '../../types/place';
import { PlacePhotoAsset } from '../../types/placeMedia';
import { sanitizeExternalUrl } from '../../utils/security';

interface PlacePhotoProps {
  placeKey: string;
  name: string;
  city?: string;
  address?: string;
  coordinates?: Coordinates;
  googlePlaceId?: string;
  supabasePlaceId?: string;
  wikiPageId?: number;
  wikiTitle?: string;
  categoryHint?: string;
  uploadedPhotos?: string[];
  alt: string;
  className?: string;
  imgClassName?: string;
  lazy?: boolean;
  showAttribution?: boolean;
  /** 'preview' renders 1 primary photo + up to 2 clickable preview thumbnails with swipe/carousel */
  variant?: 'single' | 'preview';
  children?: ReactNode;
}

export function PlacePhoto({
  placeKey,
  name,
  city,
  address,
  coordinates,
  googlePlaceId,
  supabasePlaceId,
  wikiPageId,
  wikiTitle,
  categoryHint,
  uploadedPhotos,
  alt,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  lazy = true,
  showAttribution = true,
  variant = 'single',
  children,
}: PlacePhotoProps) {
  const prefersReduced = useReducedMotion();
  const [prevPlaceKey, setPrevPlaceKey] = useState(placeKey);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [brokenUris, setBrokenUris] = useState<Record<string, true>>({});
  const [brokenThumbUris, setBrokenThumbUris] = useState<Record<string, true>>({});
  const touchStartXRef = useRef<number | null>(null);
  const swipedRecentlyRef = useRef(false);

  if (prevPlaceKey !== placeKey) {
    setPrevPlaceKey(placeKey);
    setActiveIndex(0);
    setBrokenUris({});
    setBrokenThumbUris({});
  }

  const { elementRef, summary, isLoading } = usePlaceMedia(
    {
      placeKey,
      name,
      city,
      address,
      coordinates,
      googlePlaceId,
      supabasePlaceId,
      wikiPageId,
      wikiTitle,
      categoryHint,
      uploadedPhotos,
    },
    { lazy }
  );

  const primaryPhotos = (summary?.photos ?? []).filter(
    (p) => !brokenUris[p.uri]
  );

  // If all resolved venue photos broke at runtime, fall back to verified category photos
  const fallbackPhotos =
    primaryPhotos.length === 0 && !isLoading
      ? getResolvedCategoryFallbacks({ placeKey, categoryHint, name }).filter(
          (p) => !brokenUris[p.uri]
        )
      : [];

  const validPhotos = (
    primaryPhotos.length > 0 ? primaryPhotos : fallbackPhotos
  ).slice(0, variant === 'preview' ? 3 : 4);

  const safeIndex =
    validPhotos.length > 0 ? activeIndex % validPhotos.length : 0;
  const activePhoto = validPhotos[safeIndex];
  const primaryAttr = activePhoto?.attributions[0];
  const primaryAttrUri = sanitizeExternalUrl(primaryAttr?.uri);

  const secondaryThumbnails =
    variant === 'preview' && validPhotos.length > 1
      ? validPhotos
          .map((photo, idx) => ({ photo, idx }))
          .filter((item) => item.idx !== safeIndex)
          .slice(0, 2)
      : [];

  const handleBrokenUri = (uri: string) => {
    setBrokenUris((prev) => ({ ...prev, [uri]: true }));
  };

  const stepPhoto = (delta: 1 | -1) => {
    if (validPhotos.length <= 1) return;
    setDirection(delta);
    setActiveIndex(
      (prev) => (prev + delta + validPhotos.length) % validPhotos.length
    );
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (variant !== 'preview' || validPhotos.length <= 1) return;
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    swipedRecentlyRef.current = false;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (
      variant !== 'preview' ||
      validPhotos.length <= 1 ||
      touchStartXRef.current === null
    ) {
      return;
    }
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(dx) >= 34) {
      swipedRecentlyRef.current = true;
      e.stopPropagation();
      stepPhoto(dx < 0 ? 1 : -1);
      window.setTimeout(() => {
        swipedRecentlyRef.current = false;
      }, 250);
    }
  };

  const renderSkeleton = () => (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#122A20] p-3.5"
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-[#F5EFE2]/[0.07] to-transparent" />
      <div className="flex items-center justify-between">
        <span className="h-3 w-20 rounded-full bg-[#F5EFE2]/10" />
        <span className="h-3 w-10 rounded-full bg-[#D8FF4B]/15" />
      </div>
      <div className="space-y-1.5">
        <span className="block h-2.5 w-2/3 rounded-full bg-[#F5EFE2]/10" />
        <span className="block h-2 w-1/3 rounded-full bg-[#C6B7E2]/10" />
      </div>
    </div>
  );

  return (
    <div
      ref={elementRef}
      onClickCapture={(e) => {
        if (swipedRecentlyRef.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      className={
        variant === 'preview'
          ? 'flex flex-col gap-1.5 rounded-xl bg-[#0A1A14] p-1.5'
          : 'contents'
      }
    >
      {/* Primary Photo Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`group/media relative overflow-hidden bg-[#0E231B] ${
          variant === 'preview' ? 'rounded-lg' : ''
        } ${className}`}
      >
        {activePhoto ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={activePhoto.uri}
              src={activePhoto.uri}
              alt={
                activePhoto.isFallback
                  ? `${alt} (${activePhoto.fallbackLabel ?? 'category atmosphere preview'})`
                  : alt
              }
              loading="lazy"
              decoding="async"
              referrerPolicy="strict-origin-when-cross-origin"
              draggable={false}
              onError={() => handleBrokenUri(activePhoto.uri)}
              initial={
                prefersReduced
                  ? { opacity: 0.7 }
                  : { opacity: 0, x: direction * 14, scale: 1.02 }
              }
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={
                prefersReduced
                  ? { opacity: 0.7 }
                  : { opacity: 0, x: direction * -10 }
              }
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className={imgClassName}
            />
          </AnimatePresence>
        ) : isLoading ? (
          renderSkeleton()
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#143025] to-[#0E231B] p-4 text-center">
            <CameraOff
              className="h-5 w-5 text-[#C6B7E2]/65"
              aria-hidden="true"
            />
            <p className="mt-2 font-editorial italic text-sm text-[#F5EFE2]/85 line-clamp-1">
              {name}
            </p>
            <p className="mt-0.5 text-[10px] text-[#C6B7E2]/80">
              Verified photograph unavailable
            </p>
            {coordinates && (
              <p className="mt-1 inline-flex items-center gap-1 font-mono-tabular text-[10px] text-[#D8FF4B]/75">
                <MapPin className="h-2.5 w-2.5" aria-hidden="true" />
                <span>
                  {coordinates.lat.toFixed(3)}°N, {coordinates.lng.toFixed(3)}°E
                </span>
              </p>
            )}
          </div>
        )}

        {children}

        {/* Top-left badge: distinguishes category atmosphere fallback from venue-specific photography */}
        {showAttribution && activePhoto && (
          <div className="pointer-events-auto absolute left-2.5 top-2.5 z-10 max-w-[66%] flex flex-col items-start gap-1">
            {activePhoto.isFallback ? (
              <span
                title={
                  primaryAttr
                    ? `Category atmosphere preview · ${primaryAttr.displayName}`
                    : 'Category atmosphere preview'
                }
                className="inline-flex items-center gap-1 rounded-md border border-[#D8FF4B]/35 bg-[#0E231B]/86 px-2 py-0.5 text-[9px] font-medium text-[#D8FF4B] backdrop-blur-sm truncate max-w-full"
              >
                <Sparkles className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {activePhoto.fallbackLabel ?? 'Category preview'}
                </span>
              </span>
            ) : (
              primaryAttr &&
              (primaryAttrUri ? (
                <a
                  href={primaryAttrUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  title={`Photo by ${primaryAttr.displayName}`}
                  className="inline-flex items-center gap-1 rounded-md bg-[#0E231B]/78 px-2 py-0.5 text-[9px] text-[#F5EFE2]/88 backdrop-blur-sm hover:text-[#D8FF4B] truncate max-w-full"
                >
                  <span className="truncate">{primaryAttr.displayName}</span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-block rounded-md bg-[#0E231B]/78 px-2 py-0.5 text-[9px] text-[#F5EFE2]/88 backdrop-blur-sm truncate max-w-full">
                  {primaryAttr.displayName}
                </span>
              ))
            )}
          </div>
        )}

        {/* Carousel Prev/Next Controls for multi-photo preview */}
        {variant === 'preview' && validPhotos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepPhoto(-1);
              }}
              aria-label={`Previous photo of ${name}`}
              className="absolute left-2 top-1/2 z-20 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] opacity-85 sm:opacity-0 sm:group-hover/media:opacity-100 focus:opacity-100 hover:border-[#D8FF4B] hover:text-[#D8FF4B] backdrop-blur-sm transition-all"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepPhoto(1);
              }}
              aria-label={`Next photo of ${name}`}
              className="absolute right-2 top-1/2 z-20 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] opacity-85 sm:opacity-0 sm:group-hover/media:opacity-100 focus:opacity-100 hover:border-[#D8FF4B] hover:text-[#D8FF4B] backdrop-blur-sm transition-all"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Preview Thumbnail Strip (1-2 secondary photos) or Loading Skeleton Strip */}
      {variant === 'preview' && isLoading && validPhotos.length === 0 && (
        <div aria-hidden="true" className="grid grid-cols-2 gap-1.5">
          <div className="h-12 rounded-lg bg-[#122A20] animate-pulse" />
          <div className="h-12 rounded-lg bg-[#122A20] animate-pulse" />
        </div>
      )}

      {variant === 'preview' && secondaryThumbnails.length > 0 && (
        <div className="grid grid-cols-2 gap-1.5">
          {secondaryThumbnails.map(({ photo, idx }) => (
            <button
              key={photo.uri}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDirection(idx > safeIndex ? 1 : -1);
                setActiveIndex(idx);
              }}
              aria-label={`Preview photo ${idx + 1} of ${name}`}
              className="group/thumb relative h-12 sm:h-13 w-full overflow-hidden rounded-lg border border-[#F5EFE2]/12 bg-[#143025] hover:border-[#D8FF4B]/70 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
            >
              <img
                src={
                  photo.thumbUri && !brokenThumbUris[photo.thumbUri]
                    ? photo.thumbUri
                    : photo.uri
                }
                alt={`${name} preview ${idx + 1}`}
                loading="lazy"
                decoding="async"
                referrerPolicy="strict-origin-when-cross-origin"
                onError={() => {
                  if (photo.thumbUri && !brokenThumbUris[photo.thumbUri]) {
                    const failedThumb = photo.thumbUri;
                    setBrokenThumbUris((prev) => ({
                      ...prev,
                      [failedThumb]: true,
                    }));
                  } else {
                    handleBrokenUri(photo.uri);
                  }
                }}
                className="h-full w-full object-cover opacity-88 transition-all duration-300 group-hover/thumb:scale-105 group-hover/thumb:opacity-100"
              />
              <span className="pointer-events-none absolute bottom-1 right-1 rounded bg-[#0E231B]/80 px-1 py-0.5 font-mono-tabular text-[9px] text-[#F5EFE2]/90 backdrop-blur-sm">
                {idx + 1}/{validPhotos.length}
              </span>
            </button>
          ))}

          {secondaryThumbnails.length === 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepPhoto(1);
              }}
              className="flex h-12 sm:h-13 w-full items-center justify-between rounded-lg border border-[#F5EFE2]/10 bg-[#122A20] px-3 text-left text-[11px] text-[#C6B7E2] hover:border-[#D8FF4B]/45 hover:text-[#F5EFE2] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <Images className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                <span className="font-mono-tabular">
                  {safeIndex + 1}/{validPhotos.length} photos
                </span>
              </span>
              <span className="text-[10px] text-[#D8FF4B]">Next →</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface PlacePhotoGalleryProps {
  placeName: string;
  photos: PlacePhotoAsset[];
  isLoading: boolean;
  coordinates?: Coordinates;
  categoryHint?: string;
  compact?: boolean;
}

export function PlacePhotoGallery({
  placeName,
  photos,
  isLoading,
  coordinates,
  categoryHint,
  compact = false,
}: PlacePhotoGalleryProps) {
  const prefersReduced = useReducedMotion();
  const [prevPlaceName, setPrevPlaceName] = useState(placeName);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [brokenUris, setBrokenUris] = useState<Record<string, true>>({});
  const [brokenThumbUris, setBrokenThumbUris] = useState<Record<string, true>>({});
  const touchStartXRef = useRef<number | null>(null);

  if (prevPlaceName !== placeName) {
    setPrevPlaceName(placeName);
    setSelectedIndex(0);
    setBrokenUris({});
    setBrokenThumbUris({});
  }

  const primaryPhotos = photos.filter((p) => !brokenUris[p.uri]);
  const fallbackPhotos =
    primaryPhotos.length === 0 && !isLoading
      ? getResolvedCategoryFallbacks({
          placeKey: placeName,
          categoryHint,
          name: placeName,
        }).filter((p) => !brokenUris[p.uri])
      : [];

  const validPhotos = primaryPhotos.length > 0 ? primaryPhotos : fallbackPhotos;
  const safeIndex =
    validPhotos.length > 0 ? selectedIndex % validPhotos.length : 0;
  const activePhoto = validPhotos[safeIndex];
  const activeAttribution = activePhoto?.attributions[0];
  const activeAttributionUri = sanitizeExternalUrl(activeAttribution?.uri);

  const handleBrokenUri = (uri: string) => {
    setBrokenUris((prev) => ({ ...prev, [uri]: true }));
  };

  const stepPhoto = (delta: 1 | -1) => {
    if (validPhotos.length <= 1) return;
    setDirection(delta);
    setSelectedIndex(
      (prev) => (prev + delta + validPhotos.length) % validPhotos.length
    );
  };

  if (isLoading && photos.length === 0) {
    return (
      <div className="space-y-2.5">
        <div
          className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-[#F5EFE2]/15 bg-[#143025] ${
            compact ? 'h-56 sm:h-64' : 'h-72 sm:h-80'
          }`}
        >
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-[#F5EFE2]/[0.07] to-transparent" />
          <p className="relative font-mono-tabular text-xs uppercase tracking-widest text-[#C6B7E2]">
            Loading real place photographs...
          </p>
        </div>
        <div className="flex gap-2">
          <div className="h-14 w-20 rounded-lg bg-[#143025] animate-pulse" />
          <div className="h-14 w-20 rounded-lg bg-[#143025] animate-pulse" />
          <div className="h-14 w-20 rounded-lg bg-[#143025] animate-pulse" />
        </div>
      </div>
    );
  }

  if (validPhotos.length === 0) {
    return (
      <div
        className={`flex w-full flex-col items-center justify-center rounded-xl border border-[#F5EFE2]/15 bg-[#143025] p-6 text-center ${
          compact ? 'h-52' : 'min-h-[260px]'
        }`}
      >
        <CameraOff className="h-7 w-7 text-[#C6B7E2]/70" aria-hidden="true" />
        <p className="mt-3 font-editorial italic text-base text-[#F5EFE2]">
          Verified photograph unavailable for {placeName}
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#C6B7E2]">
          No verified real-world photo was returned for this location yet.
        </p>
        {coordinates && (
          <p className="mt-2 font-mono-tabular text-[11px] text-[#D8FF4B]">
            {coordinates.lat.toFixed(4)}° N · {coordinates.lng.toFixed(4)}° E
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null || validPhotos.length <= 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
          const dx = endX - touchStartXRef.current;
          touchStartXRef.current = null;
          if (Math.abs(dx) >= 36) {
            stepPhoto(dx < 0 ? 1 : -1);
          }
        }}
        className={`group/gallery relative w-full overflow-hidden rounded-xl border border-[#F5EFE2]/15 bg-[#0E231B] ${
          compact ? 'h-56 sm:h-64' : 'h-72 sm:h-80'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={activePhoto.uri}
            src={activePhoto.uri}
            alt={
              activePhoto.isFallback
                ? `${placeName} (${activePhoto.fallbackLabel ?? 'category atmosphere preview'})`
                : `${placeName} photograph ${safeIndex + 1}`
            }
            loading="lazy"
            decoding="async"
            referrerPolicy="strict-origin-when-cross-origin"
            onError={() => handleBrokenUri(activePhoto.uri)}
            initial={
              prefersReduced
                ? { opacity: 0.7 }
                : { opacity: 0, x: direction * 18 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0.7 }
                : { opacity: 0, x: direction * -14 }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/80 via-transparent to-transparent" />

        {activePhoto.isFallback && (
          <div className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-md border border-[#D8FF4B]/35 bg-[#0E231B]/88 px-2.5 py-1 text-[11px] font-medium text-[#D8FF4B] backdrop-blur-sm">
            <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              {activePhoto.fallbackLabel ?? 'Category atmosphere preview'} · Venue photo unavailable
            </span>
          </div>
        )}

        {validPhotos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => stepPhoto(-1)}
              aria-label={`Previous photograph of ${placeName}`}
              className="absolute left-3 top-1/2 z-10 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] backdrop-blur-sm transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepPhoto(1)}
              aria-label={`Next photograph of ${placeName}`}
              className="absolute right-3 top-1/2 z-10 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] backdrop-blur-sm transition-colors"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}

        {activeAttribution && (
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="rounded-md bg-[#0E231B]/85 px-2.5 py-1 text-[#C6B7E2] backdrop-blur-sm">
              {activePhoto.isFallback ? 'Fallback ' : 'Photo '}
              {safeIndex + 1} of {validPhotos.length}
            </span>
            {activeAttributionUri ? (
              <a
                href={activeAttributionUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-[#0E231B]/85 px-2.5 py-1 text-[#F5EFE2] hover:text-[#D8FF4B] backdrop-blur-sm"
              >
                <span>Photo by {activeAttribution.displayName}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            ) : (
              <span className="rounded-md bg-[#0E231B]/85 px-2.5 py-1 text-[#F5EFE2] backdrop-blur-sm">
                Photo: {activeAttribution.displayName}
              </span>
            )}
          </div>
        )}
      </div>

      {validPhotos.length > 1 && (
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {validPhotos.map((photo, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={photo.uri}
                type="button"
                onClick={() => {
                  setDirection(idx > safeIndex ? 1 : -1);
                  setSelectedIndex(idx);
                }}
                aria-label={`View photo ${idx + 1} of ${placeName}`}
                aria-pressed={isSelected}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-all ${
                  isSelected
                    ? 'border-[#D8FF4B] ring-1 ring-[#D8FF4B]'
                    : 'border-[#F5EFE2]/18 opacity-75 hover:opacity-100 hover:scale-[1.03]'
                }`}
              >
                <img
                  src={
                    photo.thumbUri && !brokenThumbUris[photo.thumbUri]
                      ? photo.thumbUri
                      : photo.uri
                  }
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="strict-origin-when-cross-origin"
                  onError={() => {
                    if (photo.thumbUri && !brokenThumbUris[photo.thumbUri]) {
                      const failedThumb = photo.thumbUri;
                      setBrokenThumbUris((prev) => ({
                        ...prev,
                        [failedThumb]: true,
                      }));
                    } else {
                      handleBrokenUri(photo.uri);
                    }
                  }}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
