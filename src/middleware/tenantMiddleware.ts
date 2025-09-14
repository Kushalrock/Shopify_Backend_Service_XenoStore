import { Request, Response, NextFunction } from 'express';
import { prisma } from '../db/client';
import { config } from '../config/env';
import { logger } from '../utils/logger';
import { AppError } from './errorHandler';

/**
 * Extended Request interface with tenant information
 */
export interface AuthenticatedRequest extends Request {
  tenant?: {
    id: string;
    name: string;
    shopUrl: string;
    apiKey: string;
    accessToken: string;
  };
}

/**
 * Tenant middleware to validate tenant access
 */
export const tenantMiddleware = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  logger.info(req);
  try {
    const { tenantId } = req.params;
    console.log('Tenant ID:', tenantId);
    const apiKey = req.headers['x-api-key'] as string;
    const adminKey = req.headers['x-admin-key'] as string;

    // Validate tenant ID
    if (!tenantId) {
      throw new AppError('Tenant ID is required', 400, 'MISSING_TENANT_ID');
    }

    // Check for admin access
    if (adminKey && config.ADMIN_API_KEY && adminKey === config.ADMIN_API_KEY) {
      logger.info('Admin access granted for tenant:', tenantId);
      // Admin can access any tenant, but we still need to validate tenant exists
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
        select: {
          id: true,
          name: true,
          shopUrl: true,
          apiKey: true,
          accessToken: true,
        },
      });

      if (!tenant) {
        throw new AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
      }

      req.tenant = tenant;
      return next();
    }

    // Check for API key access
    if (!apiKey) {
      throw new AppError('API key is required', 401, 'MISSING_API_KEY');
    }

    // Find tenant by ID and validate API key
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        id: true,
        name: true,
        shopUrl: true,
        apiKey: true,
        accessToken: true,
      },
    });

    if (!tenant) {
      throw new AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
    }

    if (tenant.apiKey !== apiKey) {
      throw new AppError('Invalid API key', 401, 'INVALID_API_KEY');
    }

    // Attach tenant to request
    req.tenant = tenant;

    logger.debug('Tenant access granted:', {
      tenantId: tenant.id,
      tenantName: tenant.name,
    });

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    logger.error('Tenant middleware error:', error);
    next(new AppError('Tenant validation failed', 500, 'TENANT_VALIDATION_ERROR'));
  }
};

/**
 * Optional tenant middleware for routes that don't require tenant validation
 */
export const optionalTenantMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const tenantId = req.params['tenantId'];
    const apiKey = req.headers['x-api-key'] as string;

    if (tenantId && apiKey) {
      // If tenant ID and API key are provided, validate them
      return tenantMiddleware(req, res, next);
    }

    // If not provided, continue without tenant validation
    next();
  } catch (error) {
    next(error);
  }
};
