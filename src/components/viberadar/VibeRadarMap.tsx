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
import { RADAR_CATEGORY_META } from '../../data/vibeRadarConfig';
import { formatDistance } from '../../services/vibeRadarService';
import { RadarAnchor, RadarPlaceRecord } from '../../types/vibeRadar';
import { formatCoordinates } from '../../utils/formatters';
import { escapeHtml, sanitizeExternalUrl } from '../../utils/security';
import { PlacePhoto } from '../common/PlacePhoto';
import { VibeRadarCard } from './VibeRadarCard';

interface VibeRadarMapProps {
  anchor: RadarAnchor;
  radiusKm: number;
  places: RadarPlaceRecord[];
  activePlaceId: string | null;
  onSelectPlace: (id: string) => void;
  viewMode: 'map' | 'list';
  onViewModeChange: (mode: 'map' | 'list') => void;
  savedIds: string[];
  onToggleSave: (place: RadarPlaceRecord) => void;
  onOpenDetail: (id: string) => void;
}

export function VibeRadarMap({
  anchor,
  radiusKm,
  places,
  activePlaceId,
  onSelectPlace,
  viewMode,
  onViewModeChange,
  savedIds,
  onToggleSave,
  onOpenDetail,
}: VibeRadarMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const radarLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const [darkTone, setDarkTone] = useState(true);

  const activePlace =
    places.find((p) => p.id === activePlaceId) ?? places[0] ?? null;

  useEffect(() => {
    if (viewMode !== 'map' || !containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [anchor.coordinates.lat, anchor.coordinates.lng],
      zoom: radiusKm <= 2 ? 14 : radiusKm <= 6 ? 13 : 12,
      zoomControl: false,
      scrollWheelZoom: false,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    const tile = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
        maxZoom: 19,
        className: 'etho-osm-tiles',
      }
    ).addTo(map);

    const radarLayer = L.layerGroup().addTo(map);
    const markersLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    tileRef.current = tile;
    radarLayerRef.current = radarLayer;
    markersLayerRef.current = markersLayer;

    const timer = window.setTimeout(() => map.invalidateSize(), 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
      radarLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, [viewMode]);

  useEffect(() => {
    const el = tileRef.current?.getContainer();
    if (!el) return;
    if (darkTone) {
      el.classList.add('etho-osm-tiles');
      el.classList.remove('etho-osm-tiles-natural');
    } else {
      el.classList.remove('etho-osm-tiles');
      el.classList.add('etho-osm-tiles-natural');
    }
  }, [darkTone, viewMode]);

  // Draw user anchor beacon & discovery radius circle
  useEffect(() => {
    const map = mapRef.current;
    const radarLayer = radarLayerRef.current;
    if (!map || !radarLayer || viewMode !== 'map') return;

    radarLayer.clearLayers();

    const radiusCircle = L.circle(
      [anchor.coordinates.lat, anchor.coordinates.lng],
      {
        radius: radiusKm * 1000,
        color: '#D8FF4B',
        weight: 1.5,
        opacity: 0.6,
        fillColor: '#D8FF4B',
        fillOpacity: 0.06,
        dashArray: '6 6',
      }
    );
    radiusCircle.addTo(radarLayer);

    const beaconIcon = L.divIcon({
      className: 'etho-marker-wrapper',
      html: `<div class="radar-user-beacon" aria-label="Your selected radar anchor">
        <span class="radar-user-beacon__ring--outer"></span>
        <span class="radar-user-beacon__ring"></span>
        <span class="radar-user-beacon__core"></span>
      </div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const userMarker = L.marker(
      [anchor.coordinates.lat, anchor.coordinates.lng],
      {
        icon: beaconIcon,
        title: `Anchor: ${anchor.label}`,
        zIndexOffset: 900,
      }
    );
    userMarker.addTo(radarLayer);

    map.fitBounds(radiusCircle.getBounds(), { padding: [28, 28], animate: true });
  }, [anchor, radiusKm, viewMode]);

  // Draw category-distinct place markers with staggered drop-in
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer || viewMode !== 'map') return;

    markersLayer.clearLayers();

    places.forEach((place, idx) => {
      const catMeta = RADAR_CATEGORY_META[place.category];
      const isActive = place.id === activePlace?.id;
      const delayMs = Math.min(idx * 40, 440);

      const icon = L.divIcon({
        className: 'etho-marker-wrapper',
        html: `<div class="radar-marker ${catMeta.markerClass} ${
          isActive ? 'radar-marker--active' : ''
        }" style="animation-delay:${delayMs}ms" aria-label="${escapeHtml(place.name)}">
          <span class="text-xs leading-none">${catMeta.glyph}</span>
        </div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker([place.coordinates.lat, place.coordinates.lng], {
        icon,
        title: `${place.name} · ${place.category}`,
      });

      marker.on('click', () => {
        onSelectPlace(place.id);
        map.flyTo(
          [place.coordinates.lat, place.coordinates.lng],
          Math.max(map.getZoom(), 14),
          { duration: 0.45 }
        );
      });

      marker.addTo(markersLayer);
    });
  }, [places, activePlace?.id, viewMode, onSelectPlace]);

  const handleFitRadar = () => {
    const map = mapRef.current;
    if (!map) return;
    const circleBounds = L.latLng(
      anchor.coordinates.lat,
      anchor.coordinates.lng
    ).toBounds(radiusKm * 2000);
    map.fitBounds(circleBounds, { padding: [24, 24], animate: true });
  };

  return (
    <section className="space-y-5">
      {/* Legend + Map/List Toggle */}
      <div className="flex flex-col gap-3 border border-[#F5EFE2]/12 bg-[#143025] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#C6B7E2]">
          <span className="inline-flex items-center gap-1.5 text-[#D8FF4B]">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#D8FF4B]" />
            <span>Your Anchor ({radiusKm} km ring)</span>
          </span>
          {(
            [
              'Café',
              'Restaurant',
              'Bakery',
              'Attraction',
              'Bookstore',
              'Library',
              'Garden',
              'Art Gallery',
            ] as const
          ).map(
            (cat) => {
              const meta = RADAR_CATEGORY_META[cat];
              return (
                <span key={cat} className="inline-flex items-center gap-1 text-[#F5EFE2]/85">
                  <span aria-hidden="true">{meta.glyph}</span>
                  <span>{meta.label}</span>
                </span>
              );
            }
          )}
        </div>

        <div
          role="group"
          aria-label="Switch VibeRadar between map and list views"
          className="inline-flex items-center gap-1 self-start rounded-md border border-[#F5EFE2]/15 bg-[#0E231B] p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('map')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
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
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'list'
                ? 'bg-[#D8FF4B] text-[#0E231B]'
                : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span>List View ({places.length})</span>
          </button>
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Interactive Radar Map */}
          <div className="relative lg:col-span-7 h-[440px] sm:h-[540px] overflow-hidden border border-[#F5EFE2]/15 bg-[#0E231B]">
            <div
              ref={containerRef}
              className="h-full w-full"
              aria-label="VibeRadar interactive OpenStreetMap showing your anchor, discovery radius, and nearby places"
            />
            <div className="pointer-events-none absolute left-3 top-3 z-[400] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleFitRadar}
                className="pointer-events-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B]/92 px-3 py-1.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] backdrop-blur-sm transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                <span>Fit {radiusKm} km Radar</span>
              </button>
              <button
                type="button"
                onClick={() => setDarkTone((prev) => !prev)}
                className="pointer-events-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B]/92 px-3 py-1.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] backdrop-blur-sm transition-colors"
              >
                <SunMoon className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                <span>{darkTone ? 'Natural OSM' : 'Midnight Atlas'}</span>
              </button>
            </div>
          </div>

          {/* Floating / Adjacent Selected Preview Card */}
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
                      wikiPageId={activePlace.wikiPageId}
                      wikiTitle={activePlace.wikiTitle}
                      categoryHint={activePlace.category}
                      lazy={false}
                      alt={activePlace.name}
                      variant="preview"
                      className="h-48 w-full"
                    >
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/90 via-[#0E231B]/25 to-transparent" />
                      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#F5EFE2]">
                          {RADAR_CATEGORY_META[activePlace.category].glyph} {activePlace.category}
                        </span>
                        <span className="font-mono-tabular font-semibold text-[#D8FF4B]">
                          {formatDistance(activePlace.distanceKm)} away
                        </span>
                      </div>
                    </PlacePhoto>
                    <button
                      type="button"
                      onClick={() => onToggleSave(activePlace)}
                      aria-label={
                        savedIds.includes(activePlace.id)
                          ? 'Remove from My Collection'
                          : 'Save to My Collection'
                      }
                      className={`absolute right-3 top-3 z-20 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md border p-2 backdrop-blur-sm transition-colors ${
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

                    {/* Why it matches */}
                    <div className="border border-[#D8FF4B]/25 bg-[#0E231B] p-3 space-y-1">
                      <p className="text-[11px] font-medium tracking-wider text-[#D8FF4B] uppercase">
                        Why It Matches
                      </p>
                      <p className="text-xs leading-relaxed text-[#F5EFE2]/90">
                        {activePlace.matchReasons.join(' · ')}
                      </p>
                    </div>

                    {/* Unboxed metadata */}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#C6B7E2]">
                      <span>{activePlace.priceCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                        <span>{activePlace.openingStatus.label}</span>
                      </span>
                    </div>

                    <p className="text-[11px] text-[#C6B7E2]/80">
                      {activePlace.tagTransparencyNote} ·{' '}
                      <span className="font-mono-tabular">
                        {formatCoordinates(activePlace.coordinates)}
                      </span>
                    </p>

                    <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                      <a
                        href={
                          sanitizeExternalUrl(activePlace.googleMapsUri) ??
                          `https://www.openstreetmap.org/directions?from=${anchor.coordinates.lat}%2C${anchor.coordinates.lng}&to=${activePlace.coordinates.lat}%2C${activePlace.coordinates.lng}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-3 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors"
                      >
                        <span>Directions</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onOpenDetail(activePlace.id)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#D8FF4B] px-3 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
                      >
                        <span>Place Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="border border-[#F5EFE2]/12 bg-[#143025] p-6 text-center text-sm text-[#C6B7E2]">
                  No nearby places matched your current filters inside {radiusKm} km.
                </div>
              )}
            </AnimatePresence>

            {/* Compact Nearby Selector List */}
            {places.length > 0 && (
              <div className="border border-[#F5EFE2]/12 bg-[#143025] p-4">
                <p className="mb-2 text-xs font-medium text-[#C6B7E2]">
                  Ranked Nearby Matches ({places.length})
                </p>
                <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
                  {places.map((p) => {
                    const selected = p.id === activePlace?.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectPlace(p.id)}
                        className={`flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-xs transition-colors ${
                          selected
                            ? 'border border-[#D8FF4B]/45 bg-[#1B3D30] text-[#F5EFE2]'
                            : 'text-[#C6B7E2] hover:bg-[#0E231B]/60 hover:text-[#F5EFE2]'
                        }`}
                      >
                        <span className="truncate pr-2">
                          {RADAR_CATEGORY_META[p.category].glyph} {p.name}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-[#D8FF4B] shrink-0">
                          {formatDistance(p.distanceKm)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {places.map((place, idx) => (
            <VibeRadarCard
              key={place.id}
              place={place}
              anchorCoordinates={anchor.coordinates}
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
