import { Response } from 'express';
import { logger } from './logger';

/**
 * Standard API response interface
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: any;
  };
  meta?: {
    timestamp: string;
    requestId?: string;
  };
}

/**
 * Success response helper
 */
export const sendSuccess = <T>(
  res: Response,
  data: T,
  statusCode: number = 200,
  meta?: Partial<ApiResponse['meta']>
): void => {
  const response: ApiResponse<T> = {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  };

  res.status(statusCode).json(response);
};

/**
 * Error response helper
 */
export const sendError = (
  res: Response,
  message: string,
  statusCode: number = 500,
  code?: string,
  details?: any
): void => {
  const response: ApiResponse = {
    success: false,
    error: {
      message,
      ...(code && { code }),
      ...(details && { details }),
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  };

  logger.error('API Error:', {
    message,
    code,
    statusCode,
    details,
  });

  res.status(statusCode).json(response);
};

/**
 * Validation error response helper
 */
export const sendValidationError = (res: Response, message: string, details?: any): void => {
  sendError(res, message, 400, 'VALIDATION_ERROR', details);
};

/**
 * Not found error response helper
 */
export const sendNotFound = (res: Response, message: string = 'Resource not found'): void => {
  sendError(res, message, 404, 'NOT_FOUND');
};

/**
 * Unauthorized error response helper
 */
export const sendUnauthorized = (res: Response, message: string = 'Unauthorized'): void => {
  sendError(res, message, 401, 'UNAUTHORIZED');
};

/**
 * Forbidden error response helper
 */
export const sendForbidden = (res: Response, message: string = 'Forbidden'): void => {
  sendError(res, message, 403, 'FORBIDDEN');
};

/**
 * Internal server error response helper
 */
export const sendInternalError = (res: Response, message: string = 'Internal server error'): void => {
  sendError(res, message, 500, 'INTERNAL_ERROR');
};
