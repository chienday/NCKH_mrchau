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
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('--- Initializing Missing Driver Locations ---');
        // Find all drivers who are missing a record in the DriverLocation table
        const driversWithNoLocation = yield prisma.driver.findMany({
            where: {
                driver_location: {
                    none: {}
                }
            },
            select: {
                driver_id: true,
                first_name: true,
                last_name: true,
                start_location_latitude: true,
                start_location_longitude: true,
            }
        });
        console.log(`Found ${driversWithNoLocation.length} drivers with missing GPS location records.`);
        for (const driver of driversWithNoLocation) {
            if (driver.start_location_latitude && driver.start_location_longitude) {
                console.log(`Initializing location for ${driver.first_name} ${driver.last_name || ''} (${driver.driver_id})...`);
                yield prisma.driverLocation.create({
                    data: {
                        driver_id: driver.driver_id,
                        latitude: driver.start_location_latitude,
                        longitude: driver.start_location_longitude,
                        timestamp: new Date(),
                    }
                });
                console.log(`✅ Success.`);
            }
            else {
                console.log(`⚠️ Skipping ${driver.first_name} - Missing starting coordinates.`);
            }
        }
        console.log('--- Done ---');
    });
}
main()
    .catch((e) => {
    console.error('Error during initialization:', e);
    process.exit(1);
})
    .finally(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}));
