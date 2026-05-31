"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Driver marker icon
const driverIcon = L.divIcon({
  className: "custom-driver-marker",
  html: `<div style="
    background-color: #0f9488;
    color: white;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: bold;
    border: 3px solid white;
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  ">🚗</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -15],
});

interface MarkerInfo {
  id: string;
  name: string;
  position: [number, number];
}

interface LeafletDriverMapProps {
  markers: MarkerInfo[];
  center: [number, number];
}

export function LeafletDriverMap({ markers, center }: LeafletDriverMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapReady, setMapReady] = useState(false);

  // Initialize map manually to avoid "already initialized" error in React 18 Strict Mode
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: center,
      zoom: 12,
      scrollWheelZoom: true,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    mapRef.current = map;
    setMapReady(true);

    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update markers when data changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    // Clear all existing layers except tile layer
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    const positions: L.LatLng[] = [];

    markers.forEach((marker) => {
      const m = L.marker(marker.position, { icon: driverIcon }).addTo(map);
      m.bindPopup(`
        <div style="padding: 8px;">
          <div style="font-weight: 600; font-size: 14px;">Driver Name:</div>
          <div style="font-size: 14px;">${marker.name}</div>
          <div style="font-size: 12px; color: #666; margin-top: 4px;">ID: ${marker.id}</div>
        </div>
      `);
      positions.push(L.latLng(marker.position[0], marker.position[1]));
    });

    // Fit bounds to show all markers
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }, [mapReady, markers]);

  return (
    <div
      ref={mapContainerRef}
      style={{ height: "100%", width: "100%", zIndex: 0 }}
    />
  );
}
