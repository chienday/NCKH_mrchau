"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck, Package, Users } from "lucide-react";

interface Delivery {
  delivery_id: string;
  dropoff_location: string;
  customer: {
    first_name: string;
    last_name: string;
  };
}

interface Driver {
  driver_id: string;
  first_name: string;
  last_name: string;
  phone_number: string;
}

export function ManualAssign() {
  const [open, setOpen] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState<string>("");
  const [selectedDriver, setSelectedDriver] = useState<string>("");
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Fetch unassigned deliveries
  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        const response = await axios.get(
          `/api/deliveries/unassigned?date=${date}`
        );
        if (response.data.success) {
          setDeliveries(response.data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch deliveries:", error);
        toast.error("Failed to load deliveries");
      }
    };

    const fetchDrivers = async () => {
      try {
        const response = await axios.get("/api/drivers");
        if (response.data.success) {
          setDrivers(response.data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch drivers:", error);
        toast.error("Failed to load drivers");
      }
    };

    if (open) {
      fetchDeliveries();
      fetchDrivers();
    }
  }, [open, date]);

  const handleAssign = async () => {
    if (!selectedDelivery || !selectedDriver) {
      toast.error("Please select both delivery and driver");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post("/api/routes/assign-manual", {
        delivery_id: selectedDelivery,
        driver_id: selectedDriver,
        date: date,
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setSelectedDelivery("");
        setSelectedDriver("");
        
        // Refresh deliveries list
        const updatedDeliveries = deliveries.filter(
          (d) => d.delivery_id !== selectedDelivery
        );
        setDeliveries(updatedDeliveries);
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to assign delivery";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getDeliveryLabel = (delivery: Delivery) => {
    return `${delivery.delivery_id} - ${delivery.customer.first_name} ${delivery.customer.last_name} (${delivery.dropoff_location})`;
  };

  const getDriverLabel = (driver: Driver) => {
    return `${driver.first_name} ${driver.last_name} (${driver.phone_number})`;
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant="outline"
        className="flex items-center gap-2"
      >
        <Users size={16} />
        Manual Assignment
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Manually Assign Delivery</DialogTitle>
            <DialogDescription>
              Select a delivery and assign it to a driver manually
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Date Input */}
            <div>
              <label className="text-sm font-medium">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Delivery Selector */}
            <div>
              <label className="text-sm font-medium">Unassigned Deliveries</label>
              <Select value={selectedDelivery} onValueChange={setSelectedDelivery}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue placeholder="Select a delivery..." />
                </SelectTrigger>
                <SelectContent>
                  {deliveries.length > 0 ? (
                    deliveries.map((delivery) => (
                      <SelectItem
                        key={delivery.delivery_id}
                        value={delivery.delivery_id}
                      >
                        {getDeliveryLabel(delivery)}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-deliveries" disabled>
                      No unassigned deliveries
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Driver Selector */}
            <div>
              <label className="text-sm font-medium">Available Drivers</label>
              <Select value={selectedDriver} onValueChange={setSelectedDriver}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue placeholder="Select a driver..." />
                </SelectTrigger>
                <SelectContent>
                  {drivers.length > 0 ? (
                    drivers.map((driver) => (
                      <SelectItem key={driver.driver_id} value={driver.driver_id}>
                        {getDriverLabel(driver)}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-drivers" disabled>
                      No available drivers
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Selected Info */}
            {selectedDelivery && selectedDriver && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-4 text-sm space-y-2">
                  <div>
                    <span className="font-medium">Delivery:</span>{" "}
                    {deliveries.find((d) => d.delivery_id === selectedDelivery)?.delivery_id}
                  </div>
                  <div>
                    <span className="font-medium">Driver:</span>{" "}
                    {drivers.find((d) => d.driver_id === selectedDriver) &&
                      `${drivers.find((d) => d.driver_id === selectedDriver)?.first_name} ${drivers.find((d) => d.driver_id === selectedDriver)?.last_name}`}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 justify-end mt-6">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssign}
              disabled={!selectedDelivery || !selectedDriver || isLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? "Assigning..." : "Assign Delivery"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
