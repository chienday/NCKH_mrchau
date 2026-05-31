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
const drivers_services_1 = require("./src/services/drivers.services");
function run() {
    return __awaiter(this, void 0, void 0, function* () {
        const driver_id = "4f9e2be2-e9bc-49d8-b5a0-cbaa8efd49bb";
        const latitude = 20.69986963874733;
        const longitude = 105.0763685338187;
        try {
            const res = yield (0, drivers_services_1.updateDriverLocationService)(driver_id, {
                driver_id,
                latitude,
                longitude,
            });
            console.log("Success:", res);
        }
        catch (e) {
            console.error("Error:", e);
        }
    });
}
run();
