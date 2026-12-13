import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  Compass,
  ExternalLink,
  Loader2,
  MapPin,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { ATLAS_LANDMARK_WIKI_TITLES } from '../../data/landmarkWikiTitles';
import { getPlaceEmotionMeta } from '../../services/placeAnalyticsService';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { ExplorePageNumber, PlaceRecord } from '../../types/place';
import { SavedRadarPlace } from '../../types/vibeRadar';
import { sanitizeExternalUrl } from '../../utils/security';
import { PlacePhoto } from '../common/PlacePhoto';
import { HiddenCornerCard } from '../hiddenCorners/HiddenCornerCard';

interface SavedSectionProps {
  savedAtlasPlaces: PlaceRecord[];
  savedCorners: HiddenCornerPlace[];
  savedRadarPlaces: SavedRadarPlace[];
  onToggleSaveAtlasPlace: (placeId: string) => void;
  onToggleSaveCorner: (cornerId: string) => void;
  onRemoveRadarItem: (id: string) => void;
  onInspectAtlasPlace: (placeId: string) => void;
  onInspectCorner: (cornerId: string) => void;
  onOpenExplorePage: (page: ExplorePageNumber) => void;
  isAuthenticated?: boolean;
  isSyncingFavourites?: boolean;
  favouritesError?: string | null;
}

type SavedTab = 'all' | 'atlas' | 'corners' | 'radar';

export function SavedSection({
  savedAtlasPlaces,
  savedCorners,
  savedRadarPlaces,
  onToggleSaveAtlasPlace,
  onToggleSaveCorner,
  onRemoveRadarItem,
  onInspectAtlasPlace,
  onInspectCorner,
  onOpenExplorePage,
  isAuthenticated = false,
  isSyncingFavourites = false,
  favouritesError = null,
}: SavedSectionProps) {
  const [activeTab, setActiveTab] = useState<SavedTab>('all');

  const totalSaved =
    savedAtlasPlaces.length + savedCorners.length + savedRadarPlaces.length;

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#F5EFE2]/12 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.22em] text-[#D8FF4B]">
            Personal Sanctuary
          </p>
          <h1 className="mt-1 font-display text-3xl font-normal text-[#F5EFE2]">
            Saved Places ({totalSaved})
          </h1>
          <p className="mt-1 text-sm text-[#C6B7E2]">
            {isAuthenticated
              ? 'Eligible destination bookmarks sync with your account; local corners and radar stops remain stored on this device.'
              : 'Everything you bookmarked across Moods, Around You, Hidden Corners, and Categories—stored locally in your browser.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenExplorePage(1)}
          className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-full border border-[#F5EFE2]/20 bg-[#143025] px-5 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors whitespace-nowrap sm:self-end"
        >
          <Compass className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
          <span>Continue Exploring</span>
        </button>
      </div>

      {isSyncingFavourites && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-md border border-[#F5EFE2]/12 bg-[#143025] px-4 py-2.5 text-xs text-[#C6B7E2]"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D8FF4B]" aria-hidden="true" />
          <span>Syncing your account favourites...</span>
        </div>
      )}

      {favouritesError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-[#F09B8C]/40 bg-[#143025] px-4 py-2.5 text-xs text-[#F09B8C]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Unable to sync favourites: {favouritesError}</span>
        </div>
      )}

      {/* Category Switcher */}
      <div
        role="group"
        aria-label="Filter saved places"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
      >
        {(
          [
            { id: 'all', label: `All Saved (${totalSaved})` },
            { id: 'atlas', label: `Landmarks & Vibes (${savedAtlasPlaces.length})` },
            { id: 'corners', label: `Hidden Corners (${savedCorners.length})` },
            { id: 'radar', label: `Around You (${savedRadarPlaces.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                : 'border-[#F5EFE2]/16 bg-[#143025] text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {totalSaved === 0 ? (
        <div className="border border-[#F5EFE2]/12 bg-[#143025] px-6 py-16 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D8FF4B]/40 bg-[#0E231B] text-[#D8FF4B]">
            <Bookmark className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="mx-auto max-w-md space-y-1.5">
            <h2 className="font-display text-2xl font-normal text-[#F5EFE2]">
              No saved places yet
            </h2>
            <p className="text-sm leading-relaxed text-[#C6B7E2]">
              Bookmark any café, garden, bookstore, or neighbourhood discovery while
              moving through the 5 Explore chapters to build your personal list.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenExplorePage(1)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#D8FF4B] px-5 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
            >
              <span>Explore by Vibe</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenExplorePage(3)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#F5EFE2]/22 bg-[#0E231B] px-5 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors"
            >
              <span>Browse Hidden Corners</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Saved Atlas Landmarks */}
          {(activeTab === 'all' || activeTab === 'atlas') &&
            savedAtlasPlaces.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-normal text-[#F5EFE2]">
                  Landmarks &amp; Civic Places ({savedAtlasPlaces.length})
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {savedAtlasPlaces.map((place) => {
                    const meta = getPlaceEmotionMeta(place.primaryEmotion);
                    return (
                      <article
                        key={place.id}
                        className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#F5EFE2]/12 bg-[#143025]"
                      >
                        <div>
                          <div className="relative">
                            <PlacePhoto
                              placeKey={place.id}
                              name={place.name}
                              city={place.city}
                              address={place.location}
                              coordinates={place.coordinates}
                              googlePlaceId={place.googlePlaceId}
                              supabasePlaceId={place.supabasePlaceId}
                              wikiTitle={place.wikiTitle ?? ATLAS_LANDMARK_WIKI_TITLES[place.id]}
                              categoryHint={place.supabaseCategory ?? place.category}
                              alt={place.name}
                              variant="preview"
                              className="h-36 w-full"
                              imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            >
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/85 via-transparent to-transparent" />
                              <span className="pointer-events-none absolute bottom-2 left-3.5 text-[11px] text-[#F5EFE2]">
                                {place.supabaseCategory ?? place.category} · {place.city}
                              </span>
                            </PlacePhoto>
                            <button
                              type="button"
                              onClick={() => onToggleSaveAtlasPlace(place.id)}
                              aria-label={`Remove ${place.name} from saved`}
                              className="absolute right-2.5 top-2.5 z-20 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#F5EFE2]/25 bg-[#0E231B]/80 p-2 text-[#C6B7E2] hover:border-[#F09B8C] hover:text-[#F09B8C] transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="p-5 pb-0">
                            <h3 className="font-display text-lg font-medium text-[#F5EFE2]">
                              {place.name}
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-[#F5EFE2]/85 line-clamp-2">
                              {place.emotionalIdentity}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#F5EFE2]/10 px-5 py-3.5 text-xs">
                          <span style={{ color: meta.hex }}>
                            {meta.glyph} {place.primaryEmotion} · PEI{' '}
                            {place.metrics.peiScore}
                          </span>
                          <button
                            type="button"
                            onClick={() => onInspectAtlasPlace(place.id)}
                            className="font-semibold text-[#D8FF4B] hover:underline underline-offset-4"
                          >
                            Open Dossier →
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

          {/* Saved Hidden Corners */}
          {(activeTab === 'all' || activeTab === 'corners') &&
            savedCorners.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-normal text-[#F5EFE2]">
                  Hidden Corners ({savedCorners.length})
                </h2>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {savedCorners.map((corner, idx) => (
                    <HiddenCornerCard
                      key={corner.id}
                      place={corner}
                      index={idx}
                      isSaved={true}
                      onToggleSave={onToggleSaveCorner}
                      onOpenDetail={onInspectCorner}
                    />
                  ))}
                </div>
              </div>
            )}

          {/* Saved Around You / VibeRadar Items */}
          {(activeTab === 'all' || activeTab === 'radar') &&
            savedRadarPlaces.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-normal text-[#F5EFE2]">
                  Nearby &amp; Around You Spots ({savedRadarPlaces.length})
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {savedRadarPlaces.map((item) => {
                    const safeGoogleMapsUri = sanitizeExternalUrl(item.googleMapsUri);
                    return (
                    <article
                      key={item.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#F5EFE2]/12 bg-[#143025]"
                    >
                      <div>
                        <div className="relative">
                          <PlacePhoto
                            placeKey={item.id}
                            name={item.name}
                            city={item.city}
                            address={item.address}
                            coordinates={item.coordinates}
                            googlePlaceId={item.googlePlaceId}
                            categoryHint={item.category}
                            alt={item.name}
                            variant="preview"
                            className="h-36 w-full"
                            imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          >
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/85 via-transparent to-transparent" />
                            <span className="pointer-events-none absolute bottom-2 left-3.5 text-[11px] font-medium text-[#D8FF4B]">
                              {item.category}
                            </span>
                          </PlacePhoto>
                          <button
                            type="button"
                            onClick={() => onRemoveRadarItem(item.id)}
                            aria-label={`Remove ${item.name} from saved`}
                            className="absolute right-2.5 top-2.5 z-20 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#F5EFE2]/25 bg-[#0E231B]/80 p-2 text-[#C6B7E2] hover:border-[#F09B8C] hover:text-[#F09B8C] transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="p-5 pb-0">
                          <h3 className="font-display text-lg font-medium text-[#F5EFE2]">
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#C6B7E2]">
                            {item.address}
                          </p>
                          {item.atmosphereTags.length > 0 && (
                            <p className="mt-2.5 text-xs text-[#C6B7E2]">
                              Atmosphere: {item.atmosphereTags.slice(0, 4).join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#F5EFE2]/10 px-5 py-3.5 text-xs">
                        <a
                          href={
                            safeGoogleMapsUri ??
                            `https://www.openstreetmap.org/?mlat=${item.coordinates.lat}&mlon=${item.coordinates.lng}#map=17/${item.coordinates.lat}/${item.coordinates.lng}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#C6B7E2] hover:text-[#D8FF4B]"
                        >
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{safeGoogleMapsUri ? 'Google Maps' : 'OpenStreetMap'}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onOpenExplorePage(2)}
                          className="font-semibold text-[#D8FF4B] hover:underline underline-offset-4"
                        >
                          Open Around You →
                        </button>
                      </div>
                    </article>
                    );
                  })}
                </div>
              </div>
            )}
        </div>
      )}
    </section>
  );
}
