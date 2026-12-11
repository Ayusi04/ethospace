import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Coffee,
  Compass,
  Library,
  Palette,
  Radar,
  Sparkles,
  Trees,
  Wheat,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { VERIFIED_HIDDEN_CORNERS } from '../../data/hiddenCornersData';
import { ATLAS_LANDMARK_WIKI_TITLES } from '../../data/landmarkWikiTitles';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { Coordinates, PlaceRecord } from '../../types/place';
import { PlacePhoto } from '../common/PlacePhoto';

export type UniverseNodeId =
  | 'cafes'
  | 'gardens'
  | 'bookstores'
  | 'art-spaces'
  | 'libraries'
  | 'bakeries'
  | 'hidden-corners';

interface UniverseNodeConfig {
  id: UniverseNodeId;
  label: string;
  tagline: string;
  accentHex: string;
  x: number; // % coordinate in SVG/canvas
  y: number;
  icon: typeof Coffee;
  targetSection: 'hidden-corners' | 'viberadar' | 'explore';
}

const UNIVERSE_NODES: UniverseNodeConfig[] = [
  {
    id: 'cafes',
    label: 'Cafés',
    tagline: 'Slow pour-overs, ceramic cups, quiet morning corners.',
    accentHex: '#C6B7E2',
    x: 20,
    y: 22,
    icon: Coffee,
    targetSection: 'hidden-corners',
  },
  {
    id: 'gardens',
    label: 'Gardens',
    tagline: 'Canopy shade, conservatory mist, restorative lawns.',
    accentHex: '#9BE0B8',
    x: 50,
    y: 14,
    icon: Trees,
    targetSection: 'explore',
  },
  {
    id: 'bookstores',
    label: 'Bookstores',
    tagline: 'Weathered paper, window reading perches, quiet browsing.',
    accentHex: '#C6B7E2',
    x: 80,
    y: 22,
    icon: BookOpen,
    targetSection: 'hidden-corners',
  },
  {
    id: 'art-spaces',
    label: 'Art Spaces',
    tagline: 'Sculptural courtyards, independent print studios, hushed galleries.',
    accentHex: '#D8FF4B',
    x: 84,
    y: 62,
    icon: Palette,
    targetSection: 'viberadar',
  },
  {
    id: 'libraries',
    label: 'Libraries',
    tagline: 'Oak tables, deep focus, acoustic shelter from the street.',
    accentHex: '#F5EFE2',
    x: 66,
    y: 84,
    icon: Library,
    targetSection: 'explore',
  },
  {
    id: 'bakeries',
    label: 'Bakeries',
    tagline: 'Cardamom steam, warm sourdough crusts, pocket-sized hideouts.',
    accentHex: '#D8FF4B',
    x: 34,
    y: 84,
    icon: Wheat,
    targetSection: 'hidden-corners',
  },
  {
    id: 'hidden-corners',
    label: 'Hidden Corners',
    tagline: 'Underrated rooms with big personalities tucked off main avenues.',
    accentHex: '#C6B7E2',
    x: 16,
    y: 62,
    icon: Sparkles,
    targetSection: 'hidden-corners',
  },
];

interface DiscoveryUniverseProps {
  places: PlaceRecord[];
  onSelectPlace: (placeId: string) => void;
  onOpenHiddenCorners?: () => void;
  onOpenVibeRadar?: () => void;
}

interface UniverseMatchItem {
  id: string;
  title: string;
  subtitle: string;
  feeling: string;
  city?: string;
  address?: string;
  coordinates?: Coordinates;
  googlePlaceId?: string;
  wikiTitle?: string;
  categoryHint?: string;
  uploadedPhotos?: string[];
  actionType: 'place' | 'hidden-corner' | 'viberadar';
  placeId?: string;
}

function getMatchesForNode(
  nodeId: UniverseNodeId,
  places: PlaceRecord[],
  corners: HiddenCornerPlace[]
): UniverseMatchItem[] {
  if (nodeId === 'cafes') {
    return corners
      .filter((c) => c.placeKind === 'Café')
      .slice(0, 3)
      .map((c) => ({
        id: c.id,
        title: c.name,
        subtitle: `${c.neighbourhood}, ${c.city}`,
        feeling: c.personality,
        city: c.city,
        address: c.address,
        coordinates: c.coordinates,
        googlePlaceId: c.googlePlaceId,
        categoryHint: c.placeKind,
        uploadedPhotos: c.photos,
        actionType: 'hidden-corner',
      }));
  }

  if (nodeId === 'bakeries') {
    const bakeries = corners.filter((c) => c.placeKind === 'Bakery');
    const pool = bakeries.length > 0 ? bakeries : corners.slice(0, 3);
    return pool.slice(0, 3).map((c) => ({
      id: c.id,
      title: c.name,
      subtitle: `${c.neighbourhood}, ${c.city}`,
      feeling: c.personality,
      city: c.city,
      address: c.address,
      coordinates: c.coordinates,
      googlePlaceId: c.googlePlaceId,
      categoryHint: c.placeKind,
      uploadedPhotos: c.photos,
      actionType: 'hidden-corner',
    }));
  }

  if (nodeId === 'bookstores') {
    const bookSpots = corners.filter(
      (c) =>
        c.placeKind === 'Bookstore Café' ||
        c.atmosphereTags.some((t) => t.includes('book') || t.includes('read'))
    );
    return bookSpots.slice(0, 3).map((c) => ({
      id: c.id,
      title: c.name,
      subtitle: `${c.neighbourhood}, ${c.city}`,
      feeling: c.personality,
      city: c.city,
      address: c.address,
      coordinates: c.coordinates,
      googlePlaceId: c.googlePlaceId,
      categoryHint: c.placeKind,
      uploadedPhotos: c.photos,
      actionType: 'hidden-corner',
    }));
  }

  if (nodeId === 'hidden-corners') {
    return corners.slice(0, 3).map((c) => ({
      id: c.id,
      title: c.name,
      subtitle: `${c.placeKind} · ${c.city}`,
      feeling: c.personality,
      city: c.city,
      address: c.address,
      coordinates: c.coordinates,
      googlePlaceId: c.googlePlaceId,
      categoryHint: c.placeKind,
      uploadedPhotos: c.photos,
      actionType: 'hidden-corner',
    }));
  }

  if (nodeId === 'gardens') {
    return places
      .filter((p) => p.category === 'Parks')
      .slice(0, 3)
      .map((p) => ({
        id: p.id,
        title: p.name,
        subtitle: `${p.city} · ${p.primaryEmotion}`,
        feeling: p.emotionalIdentity,
        city: p.city,
        address: p.location,
        coordinates: p.coordinates,
        googlePlaceId: p.googlePlaceId,
        wikiTitle: p.wikiTitle ?? ATLAS_LANDMARK_WIKI_TITLES[p.id],
        categoryHint: p.category,
        actionType: 'place',
        placeId: p.id,
      }));
  }

  if (nodeId === 'libraries') {
    return places
      .filter(
        (p) =>
          p.category === 'Colleges' ||
          p.primaryEmotion === 'Peaceful' ||
          p.primaryEmotion === 'Inspiring'
      )
      .slice(0, 3)
      .map((p) => ({
        id: p.id,
        title: p.name,
        subtitle: `${p.city} · ${p.primaryEmotion}`,
        feeling: p.emotionalIdentity,
        city: p.city,
        address: p.location,
        coordinates: p.coordinates,
        googlePlaceId: p.googlePlaceId,
        wikiTitle: p.wikiTitle ?? ATLAS_LANDMARK_WIKI_TITLES[p.id],
        categoryHint: p.category,
        actionType: 'place',
        placeId: p.id,
      }));
  }

  // art-spaces
  const artCorners = corners.filter((c) =>
    c.categories.includes('Creative Spaces')
  );
  return artCorners.slice(0, 3).map((c) => ({
    id: c.id,
    title: c.name,
    subtitle: `${c.neighbourhood}, ${c.city}`,
    feeling: c.personality,
    city: c.city,
    address: c.address,
    coordinates: c.coordinates,
    googlePlaceId: c.googlePlaceId,
    categoryHint: c.placeKind,
    uploadedPhotos: c.photos,
    actionType: 'viberadar',
  }));
}

export function DiscoveryUniverse({
  places,
  onSelectPlace,
  onOpenHiddenCorners,
  onOpenVibeRadar,
}: DiscoveryUniverseProps) {
  const prefersReduced = useReducedMotion();
  const [activeNodeId, setActiveNodeId] = useState<UniverseNodeId>('cafes');

  const activeNode =
    UNIVERSE_NODES.find((n) => n.id === activeNodeId) ?? UNIVERSE_NODES[0];

  const items = useMemo(
    () => getMatchesForNode(activeNodeId, places, VERIFIED_HIDDEN_CORNERS),
    [activeNodeId, places]
  );

  const ActiveIcon = activeNode.icon;

  return (
    <section className="mb-10 border border-[#F5EFE2]/14 bg-[#143025] p-5 sm:p-8">
      <div className="flex flex-col gap-3 border-b border-[#F5EFE2]/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Discovery Universe</span>
          </p>
          <h3 className="mt-1 font-editorial text-2xl font-normal text-[#F5EFE2] sm:text-3xl">
            Explore interconnected spatial worlds
          </h3>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-[#C6B7E2]">
          Select any category node in orbit to trace animated filaments across cafés,
          gardens, bookstores, libraries, bakeries, art spaces, and hidden corners.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Orbital Interactive Node Canvas */}
        <div
          className="relative lg:col-span-7 h-[350px] sm:h-[400px] overflow-hidden border border-[#F5EFE2]/12 bg-[#0E231B]"
          style={{
            backgroundImage: `radial-gradient(circle at ${activeNode.x}% ${activeNode.y}%, ${activeNode.accentHex}24, transparent 52%), radial-gradient(circle at 50% 50%, rgba(198, 183, 226, 0.08), transparent 62%)`,
          }}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {/* Outer Orbital Ellipses */}
            <ellipse
              cx="50"
              cy="50"
              rx="36"
              ry="34"
              stroke="rgba(198, 183, 226, 0.16)"
              strokeWidth="0.28"
              strokeDasharray="1.4 1.4"
              fill="none"
            />
            <ellipse
              cx="50"
              cy="50"
              rx="20"
              ry="19"
              stroke="rgba(216, 255, 75, 0.14)"
              strokeWidth="0.22"
              fill="none"
            />

            {/* Animated Connection Filaments from Center Core to Each Category */}
            {UNIVERSE_NODES.map((node) => {
              const isSelected = node.id === activeNodeId;
              const ctrlX = (50 + node.x) / 2 + (node.y > 50 ? -6 : 6);
              const ctrlY = (50 + node.y) / 2 + (node.x > 50 ? 6 : -6);
              return (
                <motion.path
                  key={`${node.id}-${isSelected ? 'active' : 'idle'}`}
                  d={`M 50 50 Q ${ctrlX} ${ctrlY} ${node.x} ${node.y}`}
                  stroke={isSelected ? node.accentHex : 'rgba(245, 239, 226, 0.14)'}
                  strokeWidth={isSelected ? '0.65' : '0.25'}
                  fill="none"
                  initial={prefersReduced ? undefined : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                />
              );
            })}
          </svg>

          {/* Central Orbital Hub */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-[#D8FF4B]/40 bg-[#143025]/95 text-center shadow-xl"
          >
            <span className="font-display text-[10px] font-bold tracking-[0.2em] text-[#D8FF4B] uppercase">
              ETHOSPACE
            </span>
            <span className="font-editorial italic text-[11px] text-[#C6B7E2]">
              Atlas
            </span>
          </div>

          {/* 7 Interactive Category Nodes */}
          {UNIVERSE_NODES.map((node) => {
            const Icon = node.icon;
            const isSelected = node.id === activeNodeId;
            return (
              <motion.button
                key={node.id}
                type="button"
                onClick={() => setActiveNodeId(node.id)}
                onMouseEnter={() => setActiveNodeId(node.id)}
                aria-pressed={isSelected}
                data-cursor={node.label}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                animate={
                  prefersReduced
                    ? undefined
                    : { scale: isSelected ? 1.12 : 1 }
                }
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B] rounded-full p-1"
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full border bg-[#143025] transition-shadow"
                  style={{
                    borderColor: isSelected ? node.accentHex : 'rgba(245, 239, 226, 0.24)',
                    color: node.accentHex,
                    boxShadow: isSelected ? `0 0 24px ${node.accentHex}55` : 'none',
                  }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span
                  className={`mt-1.5 rounded-sm px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#1B3D30] text-[#F5EFE2]'
                      : 'text-[#C6B7E2]'
                  }`}
                >
                  {node.label}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Node Specimen & Portal Card */}
        <div className="lg:col-span-5 flex flex-col justify-between border border-[#F5EFE2]/14 bg-[#0E231B] p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeNode.id}
              initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24 }}
              className="space-y-4"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#F5EFE2]/10 pb-3.5">
                <div>
                  <p
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: activeNode.accentHex }}
                  >
                    <ActiveIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeNode.label} Realm</span>
                  </p>
                  <p className="mt-1 font-editorial italic text-sm text-[#C6B7E2]">
                    {activeNode.tagline}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 border border-[#F5EFE2]/10 bg-[#143025] p-3"
                  >
                    <PlacePhoto
                      placeKey={item.id}
                      name={item.title}
                      city={item.city}
                      address={item.address}
                      coordinates={item.coordinates}
                      googlePlaceId={item.googlePlaceId}
                      wikiTitle={item.wikiTitle}
                      categoryHint={item.categoryHint}
                      uploadedPhotos={item.uploadedPhotos}
                      showAttribution={false}
                      alt={item.title}
                      className="h-12 w-12 shrink-0 border border-[#F5EFE2]/15"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#F5EFE2] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#C6B7E2] truncate">
                        {item.subtitle}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#F5EFE2]/75 line-clamp-1">
                        {item.feeling}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (item.actionType === 'place' && item.placeId) {
                          onSelectPlace(item.placeId);
                        } else if (item.actionType === 'viberadar') {
                          onOpenVibeRadar?.();
                        } else {
                          onOpenHiddenCorners?.();
                        }
                      }}
                      aria-label={`Explore ${item.title}`}
                      className="rounded-sm border border-[#F5EFE2]/18 p-1.5 text-[#D8FF4B] hover:bg-[#1B3D30] shrink-0"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5EFE2]/10 pt-4 text-xs">
            {onOpenHiddenCorners && (
              <button
                type="button"
                onClick={onOpenHiddenCorners}
                className="inline-flex items-center gap-1.5 font-medium text-[#C6B7E2] hover:underline underline-offset-4"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Hidden Corners Gallery</span>
              </button>
            )}
            {onOpenVibeRadar && (
              <button
                type="button"
                onClick={onOpenVibeRadar}
                className="inline-flex items-center gap-1.5 font-medium text-[#D8FF4B] hover:underline underline-offset-4"
              >
                <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Scan Nearby on VibeRadar</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
