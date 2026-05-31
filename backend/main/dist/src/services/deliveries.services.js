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
exports.getDeliveriesByDateService = getDeliveriesByDateService;
exports.getCompleteOrderHistoryService = getCompleteOrderHistoryService;
exports.getDeliveryByIdService = getDeliveryByIdService;
exports.updateDeliveryTimeSlotService = updateDeliveryTimeSlotService;
exports.createDeliveryService = createDeliveryService;
const db_1 = require("../db/db");
//TODO->shd make the delivery date as only date and not datetime and also the time slot is changing and not of indian or as stored in db so shd make that proper
function getDeliveriesByDateService(date) {
    return __awaiter(this, void 0, void 0, function* () {
        const parsedDate = new Date(`${date}T00:00:00Z`);
        if (isNaN(parsedDate.getTime())) {
            throw new Error("Invalid date format");
        }
        const startOfDay = new Date(parsedDate);
        startOfDay.setUTCHours(0, 0, 0, 0);
        const endOfDay = new Date(parsedDate);
        endOfDay.setUTCHours(23, 59, 59, 999);
        const rawDeliveries = yield db_1.prisma.delivery.findMany({
            where: {
                delivery_date: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
            include: {
                customer: {
                    select: {
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone_number: true,
                        address: true,
                        customer_id: true,
                        latitude: true,
                        longitude: true,
                    },
                },
                Assignment: {
                    include: {
                        driver: {
                            select: {
                                driver_id: true,
                                first_name: true,
                                last_name: true,
                                phone_number: true,
                                email: true,
                                vehicles: {
                                    select: {
                                        type: true,
                                        company: true,
                                        model: true,
                                        year: true,
                                        color: true,
                                        license_plate: true,
                                    },
                                },
                            },
                        },
                    },
                },
                time_slot: {
                    select: {
                        start_time: true,
                        end_time: true,
                    },
                },
            },
        });
        if (!rawDeliveries || rawDeliveries.length === 0) {
            return [];
        }
        // Get unique driver IDs
        const driverIds = [
            ...new Set(rawDeliveries
                .map((d) => { var _a, _b; return (_b = (_a = d.Assignment[0]) === null || _a === void 0 ? void 0 : _a.driver) === null || _b === void 0 ? void 0 : _b.driver_id; })
                .filter(Boolean)),
        ];
        // Fetch driver ratings individually
        const driverRatings = yield db_1.prisma.feedback.groupBy({
            by: ["driver_id"],
            _avg: { rating: true },
            where: {
                driver_id: { in: driverIds },
            },
        });
        // Fetch completed deliveries individually
        const completedDeliveries = yield db_1.prisma.orderHistory.groupBy({
            by: ["driver_id"],
            _count: { delivery_id: true },
            where: {
                driver_id: { in: driverIds },
            },
        });
        // Create lookup maps
        const ratingMap = Object.fromEntries(driverRatings.map((r) => [r.driver_id, r._avg.rating]));
        const completedMap = Object.fromEntries(completedDeliveries.map((r) => [r.driver_id, r._count.delivery_id]));
        // Final deliveries format
        const deliveries = rawDeliveries.map((d) => {
            var _a;
            const driver = (_a = d.Assignment[0]) === null || _a === void 0 ? void 0 : _a.driver;
            const driver_id = driver === null || driver === void 0 ? void 0 : driver.driver_id;
            return {
                delivery_id: d.delivery_id,
                dropoff_location: d.dropoff_location,
                priority: d.priority,
                customer: d.customer,
                weight: d.weight,
                Assignment: d.Assignment.map((assign) => {
                    var _a, _b;
                    return (Object.assign(Object.assign({}, assign), { driver: Object.assign(Object.assign({}, assign.driver), { rating: (_a = ratingMap[assign.driver.driver_id]) !== null && _a !== void 0 ? _a : null, completed_deliveries: (_b = completedMap[assign.driver.driver_id]) !== null && _b !== void 0 ? _b : 0 }) }));
                }),
                preffered_time: d.time_slot
                    ? `${new Date(d.time_slot.start_time).toTimeString().split(" ")[0]} - ${new Date(d.time_slot.end_time).toTimeString().split(" ")[0]}`
                    : null,
            };
        });
        return deliveries;
    });
}
function getCompleteOrderHistoryService() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Get completed order history
            const orderHistory = yield db_1.prisma.orderHistory.findMany({
                where: {
                    status: {
                        in: ["on_time", "late", "early", "not_delivered"],
                    }
                },
                include: {
                    delivery: {
                        select: {
                            dropoff_location: true,
                            priority: true,
                            delivery_id: true,
                            weight: true,
                            size: true,
                            delivery_instructions: true,
                            delivery_date: true,
                            time_slot: {
                                select: {
                                    start_time: true,
                                    end_time: true,
                                },
                            },
                        },
                    },
                    customer: {
                        select: {
                            first_name: true,
                            last_name: true,
                            email: true,
                            phone_number: true,
                            address: true,
                            customer_id: true,
                        },
                    },
                    driver: {
                        select: {
                            first_name: true,
                            last_name: true,
                            phone_number: true,
                            email: true,
                            driver_id: true,
                            vehicles: {
                                select: {
                                    type: true,
                                    company: true,
                                    model: true,
                                    year: true,
                                    color: true,
                                    license_plate: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    date: "desc",
                },
            });
            // Get ongoing deliveries (from DeliveryQueue with in_progress status)
            const ongoingDeliveries = yield db_1.prisma.deliveryQueue.findMany({
                where: {
                    status: "in_progress",
                },
                include: {
                    delivery: {
                        include: {
                            customer: {
                                select: {
                                    first_name: true,
                                    last_name: true,
                                    email: true,
                                    phone_number: true,
                                    address: true,
                                    customer_id: true,
                                },
                            },
                            time_slot: {
                                select: {
                                    start_time: true,
                                    end_time: true,
                                },
                            },
                        },
                    },
                    driver: {
                        select: {
                            first_name: true,
                            last_name: true,
                            phone_number: true,
                            email: true,
                            driver_id: true,
                            vehicles: {
                                select: {
                                    type: true,
                                    company: true,
                                    model: true,
                                    year: true,
                                    color: true,
                                    license_plate: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    date: "desc",
                },
            });
            // Get pending deliveries (from DeliveryQueue with pending status)
            const pendingDeliveries = yield db_1.prisma.deliveryQueue.findMany({
                where: {
                    status: "pending",
                },
                include: {
                    delivery: {
                        include: {
                            customer: {
                                select: {
                                    first_name: true,
                                    last_name: true,
                                    email: true,
                                    phone_number: true,
                                    address: true,
                                    customer_id: true,
                                },
                            },
                            time_slot: {
                                select: {
                                    start_time: true,
                                    end_time: true,
                                },
                            },
                        },
                    },
                    driver: {
                        select: {
                            first_name: true,
                            last_name: true,
                            phone_number: true,
                            email: true,
                            driver_id: true,
                            vehicles: {
                                select: {
                                    type: true,
                                    company: true,
                                    model: true,
                                    year: true,
                                    color: true,
                                    license_plate: true,
                                },
                            },
                        },
                    },
                },
                orderBy: [
                    { position: "asc" }, // Order by queue position
                    { date: "desc" },
                ],
            });
            // Get unassigned deliveries (from Delivery table but NOT in DeliveryQueue or OrderHistory)
            const unassignedDeliveries = yield db_1.prisma.delivery.findMany({
                where: {
                    DeliveryQueue: { none: {} },
                    OrderHistory: { none: {} },
                },
                include: {
                    customer: {
                        select: {
                            first_name: true,
                            last_name: true,
                            email: true,
                            phone_number: true,
                            address: true,
                            customer_id: true,
                        },
                    },
                    time_slot: {
                        select: {
                            start_time: true,
                            end_time: true,
                        },
                    },
                },
                orderBy: {
                    delivery_date: "desc",
                },
            });
            // Transform completed order history data
            const completedOrdersData = orderHistory.map((order) => ({
                order_id: order.order_id,
                delivery_id: order.delivery.delivery_id,
                status: "completed",
                delivery_status: order.status, // on_time, late, early, not_delivered
                delivery: {
                    dropoff_location: order.delivery.dropoff_location,
                    priority: order.delivery.priority,
                    weight: order.delivery.weight,
                    size: order.delivery.size,
                    delivery_instructions: order.delivery.delivery_instructions,
                    delivery_date: order.delivery.delivery_date,
                },
                customer: order.customer,
                driver: order.driver,
                preferred_time: order.delivery.time_slot
                    ? `${order.delivery.time_slot.start_time} - ${order.delivery.time_slot.end_time}`
                    : null,
                completed_time: order.completed_at,
                delivery_date: order.date,
                delivery_duration: order.delivery_duration,
                delivery_distance: order.delivery_distance,
            }));
            // Transform ongoing deliveries data
            const ongoingOrdersData = ongoingDeliveries.map((queue) => ({
                queue_id: queue.queue_id,
                delivery_id: queue.delivery.delivery_id,
                status: "ongoing",
                delivery_status: queue.status, // in_progress
                delivery: {
                    dropoff_location: queue.delivery.dropoff_location,
                    priority: queue.delivery.priority,
                    weight: queue.delivery.weight,
                    size: queue.delivery.size,
                    delivery_instructions: queue.delivery.delivery_instructions,
                    delivery_date: queue.delivery.delivery_date,
                },
                customer: queue.delivery.customer,
                driver: queue.driver,
                preferred_time: queue.delivery.time_slot
                    ? `${queue.delivery.time_slot.start_time} - ${queue.delivery.time_slot.end_time}`
                    : null,
                queue_date: queue.date,
                position: queue.position,
                completed_time: null,
                delivery_duration: null,
                delivery_distance: null,
                delivery_date: queue.delivery.delivery_date, // Include delivery date for ongoing orders
            }));
            // Transform pending deliveries data
            const pendingOrdersData = pendingDeliveries.map((queue) => ({
                queue_id: queue.queue_id,
                delivery_id: queue.delivery.delivery_id,
                status: "pending",
                delivery_status: queue.status, // pending
                delivery: {
                    dropoff_location: queue.delivery.dropoff_location,
                    priority: queue.delivery.priority,
                    weight: queue.delivery.weight,
                    size: queue.delivery.size,
                    delivery_instructions: queue.delivery.delivery_instructions,
                    delivery_date: queue.delivery.delivery_date,
                },
                customer: queue.delivery.customer,
                driver: queue.driver,
                preferred_time: queue.delivery.time_slot
                    ? `${queue.delivery.time_slot.start_time} - ${queue.delivery.time_slot.end_time}`
                    : null,
                queue_date: queue.date,
                position: queue.position,
                completed_time: null,
                delivery_duration: null,
                delivery_distance: null,
                delivery_date: queue.delivery.delivery_date, // Include delivery date for pending orders
            }));
            // Transform unassigned deliveries data
            const unassignedOrdersData = unassignedDeliveries.map((delivery) => ({
                queue_id: null,
                delivery_id: delivery.delivery_id,
                status: "pending",
                delivery_status: "unassigned",
                delivery: {
                    dropoff_location: delivery.dropoff_location,
                    priority: delivery.priority,
                    weight: delivery.weight,
                    size: delivery.size,
                    delivery_instructions: delivery.delivery_instructions,
                    delivery_date: delivery.delivery_date,
                },
                customer: delivery.customer,
                driver: null,
                preferred_time: delivery.time_slot
                    ? `${delivery.time_slot.start_time} - ${delivery.time_slot.end_time}`
                    : null,
                queue_date: delivery.createdAt,
                position: null,
                completed_time: null,
                delivery_duration: null,
                delivery_distance: null,
                delivery_date: delivery.delivery_date,
            }));
            // Combine assigned pending with unassigned
            const allPendingOrders = [...pendingOrdersData, ...unassignedOrdersData];
            // Return combined data
            return {
                completed: completedOrdersData,
                ongoing: ongoingOrdersData,
                pending: allPendingOrders,
                summary: {
                    total_completed: completedOrdersData.length,
                    total_ongoing: ongoingOrdersData.length,
                    total_pending: allPendingOrders.length,
                    total_orders: completedOrdersData.length +
                        ongoingOrdersData.length +
                        allPendingOrders.length,
                },
            };
        }
        catch (error) {
            console.error("Error fetching complete order history:", error);
            return {
                success: false,
                error: "Failed to fetch order history",
                data: null,
            };
        }
    });
}
// Alternative function that returns all orders in a single array with status indicators
// export async function getAllOrdersFlattened() {
//   try {
//     const result = await getCompleteOrderHistoryService();
//     if (!result.success) {
//       return result;
//     }
//     // Combine all orders into a single array
//     const allOrders = [
//       ...result.data.completed,
//       ...result.data.ongoing,
//       ...result.data.pending,
//     ];
//     // Sort by most recent first (using appropriate date field for each status)
//     allOrders.sort((a, b) => {
//       const dateA = a.completed_time || a.queue_date || a.delivery_date;
//       const dateB = b.completed_time || b.queue_date || b.delivery_date;
//       return new Date(dateB) - new Date(dateA);
//     });
//     return {
//       success: true,
//       data: {
//         orders: allOrders,
//         summary: result.data.summary,
//       },
//     };
//   } catch (error) {
//     console.error("Error fetching flattened orders:", error);
//     return {
//       success: false,
//       error: "Failed to fetch orders",
//       data: null,
//     };
//   }
// }
function getDeliveryByIdService(deliveryId) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const delivery = yield db_1.prisma.delivery.findUnique({
                where: { delivery_id: deliveryId },
                include: {
                    customer: {
                        select: {
                            first_name: true,
                            last_name: true,
                            email: true,
                            phone_number: true,
                            address: true,
                            customer_id: true,
                        },
                    },
                    time_slot: {
                        select: {
                            start_time: true,
                            end_time: true,
                        },
                    },
                },
            });
            if (!delivery) {
                return null;
            }
            return delivery;
        }
        catch (error) {
            console.error("Error fetching delivery by ID:", error);
            throw new Error("Failed to fetch delivery");
        }
    });
}
// export async function updateDeliveryTimeSlotService(
//   deliveryId: string,
//   startTime: Date,
//   endTime: Date
// ) {
//   try {
//     const updatedDelivery = await prisma.delivery.update({
//       where: { delivery_id: deliveryId },
//       data: {
//         time_slot: {
//           update: {
//             start_time: startTime,
//             end_time: endTime,
//           },
//         },
//       },
//       include: {
//         time_slot: true,
//       },
//     });
//     return updatedDelivery;
//   } catch (error) {
//     console.error("Error updating delivery time slot:", error);
//     throw new Error("Failed to update delivery time slot");
//   }
// }
function updateDeliveryTimeSlotService(deliveryId, startTime, endTime) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // First check if the delivery exists
            const existingDelivery = yield db_1.prisma.delivery.findUnique({
                where: { delivery_id: deliveryId },
                include: { time_slot: true },
            });
            if (!existingDelivery) {
                throw new Error("Delivery not found");
            }
            let updatedDelivery;
            if (existingDelivery.time_slot) {
                // Update existing time slot
                updatedDelivery = yield db_1.prisma.delivery.update({
                    where: { delivery_id: deliveryId },
                    data: {
                        time_slot: {
                            update: {
                                start_time: startTime,
                                end_time: endTime,
                            },
                        },
                    },
                    include: {
                        time_slot: true,
                        customer: true,
                    },
                });
            }
            else {
                // Create new time slot
                updatedDelivery = yield db_1.prisma.delivery.update({
                    where: { delivery_id: deliveryId },
                    data: {
                        time_slot: {
                            create: {
                                start_time: startTime,
                                end_time: endTime,
                            },
                        },
                    },
                    include: {
                        time_slot: true,
                        customer: true,
                    },
                });
            }
            return updatedDelivery;
        }
        catch (error) {
            console.error("Error updating delivery time slot:", error);
            throw new Error(`Failed to update delivery time slot: ${error.message}`);
        }
    });
}
function createDeliveryService(customer_id, dropoff_location, weight, size, priority, delivery_date, delivery_instructions) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        try {
            // Basic geocoding placeholder (Using fixed coordinates if no real geocoding)
            // Normally you'd call Google Maps Geocoding API here. We'll use 0,0 or look up the customer's coordinates.
            const customer = yield db_1.prisma.customer.findUnique({
                where: { customer_id: customer_id },
                select: { latitude: true, longitude: true }
            });
            const lat = (_a = customer === null || customer === void 0 ? void 0 : customer.latitude) !== null && _a !== void 0 ? _a : 20.0;
            const lng = (_b = customer === null || customer === void 0 ? void 0 : customer.longitude) !== null && _b !== void 0 ? _b : 105.0;
            const newDelivery = yield db_1.prisma.delivery.create({
                data: {
                    customer_id: customer_id,
                    dropoff_location: dropoff_location,
                    weight: weight,
                    size: size,
                    priority: priority,
                    delivery_date: new Date(delivery_date),
                    delivery_instructions: delivery_instructions,
                    latitude: lat,
                    longitude: lng,
                },
            });
            // Also create a "pending" entry in OrderHistory so it shows up in "Pending Orders" tab if that's how it's queried
            // Actually, Pending orders come from DeliveryQueue in the frontend query, but without a driver it might not show up.
            // Let's just return the new delivery.
            return newDelivery;
        }
        catch (error) {
            console.error("Error creating delivery:", error);
            throw new Error(`Failed to create delivery: ${error.message}`);
        }
    });
}
