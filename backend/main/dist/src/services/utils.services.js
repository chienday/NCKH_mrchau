"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hash_password = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const hash_password = (password) => {
    const hashed_password = bcrypt_1.default.hashSync(password, 10);
    return hashed_password;
};
exports.hash_password = hash_password;
