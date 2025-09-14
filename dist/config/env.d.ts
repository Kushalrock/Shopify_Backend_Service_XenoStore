import { z } from 'zod';
declare const envSchema: z.ZodObject<{
    PORT: z.ZodPipe<z.ZodDefault<z.ZodString>, z.ZodTransform<number, string>>;
    NODE_ENV: z.ZodDefault<z.ZodEnum<{
        development: "development";
        production: "production";
        test: "test";
    }>>;
    DATABASE_URL: z.ZodString;
    PRISMA_ACCELERATE: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<boolean, string | undefined>>;
    ADMIN_API_KEY: z.ZodOptional<z.ZodString>;
    SYNC_CRON_EXPRESSION: z.ZodDefault<z.ZodString>;
    LOG_LEVEL: z.ZodDefault<z.ZodEnum<{
        error: "error";
        warn: "warn";
        info: "info";
        debug: "debug";
    }>>;
    CORS_ORIGIN: z.ZodDefault<z.ZodString>;
    RATE_LIMIT_WINDOW_MS: z.ZodPipe<z.ZodDefault<z.ZodString>, z.ZodTransform<number, string>>;
    RATE_LIMIT_MAX_REQUESTS: z.ZodPipe<z.ZodDefault<z.ZodString>, z.ZodTransform<number, string>>;
}, z.core.$strip>;
export declare const config: {
    PORT: number;
    NODE_ENV: "development" | "production" | "test";
    DATABASE_URL: string;
    PRISMA_ACCELERATE: boolean;
    SYNC_CRON_EXPRESSION: string;
    LOG_LEVEL: "error" | "warn" | "info" | "debug";
    CORS_ORIGIN: string;
    RATE_LIMIT_WINDOW_MS: number;
    RATE_LIMIT_MAX_REQUESTS: number;
    ADMIN_API_KEY?: string | undefined;
};
export type Config = z.infer<typeof envSchema>;
export declare const isProduction: boolean;
export declare const isDevelopment: boolean;
export declare const isTest: boolean;
export declare const configWithHelpers: {
    isProduction: boolean;
    isDevelopment: boolean;
    isTest: boolean;
    PORT: number;
    NODE_ENV: "development" | "production" | "test";
    DATABASE_URL: string;
    PRISMA_ACCELERATE: boolean;
    SYNC_CRON_EXPRESSION: string;
    LOG_LEVEL: "error" | "warn" | "info" | "debug";
    CORS_ORIGIN: string;
    RATE_LIMIT_WINDOW_MS: number;
    RATE_LIMIT_MAX_REQUESTS: number;
    ADMIN_API_KEY?: string | undefined;
};
export {};
//# sourceMappingURL=env.d.ts.map