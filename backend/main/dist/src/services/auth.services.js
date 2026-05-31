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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDriverFromEmail = getDriverFromEmail;
exports.getAdminFromEmail = getAdminFromEmail;
exports.comparePassword = comparePassword;
exports.generateJwtToken = generateJwtToken;
exports.generateJwtTokenForAdmin = generateJwtTokenForAdmin;
const db_1 = require("../db/db");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function getDriverFromEmail(email) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const driver = yield db_1.prisma.driver.findUnique({
                where: { email },
            });
            return driver;
        }
        catch (error) {
            console.error("Error fetching driver by email:", error);
            throw new Error("Database error");
        }
    });
}
function getAdminFromEmail(email) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const admin = yield db_1.prisma.admin.findUnique({
                where: { email },
            });
            return admin;
        }
        catch (error) {
            console.error("Error fetching admin by email:", error);
            throw new Error("Database error");
        }
    });
}
function comparePassword(password, hashedPassword) {
    return __awaiter(this, void 0, void 0, function* () {
        // Implement your password comparison logic here, e.g., using bcrypt
        return yield bcryptjs_1.default.compare(password, hashedPassword);
    });
}
function generateJwtToken(driver) {
    return __awaiter(this, void 0, void 0, function* () {
        const token = jsonwebtoken_1.default.sign({ id: driver.driver_id, email: driver.email }, process.env.JWT_SECRET || "your_jwt_secret", { expiresIn: "7d" });
        return token;
    });
}
function generateJwtTokenForAdmin(admin) {
    return __awaiter(this, void 0, void 0, function* () {
        const token = jsonwebtoken_1.default.sign({ id: admin.admin_id, email: admin.email }, process.env.JWT_SECRET || "your_jwt_secret", { expiresIn: "7d" });
        return token;
    });
}
