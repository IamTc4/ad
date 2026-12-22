import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { AnimalRecord } from '../data/animals';

interface MapExplorerProps {
  animals: AnimalRecord[];
  center: [number, number]; // [lng, lat]
  zoom?: number;
  height?: string;
}

export default function MapExplorer({ animals, center, zoom = 11, height = '460px' }: MapExplorerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: 'https://tiles.openfreemap.org/styles/positron',
      center,
      zoom,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    mapRef.current = map;

    const markers: maplibregl.Marker[] = [];

    animals.forEach((animal) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', `${animal.name} in ${animal.area}, ${animal.city}`);
      el.style.width = '44px';
      el.style.height = '44px';
      el.style.borderRadius = '999px';
      el.style.border = '2.5px solid #FFFFFF';
      el.style.background = animal.listingType === 'needs_rescue' ? '#C92A2A' : '#E8590C';
      el.style.color = '#FFFFFF';
      el.style.fontWeight = '700';
      el.style.fontSize = '15px';
      el.style.cursor = 'pointer';
      el.style.boxShadow = '0 4px 12px rgba(0,0,0,0.22)';
      el.textContent = animal.name.slice(0, 1).toUpperCase();

      const popupHtml = `
        <div style="font-family: system-ui, sans-serif; min-width: 180px;">
          <strong style="font-size: 15px;">${escapeHtml(animal.name)}</strong>
          <div style="font-size: 13px; color: #555; margin: 2px 0 8px;">${escapeHtml(animal.ageLabel)} • ${escapeHtml(animal.area)}</div>
          <a href="/animal/${encodeURIComponent(animal.slug)}" style="display:inline-block; padding: 6px 12px; background:#E8590C; color:#fff; border-radius:999px; text-decoration:none; font-size:12px; font-weight:600;">View profile</a>
        </div>
      `;

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([animal.lngPublic, animal.latPublic])
        .setPopup(new maplibregl.Popup({ offset: 18 }).setHTML(popupHtml))
        .addTo(map);
      markers.push(marker);
    });

    return () => {
      markers.forEach((m) => m.remove());
      map.remove();
      mapRef.current = null;
    };
  }, [animals, center[0], center[1], zoom]);

  return (
    <div className="map-shell">
      <div ref={containerRef} className="map-canvas" style={{ height }} aria-label="Community adoption map powered by OpenFreeMap" />
    </div>
  );
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
