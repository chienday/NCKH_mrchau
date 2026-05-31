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
exports.getDashboardStats = getDashboardStats;
exports.getDailyPerformance = getDailyPerformance;
exports.getDeliveryStatusDistribution = getDeliveryStatusDistribution;
exports.getTopDrivers = getTopDrivers;
exports.getRecentActivity = getRecentActivity;
exports.getPeakHours = getPeakHours;
exports.getFleetStatus = getFleetStatus;
exports.getDriverLocations = getDriverLocations;
const db_1 = require("../db/db");
// GET /api/dashboard/stats
function getDashboardStats(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            console.log("Fetching dashboard stats...");
            const today = new Date();
            const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            // Active deliveries (in_progress status)
            const activeDeliveries = yield db_1.prisma.deliveryQueue.count({
                where: { status: "in_progress" },
            });
            // Pending deliveries
            const pendingDeliveries = yield db_1.prisma.deliveryQueue.count({
                where: { status: "pending" },
            });
            // On route deliveries (assigned but not completed)
            const onRouteDeliveries = yield db_1.prisma.assignment.count({
                where: {
                    assigned_at: {
                        gte: startOfDay,
                    },
                    delivery: {
                        DeliveryQueue: {
                            some: {
                                status: "in_progress",
                            },
                        },
                    },
                },
            });
            // Canceled deliveries today
            const canceledDeliveries = yield db_1.prisma.deliveryQueue.count({
                where: {
                    status: "cancelled",
                    updatedAt: {
                        gte: startOfDay,
                    },
                },
            });
            // Available drivers (not currently assigned)
            const totalDrivers = yield db_1.prisma.driver.count();
            const busyDrivers = yield db_1.prisma.assignment.findMany({
                where: {
                    assigned_at: {
                        gte: startOfDay,
                    },
                },
                select: {
                    driver_id: true,
                },
                distinct: ["driver_id"],
            });
            const availableDrivers = totalDrivers - busyDrivers.length;
            // Today's completed deliveries
            const todayCompleted = yield db_1.prisma.deliveryQueue.count({
                where: {
                    status: "completed",
                    updatedAt: {
                        gte: startOfDay,
                    },
                },
            });
            const stats = {
                activeDeliveries,
                pendingDeliveries,
                onRouteDeliveries,
                canceledDeliveries,
                availableDrivers,
                todayCompleted,
            };
            res.status(200).json({
                success: true,
                message: "Dashboard stats fetched successfully",
                data: stats,
            });
            return;
        }
        catch (error) {
            console.error("Error fetching dashboard stats:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
// GET /api/dashboard/performance?days=7
function getDailyPerformance(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            console.log("Fetching daily performance data...");
            const days = parseInt(req.query.days) || 7;
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);
            const performanceData = yield db_1.prisma.$queryRaw `
          SELECT 
            DATE("updatedAt") as date,
            COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
            COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as failed,
            COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending
          FROM "DeliveryQueue"
          WHERE "updatedAt" >= ${startDate}
          GROUP BY DATE("updatedAt")
          ORDER BY date DESC
        `;
            const formattedData = performanceData.map((item) => ({
                date: item.date.toISOString().split("T")[0],
                completed: Number(item.completed),
                failed: Number(item.failed),
                pending: Number(item.pending),
            }));
            res.status(200).json({
                success: true,
                message: "Daily performance data fetched successfully",
                data: formattedData,
            });
            return;
        }
        catch (error) {
            console.error("Error fetching daily performance:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
// GET /api/dashboard/status-distribution
function getDeliveryStatusDistribution(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            console.log("Fetching delivery status distribution...");
            const statusCounts = yield db_1.prisma.deliveryQueue.groupBy({
                by: ["status"],
                _count: {
                    status: true,
                },
            });
            const total = statusCounts.reduce((sum, item) => sum + item._count.status, 0);
            const distribution = statusCounts.map((item) => ({
                status: item.status,
                count: item._count.status,
                percentage: Math.round((item._count.status / total) * 100),
            }));
            res.status(200).json({
                success: true,
                message: "Delivery status distribution fetched successfully",
                data: distribution,
            });
            return;
        }
        catch (error) {
            console.error("Error fetching status distribution:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
                error: error.message,
            });
        }
    });
}
// GET /api/dashboard/drivers/top?limit=5
function getTopDrivers(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            console.log("Fetching top drivers...");
            const limit = parseInt(req.query.limit) || 5;
            const currentMonth = new Date();
            currentMonth.setDate(1);
            const topDriversData = yield db_1.prisma.$queryRaw `
          SELECT 
            d.driver_id,
            d.first_name,
            d.last_name,
            COUNT(dq.delivery_id) as deliveries,
            AVG(f.rating) as avg_rating,
            (COUNT(CASE WHEN dq.status = 'completed' THEN 1 END) * 100.0 / 
             NULLIF(COUNT(dq.delivery_id), 0)) as completion_rate
          FROM "Driver" d
          LEFT JOIN "DeliveryQueue" dq ON d.driver_id = dq.driver_id 
          LEFT JOIN "Feedback" f ON d.driver_id = f.driver_id
          WHERE dq."updatedAt" >= ${currentMonth}
          GROUP BY d.driver_id, d.first_name, d.last_name
          HAVING COUNT(dq.delivery_id) > 0
          ORDER BY deliveries DESC, avg_rating DESC
          LIMIT ${limit}
        `;
            // Get current status for each driver
            const driversWithStatus = yield Promise.all(topDriversData.map((driver) => __awaiter(this, void 0, void 0, function* () {
                const activeAssignment = yield db_1.prisma.assignment.findFirst({
                    where: {
                        driver_id: driver.driver_id,
                        assigned_at: {
                            gte: new Date(new Date().setHours(0, 0, 0, 0)),
                        },
                    },
                });
                const driverLocation = yield db_1.prisma.driverLocation.findUnique({
                    where: { driver_id: driver.driver_id },
                });
                let status = "offline";
                if (driverLocation) {
                    const timeDiff = Date.now() - driverLocation.timestamp.getTime();
                    if (timeDiff < 5 * 60 * 1000) {
                        // Last seen within 5 minutes
                        status = activeAssignment ? "busy" : "active";
                    }
                }
                return {
                    driver_id: driver.driver_id,
                    name: `${driver.first_name} ${driver.last_name || ""}`.trim(),
                    deliveries: Number(driver.deliveries),
                    rating: driver.avg_rating
                        ? Math.round(driver.avg_rating * 10) / 10
                        : 0,
                    status,
                    completionRate: Math.round(driver.completion_rate),
                };
            })));
            res.status(200).json({
                success: true,
                message: "Top drivers fetched successfully",
                data: driversWithStatus,
            });
            return;
        }
        catch (error) {
            console.error("Error fetching top drivers:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
                error: error.message,
            });
        }
    });
}
// GET /api/dashboard/activity?limit=10 - FIXED VERSION
function getRecentActivity(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            console.log("Fetching recent activity...");
            const limit = parseInt(req.query.limit) || 10;
            // FIXED: Use select instead of include to avoid circular references
            const recentActivities = yield db_1.prisma.deliveryQueue.findMany({
                take: limit,
                orderBy: { updatedAt: "desc" },
                select: {
                    queue_id: true,
                    delivery_id: true,
                    status: true,
                    updatedAt: true,
                    delivery: {
                        select: {
                            delivery_id: true,
                            customer: {
                                select: {
                                    first_name: true,
                                    last_name: true,
                                },
                            },
                        },
                    },
                    driver: {
                        select: {
                            first_name: true,
                            last_name: true,
                        },
                    },
                },
            });
            const activities = recentActivities.map((activity) => {
                let type = "delivery";
                let message = "";
                switch (activity.status) {
                    case "pending":
                        type = "new";
                        message = `New parcel #${activity.delivery_id.slice(-6)} created`;
                        break;
                    case "in_progress":
                        type = "delivery";
                        message = `Parcel #${activity.delivery_id.slice(-6)} out for delivery`;
                        break;
                    case "completed":
                        type = "completed";
                        message = `Parcel #${activity.delivery_id.slice(-6)} delivered successfully`;
                        break;
                    case "cancelled":
                        type = "cancel";
                        message = `Parcel #${activity.delivery_id.slice(-6)} canceled`;
                        break;
                }
                return {
                    id: activity.queue_id,
                    type,
                    message,
                    driver_name: `${activity.driver.first_name} ${activity.driver.last_name || ""}`.trim(),
                    customer_name: `${activity.delivery.customer.first_name} ${activity.delivery.customer.last_name || ""}`.trim(),
                    delivery_id: activity.delivery_id,
                    timestamp: activity.updatedAt,
                    status: activity.status,
                };
            });
            res.status(200).json({
                success: true,
                message: "Recent activity fetched successfully",
                data: activities,
            });
            return;
        }
        catch (error) {
            console.error("Error fetching recent activity:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
                error: error.message,
            });
        }
    });
}
// GET /api/dashboard/peak-hours
function getPeakHours(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            console.log("Fetching peak hours data...");
            const days = parseInt(req.query.days) || 7;
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);
            const peakHoursData = yield db_1.prisma.$queryRaw `
          SELECT 
            EXTRACT(HOUR FROM d.delivery_date) as hour,
            COUNT(d.delivery_id) as deliveries,
            AVG(oh.delivery_duration) as avg_duration
          FROM "Delivery" d
          LEFT JOIN "OrderHistory" oh ON d.delivery_id = oh.delivery_id
          WHERE d."createdAt" >= ${startDate}
          GROUP BY EXTRACT(HOUR FROM d.delivery_date)
          ORDER BY hour
        `;
            const peakHours = peakHoursData.map((item) => ({
                hour: Number(item.hour),
                deliveries: Number(item.deliveries),
                averageDeliveryTime: item.avg_duration
                    ? Math.round(item.avg_duration)
                    : 0,
            }));
            res.status(200).json({
                success: true,
                message: "Peak hours data fetched successfully",
                data: peakHours,
            });
            return;
        }
        catch (error) {
            console.error("Error fetching peak hours:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
                error: error.message,
            });
        }
    });
}
// GET /api/dashboard/fleet-status
function getFleetStatus(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            console.log("Fetching fleet status...");
            const fleetData = yield db_1.prisma.$queryRaw `
          SELECT 
            v.type,
            COUNT(v.vehicle_id) as total,
            COUNT(CASE WHEN dl.location_id IS NOT NULL 
                       AND dl.timestamp > NOW() - INTERVAL '5 minutes' 
                  THEN 1 END) as active
          FROM "Vehicle" v
          LEFT JOIN "Driver" d ON v.driver_id = d.driver_id
          LEFT JOIN "DriverLocation" dl ON d.driver_id = dl.driver_id
          GROUP BY v.type
          ORDER BY total DESC
        `;
            const fleetStatus = fleetData.map((item) => ({
                type: item.type,
                total: Number(item.total),
                active: Number(item.active),
                utilization: item.total > 0
                    ? Math.round((Number(item.active) / Number(item.total)) * 100)
                    : 0,
            }));
            res.status(200).json({
                success: true,
                message: "Fleet status fetched successfully",
                data: fleetStatus,
            });
            return;
        }
        catch (error) {
            console.error("Error fetching fleet status:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
                error: error.message,
            });
        }
    });
}
// GET /api/dashboard/driver-locations (for real-time map) - FIXED VERSION
function getDriverLocations(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // FIXED: Use select instead of include
            console.log("Fetching driver locations...");
            const activeDrivers = yield db_1.prisma.driverLocation.findMany({
                where: {
                    timestamp: {
                        gte: new Date(Date.now() - 5 * 60 * 1000), // Last 5 minutes
                    },
                },
                select: {
                    driver_id: true,
                    latitude: true,
                    longitude: true,
                    speed: true,
                    heading: true,
                    timestamp: true,
                    driver: {
                        select: {
                            driver_id: true,
                            first_name: true,
                            last_name: true,
                        },
                    },
                },
            });
            const locations = activeDrivers.map((location) => ({
                driver_id: location.driver_id,
                name: `${location.driver.first_name} ${location.driver.last_name || ""}`.trim(),
                latitude: location.latitude,
                longitude: location.longitude,
                speed: location.speed,
                heading: location.heading,
                timestamp: location.timestamp,
            }));
            res.status(200).json({
                success: true,
                message: "Driver locations fetched successfully",
                data: locations,
            });
            return;
        }
        catch (error) {
            console.error("Error fetching driver locations:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
                error: error.message,
            });
        }
    });
}
