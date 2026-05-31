"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const authRouter = (0, express_1.Router)(); //api/auth/
authRouter.post("/login/driver", auth_controller_1.driverLogin);
authRouter.post("/login/admin", auth_controller_1.adminLogin);
//the signup parts not so imp for now we will do that afterwards
// authRouter.post("/signup/driver", driverSignup);
// authRouter.post("/signup/admin", adminSignup);
exports.default = authRouter;
