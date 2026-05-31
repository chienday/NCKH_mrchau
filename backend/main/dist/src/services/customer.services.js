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
exports.getCustomerDetailsService = getCustomerDetailsService;
exports.sendEmailsToCustomersService = sendEmailsToCustomersService;
exports.getAllCustomersService = getAllCustomersService;
exports.createCustomerService = createCustomerService;
const db_1 = require("../db/db");
function getCustomerDetailsService(customer_id) {
    return __awaiter(this, void 0, void 0, function* () {
        const customer = yield db_1.prisma.customer.findUnique({
            where: {
                customer_id: customer_id
            }
        });
        if (!customer) {
            return null;
        }
        return customer;
    });
}
function sendEmailsToCustomersService(date) {
    return __awaiter(this, void 0, void 0, function* () {
        //here what we need is to get customers and ig make a service which sends emails to customers like kafka type thing
        const deliveries = yield db_1.prisma.delivery.findMany({
            where: {
                delivery_date: date
            },
            include: {
                customer: true
            }
        });
        const customers = deliveries.map(delivery => delivery.customer);
        customers.forEach(customer => {
            //TODO->send email to customer
            console.log(`Sending email to ${customer.email}`);
        });
    });
}
function getAllCustomersService() {
    return __awaiter(this, void 0, void 0, function* () {
        const customers = yield db_1.prisma.customer.findMany({
            select: {
                customer_id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone_number: true,
                address: true,
                latitude: true,
                longitude: true,
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
        return customers;
    });
}
function createCustomerService(first_name, last_name, email, phone_number, address, latitude, longitude) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const newCustomer = yield db_1.prisma.customer.create({
                data: {
                    first_name,
                    last_name,
                    email,
                    phone_number,
                    address,
                    latitude,
                    longitude
                }
            });
            return newCustomer;
        }
        catch (error) {
            console.error("Error creating customer:", error);
            throw new Error(`Failed to create customer: ${error.message}`);
        }
    });
}
