"use client";
import { useEffect, useRef, useState, useId } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { RouteResponse } from "@/lib/types";

// Custom numbered marker icon
function createNumberedIcon(number: number, color: string = "#ff0000") {
  return L.divIcon({
    className: "custom-numbered-marker",
    html: `<div style="
      background-color: ${color};
      color: white;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: bold;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    ">${number}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

// Start marker icon (green)
const startIcon = L.divIcon({
  className: "custom-start-marker",
  html: `<div style="
    background-color: #22c55e;
    color: white;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 9px;
    font-weight: bold;
    border: 3px solid white;
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    letter-spacing: -0.5px;
  ">START</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
  popupAnchor: [0, -17],
});

interface MarkerInfo {
  customer: {
    createdAt: Date;
    updatedAt: Date;
    customer_id: string;
    latitude: number;
    longitude: number;
    first_name: string;
    last_name: string | null;
    email: string;
    phone_number: string;
    address: string | null;
  };
  drop_location: string;
  delivery_id: string;
  time_slot: string;
  sequence: number;
}

interface LeafletRouteMapProps {
  center: [number, number];
  routes: RouteResponse[];
  driverStartPosition: [number, number] | null;
  routePolylines: [number, number][][];
  polylineColors: string[];
  selectedMarker: MarkerInfo | null;
  onMarkerClick: (stop: RouteResponse) => void;
  onPopupClose: () => void;
}

export function LeafletRouteMap({
  center,
  routes,
  driverStartPosition,
  routePolylines,
  polylineColors,
  onMarkerClick,
}: LeafletRouteMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapReady, setMapReady] = useState(false);

  // Initialize map manually to avoid "already initialized" error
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
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update markers and polylines when data changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    // Clear all existing layers except tile layer
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    const allPositions: L.LatLng[] = [];

    // Add driver start marker
    if (driverStartPosition) {
      const marker = L.marker(driverStartPosition, { icon: startIcon }).addTo(
        map
      );
      marker.bindPopup(`
        <div style="padding: 4px;">
          <h5 style="font-weight: 600; color: #16a34a;">Driver Start Location</h5>
          <p style="font-size: 12px; color: #666;">
            ${driverStartPosition[0].toFixed(5)}, ${driverStartPosition[1].toFixed(5)}
          </p>
        </div>
      `);
      allPositions.push(L.latLng(driverStartPosition[0], driverStartPosition[1]));
    }

    // Add delivery markers
    routes.forEach((stop) => {
      const marker = L.marker([stop.latitude, stop.longitude], {
        icon: createNumberedIcon(stop.sequence),
      }).addTo(map);

      marker.bindPopup(`
        <div style="padding: 4px; min-width: 180px;">
          <h5 style="font-weight: 600; font-size: 14px;">Customer:</h5>
          <p style="font-size: 14px;">${stop.customer.first_name} ${stop.customer.last_name || ""}</p>
          <p style="font-size: 12px; margin-top: 4px;"><strong>Sequence:</strong> ${stop.sequence}</p>
          <p style="font-size: 12px;"><strong>Location:</strong> ${stop.drop_location}</p>
          <p style="font-size: 12px;"><strong>Time:</strong> ${stop.time_slot}</p>
        </div>
      `);

      marker.on("click", () => onMarkerClick(stop));

      allPositions.push(L.latLng(stop.latitude, stop.longitude));
    });

    // Add route polylines
    routePolylines.forEach((positions, index) => {
      L.polyline(positions, {
        color: polylineColors[index % polylineColors.length],
        weight: 4,
        opacity: 0.8,
      }).addTo(map);
    });

    // Fit bounds to show all markers
    if (allPositions.length > 0) {
      const bounds = L.latLngBounds(allPositions);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }
  }, [
    mapReady,
    routes,
    driverStartPosition,
    routePolylines,
    polylineColors,
    onMarkerClick,
  ]);

  return (
    <div
      ref={mapContainerRef}
      style={{ height: "100%", width: "100%", zIndex: 0 }}
    />
  );
}
