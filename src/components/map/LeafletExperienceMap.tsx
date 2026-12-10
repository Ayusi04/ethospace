import L from 'leaflet';
import { Maximize2, SunMoon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getPlaceEmotionMeta } from '../../services/placeAnalyticsService';
import { PlaceRecord } from '../../types/place';

interface LeafletExperienceMapProps {
  places: PlaceRecord[];
  activePlaceId: string | null;
  onSelectMarker: (placeId: string) => void;
}

export function LeafletExperienceMap({
  places,
  activePlaceId,
  onSelectMarker,
}: LeafletExperienceMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const [darkTone, setDarkTone] = useState(true);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [22.5726, 88.3639],
      zoom: 11,
      zoomControl: false,
      scrollWheelZoom: true,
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

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersLayer;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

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
  }, [darkTone]);

  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    places.forEach((place) => {
      const emotionMeta = getPlaceEmotionMeta(place.primaryEmotion);
      const isActive = place.id === activePlaceId;

      const icon = L.divIcon({
        className: 'etho-marker-wrapper',
        html: `<div class="etho-marker ${emotionMeta.markerClass} ${
          isActive ? 'etho-marker--active' : ''
        }" aria-label="${place.name}, ${place.primaryEmotion}, PEI ${place.metrics.peiScore}">
          <span class="etho-marker-score">${emotionMeta.glyph}</span>
        </div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });

      const marker = L.marker([place.coordinates.lat, place.coordinates.lng], {
        icon,
        title: `${place.name} · ${place.primaryEmotion} (PEI ${place.metrics.peiScore})`,
      });

      marker.on('click', () => {
        onSelectMarker(place.id);
        map.flyTo([place.coordinates.lat, place.coordinates.lng], Math.max(map.getZoom(), 13), {
          duration: 0.55,
        });
      });

      marker.addTo(markersLayer);
    });
  }, [places, activePlaceId, onSelectMarker]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activePlaceId) return;
    const selected = places.find((p) => p.id === activePlaceId);
    if (selected) {
      map.panTo([selected.coordinates.lat, selected.coordinates.lng], {
        animate: true,
        duration: 0.45,
      });
    }
  }, [activePlaceId, places]);

  const handleFitAll = () => {
    const map = mapRef.current;
    if (!map || places.length === 0) return;
    const bounds = L.latLngBounds(
      places.map((p) => [p.coordinates.lat, p.coordinates.lng] as [number, number])
    );
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12, animate: true });
  };

  return (
    <div className="relative h-[500px] sm:h-[600px] w-full overflow-hidden border border-[#FBF7F0]/15 bg-[#130E1E]">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Interactive OpenStreetMap of West Bengal emotional place experiences"
      />

      <div className="pointer-events-none absolute left-3 top-3 z-[400] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleFitAll}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-md border border-[#FBF7F0]/20 bg-[#130E1E]/92 px-3 py-1.5 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E] backdrop-blur-sm transition-colors whitespace-nowrap shrink-0"
        >
          <Maximize2 className="h-3.5 w-3.5 text-[#F7D97E]" aria-hidden="true" />
          <span>Fit Atlas ({places.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setDarkTone((prev) => !prev)}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-md border border-[#FBF7F0]/20 bg-[#130E1E]/92 px-3 py-1.5 text-xs font-medium text-[#FBF7F0] hover:border-[#F7D97E] backdrop-blur-sm transition-colors whitespace-nowrap shrink-0"
        >
          <SunMoon className="h-3.5 w-3.5 text-[#FF6B5A]" aria-hidden="true" />
          <span>{darkTone ? 'Natural OSM' : 'Midnight Atlas'}</span>
        </button>
      </div>
    </div>
  );
}
