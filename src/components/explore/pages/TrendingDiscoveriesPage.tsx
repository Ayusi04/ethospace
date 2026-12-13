import {
  ArrowUpRight,
  Award,
  BarChart3,
  Bookmark,
  Flame,
  Heart,
  Sparkles,
} from 'lucide-react';
import { lazy, Suspense, useMemo, useState } from 'react';
import { ATLAS_LANDMARK_WIKI_TITLES } from '../../../data/landmarkWikiTitles';
import { getPlaceEmotionMeta } from '../../../services/placeAnalyticsService';
import { HiddenCornerPlace } from '../../../types/hiddenCorners';
import { ObservatoryAggregateSummary, PlaceRecord } from '../../../types/place';
import { formatCount } from '../../../utils/formatters';
import { PlacePhoto } from '../../common/PlacePhoto';
import { AutoDiscoveryGallery } from '../AutoDiscoveryGallery';

const EmotionalIntelligencePanel = lazy(() =>
  import('../../charts/EmotionalIntelligencePanel').then((m) => ({
    default: m.EmotionalIntelligencePanel,
  }))
);

type TrendingFilterTab =
  | 'all'
  | 'popular'
  | 'trending'
  | 'favourites'
  | 'recent';

interface TrendingDiscoveriesPageProps {
  allPlaces: PlaceRecord[];
  allCorners: HiddenCornerPlace[];
  summary: ObservatoryAggregateSummary;
  savedAtlasIds: string[];
  onToggleSaveAtlasPlace: (placeId: string) => void;
  savedCornerIds: string[];
  onToggleSaveCorner: (cornerId: string) => void;
  onInspectPlace: (placeId: string) => void;
  onInspectCorner: (cornerId: string) => void;
  onLocateOnMap: (placeId: string) => void;
  onShareForPlace: (placeId: string) => void;
}

export function TrendingDiscoveriesPage({
  allPlaces,
  allCorners,
  summary,
  savedAtlasIds,
  onToggleSaveAtlasPlace,
  savedCornerIds,
  onToggleSaveCorner,
  onInspectPlace,
  onInspectCorner,
  onLocateOnMap,
  onShareForPlace,
}: TrendingDiscoveriesPageProps) {
  const [activeTab, setActiveTab] = useState<TrendingFilterTab>('all');
  const [showInsights, setShowInsights] = useState(false);

  const popularPlaces = useMemo(
    () =>
      [...allPlaces]
        .sort((a, b) => b.experienceCount - a.experienceCount)
        .slice(0, 6),
    [allPlaces]
  );

  const trendingDestinations = useMemo(
    () =>
      [...allPlaces]
        .sort((a, b) => b.metrics.peiScore - a.metrics.peiScore)
        .slice(0, 6),
    [allPlaces]
  );

  const communityFavourites = useMemo(() => {
    const withUserLogs = allPlaces.filter((p) =>
      p.observations.some((o) => o.isUserSubmitted)
    );
    const savedOnes = allPlaces.filter((p) => savedAtlasIds.includes(p.id));
    const combined = new Map<string, PlaceRecord>();
    for (const p of [...savedOnes, ...withUserLogs, ...trendingDestinations]) {
      combined.set(p.id, p);
    }
    return Array.from(combined.values()).slice(0, 6);
  }, [allPlaces, savedAtlasIds, trendingDestinations]);

  const recentlyDiscovered = useMemo(() => {
    const communityCorners = allCorners.filter(
      (c) => c.listingSource === 'community-submitted'
    );
    const osmCorners = allCorners.filter(
      (c) => c.listingSource === 'osm-verified'
    );
    return [...communityCorners, ...osmCorners].slice(0, 6);
  }, [allCorners]);

  const tabOptions: { id: TrendingFilterTab; label: string }[] = [
    { id: 'all', label: 'All Discoveries' },
    { id: 'popular', label: 'Popular Places' },
    { id: 'trending', label: 'Trending Destinations' },
    { id: 'favourites', label: 'Community Favourites' },
    { id: 'recent', label: 'Recently Discovered' },
  ];

  const renderPlaceRow = (
    place: PlaceRecord,
    rank: number,
    metricLabel: string
  ) => {
    const emotionMeta = getPlaceEmotionMeta(place.primaryEmotion);
    const isSaved = savedAtlasIds.includes(place.id);
    return (
      <article
        key={place.id}
        className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#F5EFE2]/12 bg-[#143025] hover:border-[#D8FF4B]/50 transition-colors"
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
              alt={`${place.name} in ${place.city}`}
              variant="preview"
              className="h-40 w-full"
              imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/90 via-[#0E231B]/20 to-transparent" />
              <div className="pointer-events-none absolute bottom-2.5 left-4 flex items-center gap-2 text-xs">
                <span className="font-mono-tabular font-semibold text-[#D8FF4B]">
                  0{rank}
                </span>
                <span className="text-[#F5EFE2]">
                  {place.supabaseCategory ?? place.category} · {place.city}
                </span>
              </div>
            </PlacePhoto>
            <button
              type="button"
              onClick={() => onToggleSaveAtlasPlace(place.id)}
              aria-label={isSaved ? `Unsave ${place.name}` : `Save ${place.name}`}
              aria-pressed={isSaved}
              className={`absolute right-3 top-3 z-20 flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border transition-colors ${
                isSaved
                  ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                  : 'border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] hover:border-[#D8FF4B]'
              }`}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                fill={isSaved ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          <div className="p-5 pb-0">
            <h4 className="font-display text-lg font-medium text-[#F5EFE2] truncate group-hover:text-[#D8FF4B] transition-colors">
              {place.name}
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-[#F5EFE2]/85 line-clamp-2">
              {place.emotionalIdentity}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F5EFE2]/10 px-5 py-3.5 text-xs">
          <span className="font-mono-tabular text-[#C6B7E2]">
            <span style={{ color: emotionMeta.hex }}>{emotionMeta.glyph}</span>{' '}
            {metricLabel}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onShareForPlace(place.id)}
              className="text-xs font-medium text-[#C6B7E2] hover:text-[#D8FF4B] transition-colors"
            >
              Add Feeling
            </button>
            <button
              type="button"
              onClick={() => onInspectPlace(place.id)}
              className="inline-flex items-center gap-1 rounded-md border border-[#D8FF4B]/45 bg-[#D8FF4B]/12 px-2.5 py-1 text-xs font-medium text-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors"
            >
              <span>Inspect</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-10 pb-4">
      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8 space-y-8">
        {/* Filter Bar Preserving Page 05 */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter trending discoveries"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
          >
            {tabOptions.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                    : 'border-[#F5EFE2]/16 bg-[#143025] text-[#C6B7E2] hover:border-[#F5EFE2]/35 hover:text-[#F5EFE2]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowInsights((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center gap-2 self-start rounded-full border border-[#F5EFE2]/20 bg-[#143025] px-4 py-1.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors whitespace-nowrap lg:self-auto"
          >
            <BarChart3 className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
            <span>
              {showInsights
                ? 'Hide Emotional Analytics'
                : 'View Emotional Patterns Chart'}
            </span>
          </button>
        </div>

        {/* Section 1: Popular Places */}
        {(activeTab === 'all' || activeTab === 'popular') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#F5EFE2]/12 pb-3">
              <Flame className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-normal text-[#F5EFE2]">
                Popular Places
              </h2>
              <span className="ml-auto text-xs text-[#C6B7E2]">
                Ranked by shared community experiences
              </span>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {popularPlaces.map((place, idx) =>
                renderPlaceRow(
                  place,
                  idx + 1,
                  `${formatCount(place.experienceCount)} shared logs`
                )
              )}
            </div>
          </section>
        )}

        {/* Section 2: Trending Destinations */}
        {(activeTab === 'all' || activeTab === 'trending') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#F5EFE2]/12 pb-3">
              <Award className="h-4 w-4 text-[#9BE0B8]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-normal text-[#F5EFE2]">
                Trending Destinations
              </h2>
              <span className="ml-auto text-xs text-[#C6B7E2]">
                Highest Place Experience Index (PEI)
              </span>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {trendingDestinations.map((place, idx) =>
                renderPlaceRow(
                  place,
                  idx + 1,
                  `PEI ${place.metrics.peiScore} / 100 · ${place.primaryEmotion}`
                )
              )}
            </div>
          </section>
        )}

        {/* Section 3: Community Favourites */}
        {(activeTab === 'all' || activeTab === 'favourites') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#F5EFE2]/12 pb-3">
              <Heart className="h-4 w-4 text-[#C6B7E2]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-normal text-[#F5EFE2]">
                Community Favourites
              </h2>
              <span className="ml-auto text-xs text-[#C6B7E2]">
                Saved &amp; contributor-endorsed spots
              </span>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {communityFavourites.map((place, idx) =>
                renderPlaceRow(
                  place,
                  idx + 1,
                  `${place.observations.length} recorded impressions`
                )
              )}
            </div>
          </section>
        )}

        {/* Section 4: Recently Discovered Locations */}
        {(activeTab === 'all' || activeTab === 'recent') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#F5EFE2]/12 pb-3">
              <Sparkles className="h-4 w-4 text-[#D8FF4B]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-normal text-[#F5EFE2]">
                Recently Discovered Locations
              </h2>
              <span className="ml-auto text-xs text-[#C6B7E2]">
                Community submissions &amp; OpenStreetMap gems
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {recentlyDiscovered.map((corner) => {
                const isSaved = savedCornerIds.includes(corner.id);
                return (
                  <article
                    key={corner.id}
                    className="group flex flex-col justify-between rounded-xl border border-[#F5EFE2]/12 bg-[#143025] overflow-hidden hover:border-[#D8FF4B]/50 transition-colors"
                  >
                    <div>
                      <div className="relative">
                        <PlacePhoto
                          placeKey={corner.id}
                          name={corner.name}
                          city={corner.city}
                          address={corner.address}
                          coordinates={corner.coordinates}
                          googlePlaceId={corner.googlePlaceId}
                          categoryHint={corner.placeKind}
                          uploadedPhotos={corner.photos}
                          alt={`${corner.name} in ${corner.city}`}
                          variant="preview"
                          className="h-40 w-full"
                          imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        >
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/85 via-transparent to-transparent" />
                          <span className="pointer-events-none absolute bottom-2.5 left-3.5 text-[11px] font-medium text-[#D8FF4B]">
                            {corner.listingSource === 'community-submitted'
                              ? 'Community Added'
                              : corner.verifiedLabel}
                          </span>
                        </PlacePhoto>
                        <button
                          type="button"
                          onClick={() => onToggleSaveCorner(corner.id)}
                          aria-label={
                            isSaved ? `Unsave ${corner.name}` : `Save ${corner.name}`
                          }
                          aria-pressed={isSaved}
                          className={`absolute right-3 top-3 z-20 flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border transition-colors ${
                            isSaved
                              ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                              : 'border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] hover:border-[#D8FF4B]'
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isSaved ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                          {corner.name}
                        </h4>
                        <p className="text-xs text-[#C6B7E2]">
                          {corner.placeKind} · {corner.neighbourhood}, {corner.city}
                        </p>
                        <p className="pt-1 text-xs leading-relaxed text-[#F5EFE2]/80 line-clamp-2">
                          {corner.personality}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#F5EFE2]/10 px-4 py-3 text-xs">
                      <span className="text-[#C6B7E2]">
                        {corner.categories.slice(0, 2).join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onInspectCorner(corner.id)}
                        className="inline-flex items-center gap-1 font-semibold text-[#D8FF4B] hover:underline underline-offset-4"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {showInsights && (
          <Suspense
            fallback={
              <div className="border border-[#F5EFE2]/12 bg-[#143025] p-8 text-center text-xs text-[#C6B7E2]">
                Loading emotional analytics...
              </div>
            }
          >
            <EmotionalIntelligencePanel
              places={allPlaces}
              summary={summary}
              activeEmotion="All"
              onSelectEmotion={() => {}}
              onSelectPlace={onInspectPlace}
              onLocateOnMap={onLocateOnMap}
            />
          </Suspense>
        )}
      </div>

      {/* Continuous Living Places Reel */}
      <AutoDiscoveryGallery
        onOpenHiddenCorner={onInspectCorner}
        onOpenPlaceDossier={onInspectPlace}
      />
    </div>
  );
}
