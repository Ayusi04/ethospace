import { AnimatePresence, motion } from 'framer-motion';
import L from 'leaflet';
import {
  ArrowUpRight,
  Bookmark,
  Clock,
  ExternalLink,
  List,
  Map as MapIcon,
  Maximize2,
  SunMoon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { Coordinates } from '../../types/place';
import { formatCoordinates } from '../../utils/formatters';
import { escapeHtml, sanitizeExternalUrl } from '../../utils/security';
import { PlacePhoto } from '../common/PlacePhoto';
import { HiddenCornerCard } from './HiddenCornerCard';

interface HiddenCornersMapProps {
  places: HiddenCornerPlace[];
  matchedTraitsById: Record<string, string[]>;
  center: Coordinates;
  activePlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
  viewMode: 'map' | 'list';
  onViewModeChange: (mode: 'map' | 'list') => void;
  savedIds: string[];
  onToggleSave: (placeId: string) => void;
  onOpenDetail: (placeId: string) => void;
}

export function HiddenCornersMap({
  places,
  matchedTraitsById,
  center,
  activePlaceId,
  onSelectPlace,
  viewMode,
  onViewModeChange,
  savedIds,
  onToggleSave,
  onOpenDetail,
}: HiddenCornersMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const [darkTone, setDarkTone] = useState(true);

  const activePlace = places.find((p) => p.id === activePlaceId) ?? places[0] ?? null;

  useEffect(() => {
    if (viewMode !== 'map' || !mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom: 13,
      zoomControl: false,
      scrollWheelZoom: false,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    const tileLayer = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
        maxZoom: 19,
        className: 'etho-osm-tiles',
      }
    ).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersLayer;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, [viewMode]);

  useEffect(() => {
    const tileEl = tileLayerRef.current?.getContainer();
    if (!tileEl) return;
    if (darkTone) {
      tileEl.classList.add('etho-osm-tiles');
      tileEl.classList.remove('etho-osm-tiles-natural');
    } else {
      tileEl.classList.remove('etho-osm-tiles');
      tileEl.classList.add('etho-osm-tiles-natural');
    }
  }, [darkTone, viewMode]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || viewMode !== 'map') return;
    map.flyTo([center.lat, center.lng], 13, { duration: 0.65 });
  }, [center, viewMode]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer || viewMode !== 'map') return;

    markersLayer.clearLayers();

    places.forEach((place) => {
      const isVerified = place.listingSource === 'osm-verified';
      const isActive = place.id === activePlace?.id;

      const icon = L.divIcon({
        className: 'etho-marker-wrapper',
        html: `<div class="etho-marker ${
          isVerified ? 'etho-marker--peaceful' : 'etho-marker--nostalgic'
        } ${isActive ? 'etho-marker--active' : ''}" aria-label="${escapeHtml(place.name)}">
          <span class="etho-marker-score">${isVerified ? '✦' : '◇'}</span>
        </div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });

      const marker = L.marker([place.coordinates.lat, place.coordinates.lng], {
        icon,
        title: `${place.name} (${place.neighbourhood})`,
      });

      marker.on('click', () => {
        onSelectPlace(place.id);
        map.flyTo([place.coordinates.lat, place.coordinates.lng], Math.max(map.getZoom(), 14), {
          duration: 0.5,
        });
      });

      marker.addTo(markersLayer);
    });
  }, [places, activePlace?.id, viewMode, onSelectPlace]);

  const handleFitAll = () => {
    const map = mapInstanceRef.current;
    if (!map || places.length === 0) return;
    const bounds = L.latLngBounds(
      places.map((p) => [p.coordinates.lat, p.coordinates.lng] as [number, number])
    );
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14, animate: true });
  };

  return (
    <section className="space-y-5">
      {/* Map / List Toggle & Legend */}
      <div className="flex flex-col gap-4 border border-[#F5EFE2]/12 bg-[#143025] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#C6B7E2]">
          <span className="inline-flex items-center gap-2 text-[#F5EFE2]">
            <span className="text-[#D8FF4B]" aria-hidden="true">
              ✦
            </span>
            <span>OpenStreetMap Verified Corner</span>
          </span>
          <span className="inline-flex items-center gap-2 text-[#F5EFE2]">
            <span className="text-[#C6B7E2]" aria-hidden="true">
              ◇
            </span>
            <span>Community Submission (Unverified)</span>
          </span>
        </div>

        <div
          role="group"
          aria-label="Toggle map or list view for hidden corners"
          className="inline-flex items-center gap-1 self-start rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('map')}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'map'
                ? 'bg-[#D8FF4B] text-[#0E231B]'
                : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Map View</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'list'
                ? 'bg-[#D8FF4B] text-[#0E231B]'
                : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Grid View ({places.length})</span>
          </button>
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Interactive Map Canvas */}
          <div className="relative lg:col-span-7 h-[460px] sm:h-[540px] overflow-hidden border border-[#F5EFE2]/15 bg-[#0E231B]">
            <div
              ref={mapContainerRef}
              className="h-full w-full"
              aria-label="Interactive OpenStreetMap of Hidden Corners cafés and bakeries"
            />
            <div className="pointer-events-none absolute left-3 top-3 z-[400] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleFitAll}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B]/92 px-3 py-1.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] backdrop-blur-sm transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                <span>Fit Corners ({places.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setDarkTone((prev) => !prev)}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B]/92 px-3 py-1.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] backdrop-blur-sm transition-colors"
              >
                <SunMoon className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                <span>{darkTone ? 'Natural OSM' : 'Midnight Atlas'}</span>
              </button>
            </div>
          </div>

          {/* Café Preview Card */}
          <div className="lg:col-span-5 space-y-4">
            <AnimatePresence mode="wait">
              {activePlace ? (
                <motion.div
                  key={activePlace.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-xl border border-[#F5EFE2]/15 bg-[#143025] overflow-hidden"
                >
                  <div className="relative">
                    <PlacePhoto
                      placeKey={activePlace.id}
                      name={activePlace.name}
                      city={activePlace.city}
                      address={activePlace.address}
                      coordinates={activePlace.coordinates}
                      googlePlaceId={activePlace.googlePlaceId}
                      categoryHint={activePlace.placeKind}
                      uploadedPhotos={activePlace.photos}
                      lazy={false}
                      alt={activePlace.name}
                      variant="preview"
                      className="h-48 w-full"
                    >
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/88 via-transparent to-transparent" />
                      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
                        <span className="text-[#F5EFE2] font-medium">
                          {activePlace.placeKind} · {activePlace.city}
                        </span>
                        <span
                          className={
                            activePlace.listingSource === 'osm-verified'
                              ? 'text-[#D8FF4B]'
                              : 'text-[#C6B7E2]'
                          }
                        >
                          {activePlace.verifiedLabel}
                        </span>
                      </div>
                    </PlacePhoto>
                    <button
                      type="button"
                      onClick={() => onToggleSave(activePlace.id)}
                      aria-label={
                        savedIds.includes(activePlace.id)
                          ? 'Remove from My Hidden Places'
                          : 'Save to My Hidden Places'
                      }
                      className={`absolute right-3 top-3 z-20 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border p-2 backdrop-blur-sm transition-colors ${
                        savedIds.includes(activePlace.id)
                          ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                          : 'border-[#F5EFE2]/25 bg-[#0E231B]/80 text-[#F5EFE2] hover:border-[#D8FF4B]'
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={savedIds.includes(activePlace.id) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  <div className="p-5 space-y-3.5">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#F5EFE2]">
                        {activePlace.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#C6B7E2]">{activePlace.address}</p>
                    </div>

                    <p className="font-editorial italic text-sm leading-relaxed text-[#F5EFE2]/90">
                      &ldquo;{activePlace.personality}&rdquo;
                    </p>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#C6B7E2]">
                      {activePlace.categories.map((cat, idx) => (
                        <span key={cat} className="inline-flex items-center gap-2">
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <span>{cat}</span>
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F5EFE2]/10 pt-3 text-xs text-[#C6B7E2]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                        <span>
                          {activePlace.openingHours ?? 'Opening hours not listed'}
                        </span>
                      </span>
                      <span className="font-mono-tabular text-[11px]">
                        {formatCoordinates(activePlace.coordinates)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                      <a
                        href={
                          sanitizeExternalUrl(activePlace.googleMapsUri) ??
                          `https://www.openstreetmap.org/directions?to=${activePlace.coordinates.lat}%2C${activePlace.coordinates.lng}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-3 py-2.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors"
                      >
                        <span>Get Directions</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onOpenDetail(activePlace.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#D8FF4B] px-3 py-2.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
                      >
                        <span>Open Corner</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="border border-[#F5EFE2]/12 bg-[#143025] p-6 text-center text-sm text-[#C6B7E2]">
                  No corners match the active filters.
                </div>
              )}
            </AnimatePresence>

            {/* Quick Corner Selector */}
            <div className="border border-[#F5EFE2]/12 bg-[#143025] p-4">
              <p className="text-xs font-medium text-[#C6B7E2] mb-2">
                Discovered Corners ({places.length})
              </p>
              <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                {places.map((p) => {
                  const selected = p.id === activePlace?.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPlace(p.id)}
                      className={`flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-xs transition-colors ${
                        selected
                          ? 'bg-[#1B3D30] text-[#F5EFE2] border border-[#D8FF4B]/45'
                          : 'text-[#C6B7E2] hover:bg-[#0E231B]/60 hover:text-[#F5EFE2]'
                      }`}
                    >
                      <span className="truncate pr-2">{p.name}</span>
                      <span className="text-[11px] text-[#D8FF4B] shrink-0">
                        {p.city}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {places.map((place, idx) => (
            <HiddenCornerCard
              key={place.id}
              place={place}
              matchedTraits={matchedTraitsById[place.id]}
              isSaved={savedIds.includes(place.id)}
              index={idx}
              onToggleSave={onToggleSave}
              onOpenDetail={onOpenDetail}
              onLocateOnMap={(id) => {
                onSelectPlace(id);
                onViewModeChange('map');
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
