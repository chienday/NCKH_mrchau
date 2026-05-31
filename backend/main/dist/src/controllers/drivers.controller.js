"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllDrivers = getAllDrivers;
exports.getDriverById = getDriverById;
exports.createDriver = createDriver;
exports.updateDriver = updateDriver;
exports.getDriverDeliveries = getDriverDeliveries;
exports.getDriverSpecificDelivery = getDriverSpecificDelivery;
exports.getDriverRouteDelivery = getDriverRouteDelivery;
exports.updateDriverLocation = updateDriverLocation;
exports.deliveryStatusChange = deliveryStatusChange;
const drivers_services_1 = require("../services/drivers.services");
const drivers_validation_1 = require("../validation/drivers.validation");
function getAllDrivers(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const drivers = yield (0, drivers_services_1.getAllDriversService)();
            res.status(200).json({
                success: true,
                message: "Drivers fetched successfully",
                data: drivers,
            });
            return;
        }
        catch (error) {
            console.error("Get Jobs Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
            return;
        }
    });
}
function getDriverById(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { id } = req.params;
        try {
            const driver = yield (0, drivers_services_1.getDriverByIdService)(id);
            if (!driver) {
                res.status(404).json({
                    success: false,
                    message: "Driver not found",
                    data: null,
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: "Driver fetched successfully",
                data: driver,
            });
        }
        catch (error) {
            console.error("Get Driver By ID Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function createDriver(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            console.log("Create Driver Request Body:", req.body);
            const validationResult = drivers_validation_1.driverSchema.safeParse(req.body);
            if (validationResult.success) {
                const driverData = validationResult.data;
                const existingDriver = yield (0, drivers_services_1.getDriverByEmailService)(driverData.email);
                if (existingDriver) {
                    res.status(400).json({
                        success: false,
                        message: "Driver with this email already exists",
                        data: null,
                    });
                    return;
                }
                const newDriver = yield (0, drivers_services_1.createDriverService)(driverData);
                res.status(201).json({
                    success: true,
                    message: "Driver created successfully",
                    data: newDriver,
                });
                return;
            }
            if (!validationResult.success) {
                console.error("Validation Error:", validationResult.error.errors);
                res.status(400).json({
                    success: false,
                    message: "Validation Error",
                    errors: validationResult.error.errors,
                });
                return;
            }
        }
        catch (error) {
            console.error("Create Driver Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function updateDriver(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { id } = req.params;
        const driverData = req.body;
        try {
            const validationResult = drivers_validation_1.driverSchema.safeParse(driverData);
            if (!validationResult.success) {
                res.status(400).json({
                    success: false,
                    message: "Validation Error",
                    errors: validationResult.error.errors,
                });
                return;
            }
            const existingDriver = yield (0, drivers_services_1.getDriverByIdService)(id);
            if (!existingDriver) {
                res.status(404).json({
                    success: false,
                    message: "Driver not found",
                    data: null,
                });
                return;
            }
            if (validationResult.success) {
                const updatedDriver = yield (0, drivers_services_1.updateDriverService)(id, driverData);
                if (!updatedDriver) {
                    res.status(404).json({
                        success: false,
                        message: "Driver not found",
                        data: null,
                    });
                    return;
                }
                res.status(200).json({
                    success: true,
                    message: "Driver updated successfully",
                    data: updatedDriver,
                });
                return;
            }
        }
        catch (error) {
            console.error("Update Driver Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function getDriverDeliveries(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { id } = req.params;
        const { date } = req.query;
        if (!id) {
            res.status(400).json({
                success: false,
                message: "Driver ID is required",
                data: null,
            });
            return;
        }
        if (!date) {
            res.status(400).json({
                success: false,
                message: "Date is required",
                data: null,
            });
            return;
        }
        try {
            console.log("reached here");
            console.log("Driver ID:", id, "Date:", date);
            const driver = yield (0, drivers_services_1.getDriverByIdService)(id);
            if (!driver) {
                console.error("Driver not found for ID:", id);
                res.status(404).json({
                    success: false,
                    message: "Driver not found",
                    data: null,
                });
                return;
            }
            const driverDeliveryQueue = yield (0, drivers_services_1.getDriverDeliveriesService)(id, date);
            // console.log("Driver Delivery Queue:", driverDeliveryQueue);
            if (driverDeliveryQueue.length === 0) {
                console.error("No assigned deliveries for this driver on this date:", date);
                res.status(200).json({
                    success: true,
                    message: `No assigned deliveries for this driver on this date: ${date}`,
                    data: null,
                }); //if no assigned shd show this message and not 404 and also is success only
                return;
            }
            res.status(200).json({
                success: true,
                message: "Driver deliveries fetched successfully",
                data: driverDeliveryQueue,
            });
        }
        catch (error) {
            console.error("Get Driver Deliveries Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function getDriverSpecificDelivery(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { id, deliveryId } = req.params;
        const { date } = req.query;
        if (!id || !deliveryId) {
            res.status(400).json({
                success: false,
                message: "Driver ID is required",
                data: null,
            });
            return;
        }
        if (!date) {
            res.status(400).json({
                success: false,
                message: "Date is required",
                data: null,
            });
            return;
        }
        try {
            console.log("reached here");
            const driver = yield (0, drivers_services_1.getDriverByIdService)(id);
            if (!driver) {
                res.status(404).json({
                    success: false,
                    message: "Driver not found",
                    data: null,
                });
                return;
            }
            const deliveryDetails = yield (0, drivers_services_1.getDeliveryForDriver)(id, date, deliveryId);
            // console.log("Driver Delivery Queue:", driverDeliveryQueue);
            if (deliveryDetails.length === 0) {
                res.status(200).json({
                    success: true,
                    message: `No assigned deliveries for this driver on this date: ${date}`,
                    data: null,
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: "Driver deliveries fetched successfully",
                data: deliveryDetails,
            });
        }
        catch (error) {
            console.error("Get Driver Deliveries Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function getDriverRouteDelivery(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { id, deliveryId } = req.params;
        if (!id || !deliveryId) {
            res.status(400).json({
                success: false,
                message: id ? "Delivery ID is required" : "Driver ID is required",
                data: null,
            });
            return;
        }
        try {
            const driver = yield (0, drivers_services_1.getDriverByIdService)(id);
            if (!driver) {
                res.status(404).json({
                    success: false,
                    message: "Driver not found",
                    data: null,
                });
                return;
            }
            const routeForDelivery = yield (0, drivers_services_1.getDriverRouteDeliveryService)(id, deliveryId);
            if (!routeForDelivery) {
                res.status(404).json({
                    success: false,
                    message: "No route found for this delivery",
                    data: null,
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: "Driver route fetched successfully",
                data: routeForDelivery,
            });
        }
        catch (error) {
            console.error("Get Driver Deliveries Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function updateDriverLocation(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { id } = req.params;
        if (!id) {
            res.status(400).json({
                success: false,
                message: "Driver ID is required",
                data: null,
            });
            return;
        }
        try {
            // const validationResult = driverLocationSchema.safeParse(req.body);
            console.log("Update Driver Location Request Body:", req.body);
            // if (!validationResult.success) {
            //   res.status(400).json({
            //     success: false,
            //     message: "Validation Error",
            //     errors: validationResult.error.errors,
            //   });
            //   return;
            // }
            const { driver_id, latitude, longitude, timestamp } = req.body;
            const driver = yield (0, drivers_services_1.getDriverByIdService)(id);
            console.log("Driver found:", driver);
            if (!driver) {
                res.status(404).json({
                    success: false,
                    message: "Driver not found",
                    data: null,
                });
                return;
            }
            const location = {
                driver_id,
                latitude,
                longitude,
                timestamp: timestamp ? new Date(timestamp) : new Date(),
            };
            const updatedDriverLocation = yield (0, drivers_services_1.updateDriverLocationService)(id, location);
            if (!updatedDriverLocation) {
                res.status(404).json({
                    success: false,
                    message: "Driver not found",
                    data: null,
                });
                return;
            }
            console.log("Updated Driver Location:", updatedDriverLocation);
            res.status(200).json({
                success: true,
                message: "Driver location updated successfully",
                data: updatedDriverLocation,
            });
        }
        catch (error) {
            console.error("Update Driver Location Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function deliveryStatusChange(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { id, delivery_id } = req.params;
        const { status } = req.body;
        if (!id || !delivery_id || !status) {
            res.status(400).json({
                success: false,
                message: id ? "Delivery ID is required" : delivery_id ? "Status is required" : "Driver ID is required",
                data: null,
            });
            return;
        }
        try {
            const driver = yield (0, drivers_services_1.getDriverByIdService)(id);
            if (!driver) {
                res.status(404).json({
                    success: false,
                    message: "Driver not found",
                    data: null,
                });
                return;
            }
            const updatedDeliveryQueue = yield (0, drivers_services_1.deliveryStatusChangeService)(id, delivery_id, status);
            if (!updatedDeliveryQueue) {
                res.status(404).json({
                    success: false,
                    message: "Delivery not found",
                    data: null,
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: "Driver delivery status updated successfully",
                data: updatedDeliveryQueue,
            });
        }
        catch (error) {
            console.error("Start Delivery Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
