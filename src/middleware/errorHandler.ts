import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';
import { sendError, sendValidationError, sendInternalError } from '../utils/responses';

/**
 * Custom error class for application errors
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, code: string = 'APP_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handler middleware
 */
export const errorHandler = (error: Error, req: Request, res: Response, _next: NextFunction): void => {
  // Log the error
  logger.error('Error occurred:', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });

  // Handle Prisma errors
  if (error.constructor?.name === 'PrismaClientKnownRequestError') {
    // Type assertion to satisfy TypeScript
    handlePrismaError(error as any, res);
    return;
  }

  // Handle Prisma validation errors
  if (error.constructor?.name === 'PrismaClientValidationError') {
    sendValidationError(res, 'Invalid data provided', error.message);
    return;
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const details = error.issues.map(err => ({
      field: err.path.join('.'),
      message: err.message,
    }));
    sendValidationError(res, 'Validation failed', details);
    return;
  }

  // Handle custom application errors
  if (error instanceof AppError) {
    sendError(res, error.message, error.statusCode, error.code);
    return;
  }

  // Handle default errors
  sendInternalError(res, error.message);
};

/**
/**
 * Handle Prisma-specific errors
 */
const handlePrismaError = (error: any, res: Response): void => {
  switch (error.code) {
    case 'P2002':
      sendError(res, 'A record with this information already exists', 409, 'DUPLICATE_RECORD');
      break;
    case 'P2025':
      sendError(res, 'Record not found', 404, 'NOT_FOUND');
      break;
    case 'P2003':
      sendError(res, 'Foreign key constraint failed', 400, 'FOREIGN_KEY_CONSTRAINT');
      break;
    case 'P2014':
      sendError(res, 'Invalid ID provided', 400, 'INVALID_ID');
      break;
    default:
      sendInternalError(res, 'Database operation failed');
  }
};

/**
 * Handle 404 errors for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  sendError(res, `Route ${req.originalUrl} not found`, 404, 'ROUTE_NOT_FOUND');
};

/**
 * Async error wrapper for route handlers
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
