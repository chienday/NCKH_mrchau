"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.driverLocationSchema = exports.driverSchema = void 0;
const zod_1 = require("zod");
exports.driverSchema = zod_1.z.object({
    // driver_id: z.string().uuid(),
    first_name: zod_1.z.string().min(2).max(100),
    last_name: zod_1.z.string().optional(),
    email: zod_1.z.string().email(),
    phone_number: zod_1.z.string().min(10).max(15),
    start_location: zod_1.z.string().min(2).max(100),
    password: zod_1.z.string().min(8).max(100),
    address: zod_1.z.string().min(2).max(100).optional(),
    refresh_token: zod_1.z.string().optional(),
    createdAt: zod_1.z.date().optional(),
    updatedAt: zod_1.z.date().optional(),
    start_location_latitude: zod_1.z.number().optional(),
    start_location_longitude: zod_1.z.number().optional(),
    vehicles: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.enum(["motorcycle", "sedan", "suv", "van", "truck"]),
        company: zod_1.z.string().min(2).max(100),
        model: zod_1.z.string().min(2).max(100),
        year: zod_1.z.number().min(1900).max(new Date().getFullYear() + 1), // Allow up to next year
        color: zod_1.z.string().min(2).max(100),
        license_plate: zod_1.z.string().min(2).max(100),
    })),
});
exports.driverLocationSchema = zod_1.z.object({
    location_id: zod_1.z.string().uuid().optional(),
    driver_id: zod_1.z.string().uuid(),
    latitude: zod_1.z.number(),
    longitude: zod_1.z.number(),
    createdAt: zod_1.z.date().optional(),
    updatedAt: zod_1.z.date().optional(),
    timestamp: zod_1.z.date().optional(),
    speed: zod_1.z.number().optional(),
    heading: zod_1.z.number().optional(),
    battery_level: zod_1.z.number().optional(),
});
