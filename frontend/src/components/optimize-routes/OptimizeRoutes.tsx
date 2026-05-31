"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Route, Loader2 } from "lucide-react";
import { getAllDrivers, RouteResponse } from "@/lib/types";
import {
  getDriversData,
  getRouteByDriverIdAndDate,
  getPolylineFromOSRM,
} from "@/lib/clientSideDataServices";
import { Calendar } from "../ui/calendar";
import dynamic from "next/dynamic";

// Dynamically import the Leaflet map component (SSR not supported by Leaflet)
const LeafletRouteMap = dynamic(
  () => import("./LeafletRouteMap").then((mod) => mod.LeafletRouteMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin mr-2" />
        Loading map...
      </div>
    ),
  }
);

// Utility function to format date without timezone issues
const formatDateForAPI = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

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

// Predefined colors for polylines
const polylineColors = [
  "#FF4444", // Red
  "#4CAF50", // Green
  "#2196F3", // Blue
  "#FF9800", // Orange
  "#9C27B0", // Purple
  "#00BCD4", // Cyan
  "#795548", // Brown
  "#607D8B", // Blue Grey
  "#E91E63", // Pink
];

export function OptimizeRoutes() {
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null);
  const [optimized, setOptimized] = useState(true);
  const [routes, setRoutes] = useState<RouteResponse[]>([]);
  const [drivers, setDrivers] = useState<getAllDrivers[]>([]);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedMarker, setSelectedMarker] = useState<MarkerInfo | null>(null);
  const [routePolylines, setRoutePolylines] = useState<[number, number][][]>(
    []
  );
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);

  // Memoized function to get driver name
  const getDriverName = useCallback(
    (driverId: string) => {
      const driver = drivers.find((d) => d.driver_id === driverId);
      return driver
        ? `${driver.first_name} ${driver.last_name}`
        : "Unknown Driver";
    },
    [drivers]
  );

  const handleSelectDriver = (driverId: string) => {
    setSelectedDriver(driverId);
    // Clear previous routes and polylines when changing driver
    setRoutes([]);
    setRoutePolylines([]);
    setSelectedMarker(null);
    setOptimized(false);
  };

  const handleGetRoute = async () => {
    if (!selectedDriver || !date) {
      toast.error("Please select a driver and date");
      return;
    }

    setIsLoadingRoute(true);
    try {
      // Fix timezone issue by using local date formatting
      const formattedDate = formatDateForAPI(date);

      console.log("Selected date:", date);
      console.log("Formatted date for API:", formattedDate);

      const routeData = await getRouteByDriverIdAndDate(
        selectedDriver,
        formattedDate
      );
      console.log("routeData:", routeData);
      if (!routeData || routeData.length === 0) {
        toast.error(
          "No deliveries assigned to this driver for the selected date."
        );
        setRoutes([]);
        setRoutePolylines([]);
        return;
      }

      // Sort routes by sequence
      const sortedRoutes =
        routeData.length > 1
          ? routeData.sort((a, b) => a.sequence - b.sequence)
          : routeData;
      setRoutes(sortedRoutes);
      setOptimized(true);

      // Fetch polylines from OSRM (free, no API key needed)
      const fetchedPolylines = await getPolylineFromOSRM(
        sortedRoutes,
        selectedDriver,
        drivers
      );
      if (fetchedPolylines && fetchedPolylines.length > 0) {
        setRoutePolylines(fetchedPolylines);
        toast.success(
          `Route loaded successfully with ${fetchedPolylines.length} route segments`
        );
      } else if (sortedRoutes.length === 1) {
        // Special case: only one delivery location
        setRoutePolylines([]);
        toast.success("Route loaded successfully (single delivery location)");
      } else {
        toast.warning("Route loaded but polylines could not be fetched");
      }
    } catch (error) {
      toast.error("Failed to fetch route data");
      console.error("Route fetch error:", error);
    } finally {
      setIsLoadingRoute(false);
    }
  };

  // Calculate map center based on routes or driver location
  const mapCenter = useMemo((): [number, number] => {
    if (routes.length > 0) {
      const avgLat =
        routes.reduce((sum, route) => sum + route.latitude, 0) / routes.length;
      const avgLng =
        routes.reduce((sum, route) => sum + route.longitude, 0) / routes.length;
      return [avgLat, avgLng];
    }

    if (selectedDriver) {
      const driver = drivers.find((d) => d.driver_id === selectedDriver);
      return [
        driver?.driver_location[0]?.latitude || 13.08268,
        driver?.driver_location[0]?.longitude || 74.742142,
      ];
    }

    return [13.08268, 74.742142];
  }, [routes, selectedDriver, drivers]);

  // Get driver start position
  const driverStartPosition = useMemo((): [number, number] | null => {
    if (!selectedDriver) return null;
    const driver = drivers.find((d) => d.driver_id === selectedDriver);
    if (driver?.driver_location?.[0]) {
      return [
        driver.driver_location[0].latitude,
        driver.driver_location[0].longitude,
      ];
    }
    return null;
  }, [selectedDriver, drivers]);

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const data = await getDriversData();
        setDrivers(data);
      } catch (error) {
        toast.error("Failed to fetch drivers data");
        console.error("Drivers fetch error:", error);
      }
    };
    fetchDrivers();
  }, []);

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Routes</h1>
          <p className="text-sm text-foreground">
            View the <span className="font-bold">Optimized Routes</span> for
            your drivers (Assign the drivers first).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-lg font-medium">
                Route Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Driver</label>
                  <Select
                    onValueChange={handleSelectDriver}
                    value={selectedDriver || undefined}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a driver" />
                    </SelectTrigger>
                    <SelectContent>
                      {drivers.map((driver) => (
                        <SelectItem
                          key={driver.driver_id}
                          value={driver.driver_id}
                        >
                          {getDriverName(driver.driver_id)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Date</label>
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border shadow-sm"
                  />
                </div>

                <Button
                  className="w-full gap-2"
                  onClick={handleGetRoute}
                  disabled={!selectedDriver || !date || isLoadingRoute}
                >
                  {isLoadingRoute ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Route className="h-4 w-4" />
                  )}
                  {isLoadingRoute ? "Loading..." : "Get Route"}
                </Button>

                {selectedDriver && routes.length > 0 && (
                  <div className="border rounded-md p-4 bg-muted/30">
                    <h3 className="font-medium mb-2">Route Summary</h3>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Driver: {getDriverName(selectedDriver)}</p>
                      <p>Deliveries: {routes.length}</p>
                      <p>Route Segments: {routePolylines.length}</p>
                      <p>
                        Status: {optimized ? "Optimized" : "Not optimized"}
                      </p>
                      <p>Date: {date?.toLocaleDateString()}</p>
                      {routes.length === 1 && (
                        <p className="text-yellow-600 text-xs">
                          Single delivery - no route optimization needed
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <div className="grid grid-rows-2 gap-6 h-full">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium">Route Map</CardTitle>
              </CardHeader>
              <CardContent className="p-0 h-[400px]">
                <div className="h-[400px] w-full relative">
                  {!selectedDriver ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground bg-[#f2f5f7]">
                      Select a driver and date to view their route
                    </div>
                  ) : routes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground bg-[#f2f5f7]">
                      <p>
                        No deliveries assigned to this driver for the selected
                        date.
                      </p>
                      <p className="text-sm mt-2">
                        Click &quot;Get Route&quot; to fetch route data.
                      </p>
                    </div>
                  ) : (
                    <LeafletRouteMap
                      center={mapCenter}
                      routes={routes}
                      driverStartPosition={driverStartPosition}
                      routePolylines={routePolylines}
                      polylineColors={polylineColors}
                      selectedMarker={selectedMarker}
                      onMarkerClick={(stop) => {
                        setSelectedMarker({
                          customer: stop.customer,
                          drop_location: stop.drop_location,
                          delivery_id: stop.delivery_id,
                          time_slot: stop.time_slot,
                          sequence: stop.sequence,
                        });
                      }}
                      onPopupClose={() => setSelectedMarker(null)}
                    />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium">
                  Delivery Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-[300px] overflow-auto">
                  {routes.length === 0 ? (
                    <div className="flex items-center justify-center h-[100px] text-muted-foreground">
                      No deliveries to display
                    </div>
                  ) : (
                    <table className="w-full">
                      <thead className="bg-muted/50 sticky top-0">
                        <tr>
                          <th className="text-left p-3 text-sm">Sequence</th>
                          <th className="text-left p-3 text-sm">Customer</th>
                          <th className="text-left p-3 text-sm">
                            Delivery Address
                          </th>
                          <th className="text-left p-3 text-sm">Time Slot</th>
                        </tr>
                      </thead>
                      <tbody>
                        {routes
                          .sort((a, b) => a.sequence - b.sequence)
                          .map((stop) => (
                            <tr
                              key={stop.delivery_id}
                              className="border-b last:border-b-0 hover:bg-muted/30 cursor-pointer"
                              onClick={() => {
                                setSelectedMarker({
                                  customer: stop.customer,
                                  drop_location: stop.drop_location,
                                  delivery_id: stop.delivery_id,
                                  time_slot: stop.time_slot,
                                  sequence: stop.sequence,
                                });
                              }}
                            >
                              <td className="p-3">
                                <div className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-sm font-medium">
                                  {stop.sequence}
                                </div>
                              </td>
                              <td className="p-3">
                                {stop.customer.first_name}{" "}
                                {stop.customer.last_name}
                              </td>
                              <td className="p-3">{stop.drop_location}</td>
                              <td className="p-3">{stop.time_slot}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}