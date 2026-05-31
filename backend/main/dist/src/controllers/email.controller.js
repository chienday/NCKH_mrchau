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
exports.sendEmail = sendEmail;
const email_services_1 = require("../services/email.services");
function sendEmail(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { deliveries } = req.body;
            if (!deliveries) {
                res.status(400).json({
                    success: false,
                    message: "Deliveries are required",
                    data: null,
                });
                return;
            }
            // Send emails to deliveries
            for (const delivery of deliveries) {
                // Logic to send email
                const emailTemplate = (0, email_services_1.createDeliveryEmailTemplate)(delivery.customer.first_name + " " + delivery.customer.last_name, delivery.delivery_id, {
                    dropoff_location: delivery.dropoff_location,
                    priority: delivery.priority,
                    weight: delivery.weight,
                    size: delivery.size,
                });
                yield email_services_1.transporter.sendMail({
                    from: process.env.EMAIL_USER, // your Gmail address
                    to: delivery.customer.email, // recipient's email
                    subject: "Delivery Scheduled - Margadarshi",
                    html: emailTemplate,
                });
            }
            res.status(200).json({
                success: true,
                message: "Emails sent successfully",
                data: null,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Internal server error",
                data: null,
            });
            return;
        }
    });
}
