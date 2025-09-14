import { z } from 'zod';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Environment configuration schema with validation
 */
const envSchema = z.object({
  // Server configuration
  PORT: z.string().default('3000').transform(Number),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Database configuration
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  // Prisma Accelerate configuration
  PRISMA_ACCELERATE: z
    .string()
    .optional()
    .transform(val => val === 'true'),

  // Admin API key for tenant management
  ADMIN_API_KEY: z.string().optional(),

  // Scheduler configuration
  SYNC_CRON_EXPRESSION: z.string().default('*/30 * * * *'), // Every 30 minutes

  // Logging configuration
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),

  // CORS configuration
  CORS_ORIGIN: z.string().default('*'),

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: z.string().default('900000').transform(Number), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100').transform(Number),
});

/**
 * Validated environment configuration
 */
export const config = envSchema.parse(process.env);

/**
 * Type-safe environment configuration
 */
export type Config = z.infer<typeof envSchema>;

/**
 * Check if running in production
 */
export const isProduction = config.NODE_ENV === 'production';

/**
 * Check if running in development
 */
export const isDevelopment = config.NODE_ENV === 'development';

/**
 * Check if running in test
 */
export const isTest = config.NODE_ENV === 'test';

// Add these properties to the config object
export const configWithHelpers = {
  ...config,
  isProduction,
  isDevelopment,
  isTest,
};
