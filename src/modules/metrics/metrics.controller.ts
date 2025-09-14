import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { metricsService } from './metrics.service';
import { sendSuccess, sendValidationError } from '../../utils/responses';
// Remove unused import
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';

/**
 * Validation schemas
 */
const getTopCustomersQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform(val => (val ? parseInt(val, 10) : 5)),
});

const getOrdersByDateQuerySchema = z.object({
  from: z.string().min(1, 'From date is required'),
  to: z.string().min(1, 'To date is required'),
});

const getTrendsQuerySchema = z.object({
  months: z
    .string()
    .optional()
    .transform(val => (val ? parseInt(val, 10) : 12)),
});

/**
 * Metrics controller for handling HTTP requests
 */
export class MetricsController {
  /**
   * Get tenant summary metrics
   */
  getTenantSummary = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const summary = await metricsService.getTenantSummary(tenant.id);

      sendSuccess(res, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        ...summary,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get top customers by total spent
   */
  getTopCustomers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const query = getTopCustomersQuerySchema.parse(req.query);

      const topCustomers = await metricsService.getTopCustomers(tenant.id, query.limit);

      sendSuccess(res, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        limit: query.limit,
        customers: topCustomers,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendValidationError(res, 'Invalid query parameters', error.issues);
        return;
      }
      next(error);
    }
  };

  /**
   * Get orders grouped by date
   */
  getOrdersByDate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const query = getOrdersByDateQuerySchema.parse(req.query);

      const orders = await metricsService.getOrdersByDate(tenant.id, query.from, query.to);

      sendSuccess(res, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        from: query.from,
        to: query.to,
        orders,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendValidationError(res, 'Invalid query parameters', error.issues);
        return;
      }
      next(error);
    }
  };

  /**
   * Get revenue trends
   */
  getRevenueTrends = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const query = getTrendsQuerySchema.parse(req.query);

      const trends = await metricsService.getRevenueTrends(tenant.id, query.months);

      sendSuccess(res, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        months: query.months,
        trends,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendValidationError(res, 'Invalid query parameters', error.issues);
        return;
      }
      next(error);
    }
  };

  /**
   * Get customer acquisition trends
   */
  getCustomerAcquisitionTrends = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const query = getTrendsQuerySchema.parse(req.query);

      const trends = await metricsService.getCustomerAcquisitionTrends(tenant.id, query.months);

      sendSuccess(res, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        months: query.months,
        trends,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendValidationError(res, 'Invalid query parameters', error.issues);
        return;
      }
      next(error);
    }
  };
}

// Export singleton instance
export const metricsController = new MetricsController();
