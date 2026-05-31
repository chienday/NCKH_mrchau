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
exports.getCustomerDetails = getCustomerDetails;
exports.sendEmailsToCustomers = sendEmailsToCustomers;
exports.getAllCustomers = getAllCustomers;
exports.createCustomer = createCustomer;
const customer_services_1 = require("../services/customer.services");
function getCustomerDetails(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const customer_id = req.params.customer_id;
            if (!customer_id) {
                res.status(400).json({
                    success: false,
                    message: "Customer ID is required",
                    data: null,
                });
                return;
            }
            const customer = yield (0, customer_services_1.getCustomerDetailsService)(customer_id);
            if (!customer) {
                res.status(404).json({
                    success: false,
                    message: "Customer not found",
                    data: null,
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: "Customer details retrieved successfully",
                data: customer,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Internal server error",
                data: null,
            });
        }
    });
}
function sendEmailsToCustomers(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const date = req.query.date; //need the date
            if (!date) {
                res.status(400).json({
                    success: false,
                    message: "Date is required",
                    data: null,
                });
                return;
            }
            const result = yield (0, customer_services_1.sendEmailsToCustomersService)(date);
            res.status(200).json({
                success: true,
                message: "Emails sent to customers successfully",
                data: result,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Internal server error",
                data: null,
            });
        }
    });
}
function getAllCustomers(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const customers = yield (0, customer_services_1.getAllCustomersService)();
            res.status(200).json({
                success: true,
                message: "Customers retrieved successfully",
                data: customers,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Internal server error",
                data: null,
            });
        }
    });
}
function createCustomer(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { first_name, last_name, email, phone_number, address, latitude, longitude } = req.body;
            if (!first_name || !email || !phone_number || latitude === undefined || longitude === undefined) {
                res.status(400).json({
                    success: false,
                    message: "Missing required fields",
                    data: null,
                });
                return;
            }
            const newCustomer = yield (0, customer_services_1.createCustomerService)(first_name, last_name || "", email, phone_number, address || "", Number(latitude), Number(longitude));
            res.status(201).json({
                success: true,
                message: "Customer created successfully",
                data: newCustomer,
            });
        }
        catch (error) {
            console.error("Create Customer Error:", error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
