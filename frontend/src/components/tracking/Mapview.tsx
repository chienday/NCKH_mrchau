"use client";
import { useState, useEffect } from "react";
import { getAllDrivers } from "@/lib/types";
import dynamic from "next/dynamic";

// Dynamically import the Leaflet component (SSR not supported by Leaflet)
const LeafletDriverMap = dynamic(
  () => import("./LeafletDriverMap").then((mod) => mod.LeafletDriverMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Loading map...
      </div>
    ),
  }
);

interface MapViewProps {
  drivers: getAllDrivers[];
}

interface MarkerInfo {
  id: string;
  name: string;
  position: [number, number]; // [lat, lng]
}

export function MapView({ drivers }: MapViewProps) {
  const [markers, setMarkers] = useState<MarkerInfo[]>([]);

  // Safely update markers only when drivers change
  useEffect(() => {
    const newMarkers: MarkerInfo[] = drivers
      .filter((driver) => {
        // Filter out drivers without valid location data
        return (
          driver.driver_location &&
          driver.driver_location.length > 0 &&
          driver.driver_location[0].latitude &&
          driver.driver_location[0].longitude &&
          !isNaN(driver.driver_location[0].latitude) &&
          !isNaN(driver.driver_location[0].longitude)
        );
      })
      .map((driver) => ({
        id: driver.driver_id,
        name: `${driver.first_name} ${driver.last_name || ""}`.trim(),
        position: [
          Number(driver.driver_location[0].latitude),
          Number(driver.driver_location[0].longitude),
        ] as [number, number],
      }));

    setMarkers(newMarkers);
  }, [drivers]);

  // Calculate center point for the map
  const getMapCenter = (): [number, number] => {
    if (markers.length === 0) {
      // Default center (Bangalore coordinates)
      return [12.9716, 77.5946];
    }

    const avgLat =
      markers.reduce((sum, marker) => sum + marker.position[0], 0) /
      markers.length;
    const avgLng =
      markers.reduce((sum, marker) => sum + marker.position[1], 0) /
      markers.length;

    return [avgLat, avgLng];
  };

  return (
    <div className="h-full w-full">
      <LeafletDriverMap
        markers={markers}
        center={getMapCenter()}
      />
    </div>
  );
}