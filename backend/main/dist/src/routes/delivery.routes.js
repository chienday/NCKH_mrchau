"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const deliveries_controller_1 = require("../controllers/deliveries.controller");
const deliveryRouter = (0, express_1.Router)();
//working fine and we need to pass the data as query param in the format of yyyy-mm-dd
deliveryRouter.post("/", deliveries_controller_1.createDelivery);
deliveryRouter.get("/", deliveries_controller_1.getDeliveries); //send date in query params and this one is to get the complete deliveries and this can be used for getting for assigning and also the customer time slots also
//working fine
deliveryRouter.get("/orderhistory", deliveries_controller_1.getOrderHistory); //this is to get the complete order history
deliveryRouter.get("/:id", deliveries_controller_1.getDeliveryId);
deliveryRouter.post("/:id/time-slot", deliveries_controller_1.updateTimeslot);
exports.default = deliveryRouter;
