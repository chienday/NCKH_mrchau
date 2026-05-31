"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_controller_1 = require("../controllers/dashboard.controller");
const dashboardRouter = (0, express_1.Router)();
// Dashboard stats
dashboardRouter.get("/stats", dashboard_controller_1.getDashboardStats);
// Performance metrics
dashboardRouter.get("/performance", dashboard_controller_1.getDailyPerformance);
// Status distribution
dashboardRouter.get("/status-distribution", dashboard_controller_1.getDeliveryStatusDistribution);
// Top drivers
dashboardRouter.get("/drivers/top", dashboard_controller_1.getTopDrivers);
// Recent activity
dashboardRouter.get("/activity", dashboard_controller_1.getRecentActivity);
// Peak hours analysis
dashboardRouter.get("/peak-hours", dashboard_controller_1.getPeakHours);
// Fleet status
dashboardRouter.get("/fleet-status", dashboard_controller_1.getFleetStatus);
// Driver locations (for real-time tracking)
dashboardRouter.get("/driver-locations", dashboard_controller_1.getDriverLocations);
exports.default = dashboardRouter;
