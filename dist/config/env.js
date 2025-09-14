"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.configWithHelpers = exports.isTest = exports.isDevelopment = exports.isProduction = exports.config = void 0;
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    PORT: zod_1.z.string().default('3000').transform(Number),
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    DATABASE_URL: zod_1.z.string().min(1, 'DATABASE_URL is required'),
    PRISMA_ACCELERATE: zod_1.z
        .string()
        .optional()
        .transform(val => val === 'true'),
    ADMIN_API_KEY: zod_1.z.string().optional(),
    SYNC_CRON_EXPRESSION: zod_1.z.string().default('*/30 * * * *'),
    LOG_LEVEL: zod_1.z.enum(['error', 'warn', 'info', 'debug']).default('info'),
    CORS_ORIGIN: zod_1.z.string().default('*'),
    RATE_LIMIT_WINDOW_MS: zod_1.z.string().default('900000').transform(Number),
    RATE_LIMIT_MAX_REQUESTS: zod_1.z.string().default('100').transform(Number),
});
exports.config = envSchema.parse(process.env);
exports.isProduction = exports.config.NODE_ENV === 'production';
exports.isDevelopment = exports.config.NODE_ENV === 'development';
exports.isTest = exports.config.NODE_ENV === 'test';
exports.configWithHelpers = {
    ...exports.config,
    isProduction: exports.isProduction,
    isDevelopment: exports.isDevelopment,
    isTest: exports.isTest,
};
//# sourceMappingURL=env.js.map