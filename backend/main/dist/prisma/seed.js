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
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Hash password
            const hashedPassword = yield bcryptjs_1.default.hash("Admin@123", 10);
            // Create admin user
            const admin = yield prisma.admin.create({
                data: {
                    admin_id: "admin-001",
                    first_name: "Admin",
                    last_name: "User",
                    email: "admin@example.com",
                    hashed_password: hashedPassword,
                    phone_number: "+84912345678",
                    role: "super_admin",
                    region: "Udupi",
                },
            });
            console.log("Admin user created:", admin);
        }
        catch (error) {
            console.error("Error seeding database:", error);
        }
        finally {
            yield prisma.$disconnect();
        }
    });
}
main();
