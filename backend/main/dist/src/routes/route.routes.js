"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const routes_controller_1 = require("../controllers/routes.controller");
const routeRouter = (0, express_1.Router)();
routeRouter.post("/assignbulk", routes_controller_1.bulkAssignRoutes); //this is mainly for the Assign deliveires section in admin where we assign drivers and assign routes store them in assignments routes and all
routeRouter.post("/assign-manual", routes_controller_1.manualAssignDelivery); // Manual assignment of a single delivery to a driver
routeRouter.get("/route/:driver_id/:date", routes_controller_1.getRouteByDriverIdAndDate); // Get route by driver ID and date and this is for the mobile app to get the route for a specific driver on a specific date
routeRouter.get("/route/admin/:driver_id/:date", routes_controller_1.getRouteByDriverIdAndDateAdminPanel); // Get route by driver ID and date for admin panel to view the route of a specific driver on a specific date
routeRouter.post("/optimizeroute/:driver_id/:date", routes_controller_1.optimizeRoute); // Optimize route by driver ID and date so only one ka this is and send the optimized route to the driver
exports.default = routeRouter;
