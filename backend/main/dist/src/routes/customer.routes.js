"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const customer_controller_1 = require("../controllers/customer.controller");
const customerRouter = (0, express_1.Router)();
//working fine
customerRouter.get("/test", (req, res) => { res.json({ message: "Customer router is active" }); });
customerRouter.post("/", customer_controller_1.createCustomer); // Create a new customer
customerRouter.get("/all", customer_controller_1.getAllCustomers); // Get all customers
customerRouter.get("/:customer_id", customer_controller_1.getCustomerDetails); // Get customer details by ID
customerRouter.get("/sendemails", customer_controller_1.sendEmailsToCustomers); //this requires date in query params, and also since we get date and we send to al just a normal function we are doing here
exports.default = customerRouter;
