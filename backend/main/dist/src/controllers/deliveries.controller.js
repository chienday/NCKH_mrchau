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
exports.getDeliveries = getDeliveries;
exports.getOrderHistory = getOrderHistory;
exports.getDeliveryId = getDeliveryId;
exports.updateTimeslot = updateTimeslot;
exports.createDelivery = createDelivery;
const deliveries_services_1 = require("../services/deliveries.services");
function getDeliveries(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { date } = req.query; //this is the date of delivery basically which we will have
            if (!date) {
                res.status(400).json({
                    success: false,
                    message: "Date is required",
                    data: null,
                });
                return;
            }
            const allDeliveries = yield (0, deliveries_services_1.getDeliveriesByDateService)(date);
            if ((allDeliveries === null || allDeliveries === void 0 ? void 0 : allDeliveries.length) === 0) {
                //if the length is 0 then no deliveries found
                res.status(200).json({
                    success: false,
                    message: "No deliveries found for this date",
                    data: null,
                }); //shd be a 200 as proper but no deliveries found so else if 404 then goes as error
                return;
            }
            res.status(200).json({
                success: true,
                message: "Deliveries found",
                data: allDeliveries,
            });
            return;
        }
        catch (error) {
            console.error("Get Deliveries Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function getOrderHistory(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const orderHistory = yield (0, deliveries_services_1.getCompleteOrderHistoryService)(); //for now gets complete shd limit to date also some 5 days and have pagination impletement also then
            if (!orderHistory) {
                res.status(404).json({
                    success: false,
                    message: "No deliveries found for this date",
                    data: null,
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: "Deliveries found",
                data: orderHistory,
            });
            return;
        }
        catch (error) {
            console.error("Get Deliveries Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function getDeliveryId(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: "Delivery ID is required",
                    data: null,
                });
                return;
            }
            const delivery = yield (0, deliveries_services_1.getDeliveryByIdService)(id);
            if (!delivery) {
                res.status(404).json({
                    success: false,
                    message: "Delivery not found",
                    data: null,
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: "Delivery found",
                data: delivery,
            });
        }
        catch (error) {
            console.error("Get Delivery Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
// export async function updateTimeslot(req: Request, res: Response) {
//   try {
//     const { id } = req.params;
//     const { timeslot } = req.body;
//     if (!id || !timeslot) {
//       res.status(400).json({
//         success: false,
//         message: "Delivery ID and timeslot are required",
//         data: null,
//       });
//       return;
//     }
//     // Assuming you have a service to update the timeslot
//     const updatedDelivery = await updateDeliveryTimeSlotService(id, timeslot.start_time, timeslot.end_time);
//     if (!updatedDelivery) {
//       res.status(404).json({
//         success: false,
//         message: "Delivery not found or could not update timeslot",
//         data: null,
//       });
//       return;
//     }
//     res.status(200).json({
//       success: true,
//       message: "Timeslot updated successfully",
//       data: updatedDelivery,
//     });
//   } catch (error) {
//     console.error("Update Timeslot Error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Internal Server Error",
//       error: (error as Error).message,
//     });
//   }
// }
function updateTimeslot(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { id } = req.params;
            const { timeSlot } = req.body;
            console.log("timeslot", timeSlot);
            console.log("id", id);
            if (!id || !timeSlot) {
                res.status(400).json({
                    success: false,
                    message: "Delivery ID and timeslot are required",
                    data: null,
                });
                return;
            }
            // Validate timeslot structure
            if (!timeSlot.start_time || !timeSlot.end_time) {
                res.status(400).json({
                    success: false,
                    message: "Both start_time and end_time are required",
                    data: null,
                });
                return;
            }
            const updatedDelivery = yield (0, deliveries_services_1.updateDeliveryTimeSlotService)(id, new Date(timeSlot.start_time), new Date(timeSlot.end_time));
            if (!updatedDelivery) {
                res.status(404).json({
                    success: false,
                    message: "Delivery not found or could not update timeslot",
                    data: null,
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: "Timeslot updated successfully",
                data: updatedDelivery,
            });
        }
        catch (error) {
            console.error("Update Timeslot Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function createDelivery(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { customer_id, dropoff_location, weight, size, priority, delivery_date, delivery_instructions } = req.body;
            if (!customer_id || !dropoff_location || weight === undefined || !size || priority === undefined || !delivery_date) {
                res.status(400).json({
                    success: false,
                    message: "Missing required fields",
                    data: null,
                });
                return;
            }
            const newDelivery = yield (0, deliveries_services_1.createDeliveryService)(customer_id, dropoff_location, Number(weight), size, Number(priority), delivery_date, delivery_instructions);
            res.status(201).json({
                success: true,
                message: "Delivery created successfully",
                data: newDelivery,
            });
        }
        catch (error) {
            console.error("Create Delivery Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
