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
exports.driverLogin = driverLogin;
exports.adminLogin = adminLogin;
const auth_services_1 = require("../services/auth.services");
function driverLogin(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { email, password } = req.body;
            console.log("Driver login request received:", { email, password });
            if (!email || !password) {
                res.status(400).json({
                    success: false,
                    message: "Email and password are required",
                    data: null,
                });
                return;
            }
            const driverFromEmail = yield (0, auth_services_1.getDriverFromEmail)(email);
            if (!driverFromEmail) {
                res.status(404).json({
                    success: false,
                    message: "Invalid credentials",
                    data: null,
                });
                return;
            }
            const isPasswordValid = yield (0, auth_services_1.comparePassword)(password, driverFromEmail.hashed_password);
            if (!isPasswordValid) {
                res.status(401).json({
                    success: false,
                    message: "Invalid credentials",
                    data: null,
                });
                return;
            }
            const jwtToken = yield (0, auth_services_1.generateJwtToken)(driverFromEmail);
            const driverWithoutPassword = {
                driver_id: driverFromEmail.driver_id,
                first_name: driverFromEmail.first_name,
                last_name: driverFromEmail.last_name,
                email: driverFromEmail.email,
                phone_number: driverFromEmail.phone_number,
                address: driverFromEmail.address,
                start_location_latitude: driverFromEmail.start_location_latitude,
                start_location_longitude: driverFromEmail.start_location_longitude,
                start_location: driverFromEmail.start_location,
                refresh_token: driverFromEmail.refresh_token,
                status: driverFromEmail.status,
                createdAt: driverFromEmail.createdAt,
                updatedAt: driverFromEmail.updatedAt,
            };
            //!imp-> as react native we cant have cookies so better send jwt in response body
            // res.cookie("tooken", jwtToken, {
            //   httpOnly: true,
            //   secure: process.env.NODE_ENV === "production",
            //   sameSite: "lax",
            //   maxAge: 7 * 24 * 60 * 60 * 1000,//have for 7days for now
            // });
            // res.cookie("driverId", driverFromEmail.driver_id, {
            //   httpOnly: true,
            //   secure: process.env.NODE_ENV === "production",
            //   sameSite: "lax",
            //   maxAge: 7 * 24 * 60 * 60 * 1000,
            // });
            res.status(200).json({
                success: true,
                message: "Driver login successful",
                data: {
                    driver: driverWithoutPassword,
                    token: jwtToken,
                },
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
function adminLogin(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { email, password } = req.body;
            console.log("Admin login request received:", { email, password });
            if (!email || !password) {
                res.status(400).json({
                    success: false,
                    message: "Email and password are required",
                    data: null,
                });
                return;
            }
            const adminFromEmail = yield (0, auth_services_1.getAdminFromEmail)(email);
            if (!adminFromEmail) {
                res.status(404).json({
                    success: false,
                    message: "Invalid credentials",
                    data: null,
                });
                return;
            }
            const isPasswordValid = yield (0, auth_services_1.comparePassword)(password, adminFromEmail.hashed_password);
            if (!isPasswordValid) {
                res.status(401).json({
                    success: false,
                    message: "Invalid credentials",
                    data: null,
                });
                return;
            }
            const jwtToken = yield (0, auth_services_1.generateJwtTokenForAdmin)(adminFromEmail);
            const adminWithoutPassword = {
                admin_id: adminFromEmail.admin_id,
                first_name: adminFromEmail.first_name,
                last_name: adminFromEmail.last_name,
                email: adminFromEmail.email,
                phone_number: adminFromEmail.phone_number,
                role: adminFromEmail.role,
                region: adminFromEmail.region,
                createdAt: adminFromEmail.createdAt,
                updatedAt: adminFromEmail.updatedAt,
            };
            res.status(200).json({
                success: true,
                message: "Admin login successful",
                data: {
                    admin: adminWithoutPassword,
                    token: jwtToken,
                },
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message,
            });
        }
    });
}
