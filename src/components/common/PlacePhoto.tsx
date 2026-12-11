import { CameraOff, ExternalLink, MapPin } from 'lucide-react';
import { ReactNode, useState } from 'react';
import { usePlaceMedia } from '../../hooks/usePlaceMedia';
import { Coordinates } from '../../types/place';
import { PlacePhotoAsset } from '../../types/placeMedia';

interface PlacePhotoProps {
  placeKey: string;
  name: string;
  city?: string;
  address?: string;
  coordinates?: Coordinates;
  googlePlaceId?: string;
  wikiPageId?: number;
  wikiTitle?: string;
  uploadedPhotos?: string[];
  alt: string;
  className?: string;
  imgClassName?: string;
  lazy?: boolean;
  showAttribution?: boolean;
  children?: ReactNode;
}

export function PlacePhoto({
  placeKey,
  name,
  city,
  address,
  coordinates,
  googlePlaceId,
  wikiPageId,
  wikiTitle,
  uploadedPhotos,
  alt,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  lazy = true,
  showAttribution = true,
  children,
}: PlacePhotoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const { elementRef, summary, isLoading } = usePlaceMedia(
    {
      placeKey,
      name,
      city,
      address,
      coordinates,
      googlePlaceId,
      wikiPageId,
      wikiTitle,
      uploadedPhotos,
    },
    { lazy }
  );

  const primaryPhoto = !imgFailed ? summary?.photos[0] : undefined;
  const primaryAttr = primaryPhoto?.attributions[0];

  return (
    <div
      ref={elementRef}
      className={`relative overflow-hidden bg-[#0E231B] ${className}`}
    >
      {primaryPhoto ? (
        <img
          src={primaryPhoto.uri}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className={imgClassName}
        />
      ) : isLoading ? (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#143025] via-[#0E231B] to-[#143025] animate-pulse"
        >
          <span className="font-mono-tabular text-[10px] uppercase tracking-widest text-[#C6B7E2]/60">
            Loading photo...
          </span>
        </div>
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

      {showAttribution && primaryPhoto && primaryAttr && (
        <div className="pointer-events-auto absolute right-2 top-2 z-10 max-w-[60%]">
          {primaryAttr.uri ? (
            <a
              href={primaryAttr.uri}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title={`Photo by ${primaryAttr.displayName}`}
              className="inline-flex items-center gap-1 rounded-sm bg-[#0E231B]/78 px-1.5 py-0.5 text-[9px] text-[#F5EFE2]/85 backdrop-blur-sm hover:text-[#D8FF4B] truncate max-w-full"
            >
              <span className="truncate">{primaryAttr.displayName}</span>
              <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            </a>
          ) : (
            <span className="inline-block rounded-sm bg-[#0E231B]/78 px-1.5 py-0.5 text-[9px] text-[#F5EFE2]/85 backdrop-blur-sm truncate max-w-full">
              {primaryAttr.displayName}
            </span>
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
  compact?: boolean;
}

export function PlacePhotoGallery({
  placeName,
  photos,
  isLoading,
  coordinates,
  compact = false,
}: PlacePhotoGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [brokenIndices, setBrokenIndices] = useState<Record<number, true>>({});

  const validPhotos = photos.filter((_, i) => !brokenIndices[i]);
  const safeIndex =
    selectedIndex < photos.length && !brokenIndices[selectedIndex]
      ? selectedIndex
      : 0;
  const activePhoto = photos[safeIndex];
  const activeAttribution = activePhoto?.attributions[0];

  if (isLoading && photos.length === 0) {
    return (
      <div
        className={`flex w-full flex-col items-center justify-center border border-[#F5EFE2]/15 bg-[#143025] animate-pulse ${
          compact ? 'h-56 sm:h-64' : 'h-72 sm:h-80'
        }`}
      >
        <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#C6B7E2]">
          Loading real place photographs...
        </p>
      </div>
    );
  }

  if (validPhotos.length === 0) {
    return (
      <div
        className={`flex w-full flex-col items-center justify-center border border-[#F5EFE2]/15 bg-[#143025] p-6 text-center ${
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
        className={`relative w-full overflow-hidden border border-[#F5EFE2]/15 bg-[#0E231B] ${
          compact ? 'h-56 sm:h-64' : 'h-72 sm:h-80'
        }`}
      >
        <img
          src={activePhoto.uri}
          alt={`${placeName} photograph ${safeIndex + 1}`}
          referrerPolicy="no-referrer"
          onError={() =>
            setBrokenIndices((prev) => ({ ...prev, [safeIndex]: true }))
          }
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/80 via-transparent to-transparent" />

        {activeAttribution && (
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="rounded-sm bg-[#0E231B]/85 px-2 py-1 text-[#C6B7E2] backdrop-blur-sm">
              Photo {safeIndex + 1} of {photos.length}
            </span>
            {activeAttribution.uri ? (
              <a
                href={activeAttribution.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-sm bg-[#0E231B]/85 px-2.5 py-1 text-[#F5EFE2] hover:text-[#D8FF4B] backdrop-blur-sm"
              >
                <span>Photo by {activeAttribution.displayName}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            ) : (
              <span className="rounded-sm bg-[#0E231B]/85 px-2.5 py-1 text-[#F5EFE2] backdrop-blur-sm">
                Photo: {activeAttribution.displayName}
              </span>
            )}
          </div>
        )}
      </div>

      {photos.length > 1 && (
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {photos.map((photo, idx) => {
            if (brokenIndices[idx]) return null;
            const isSelected = idx === safeIndex;
            return (
              <button
                key={`${photo.uri.slice(-28)}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View photo ${idx + 1} of ${placeName}`}
                aria-pressed={isSelected}
                className={`relative h-14 w-20 shrink-0 overflow-hidden border transition-all ${
                  isSelected
                    ? 'border-[#D8FF4B] ring-1 ring-[#D8FF4B]'
                    : 'border-[#F5EFE2]/18 opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={photo.thumbUri ?? photo.uri}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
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
