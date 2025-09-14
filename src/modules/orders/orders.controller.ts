import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { ordersService } from './orders.service';
import { sendSuccess, sendValidationError } from '../../utils/responses';
// Remove unused import
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';

/**
 * Validation schemas
 */
const getOrdersQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform(val => (val ? parseInt(val, 10) : undefined)),
  limit: z
    .string()
    .optional()
    .transform(val => (val ? parseInt(val, 10) : undefined)),
  from: z.string().optional(),
  to: z.string().optional(),
  customerId: z.string().optional(),
});

const getOrdersByDateQuerySchema = z.object({
  from: z.string().min(1, 'From date is required'),
  to: z.string().min(1, 'To date is required'),
});

/**
 * Orders controller for handling HTTP requests
 */
export class OrdersController {
  /**
   * Sync orders from Shopify
   */
  syncOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const result = await ordersService.syncFromShopify(tenant);

      sendSuccess(res, {
        message: 'Order sync completed',
        tenantId: tenant.id,
        tenantName: tenant.name,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get orders for a tenant
   */
  getOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const query = getOrdersQuerySchema.parse(req.query);

      const result = await ordersService.getOrders(tenant.id, {
        ...(query.page && { page: query.page }),
        ...(query.limit && { limit: query.limit }),
        ...(query.from && { from: query.from }),
        ...(query.to && { to: query.to }),
        ...(query.customerId && { customerId: query.customerId }),
      });

      sendSuccess(res, result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendValidationError(res, 'Invalid query parameters', error.issues);
        return;
      }
      next(error);
    }
  };

  /**
   * Get order by ID
   */
  getOrderById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const { orderId } = req.params;

      if (!orderId) {
        sendValidationError(res, 'Order ID is required');
        return;
      }

      const order = await ordersService.getOrderById(tenant.id, orderId);

      sendSuccess(res, order);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get order statistics
   */
  getOrderStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const stats = await ordersService.getOrderStats(tenant.id);

      sendSuccess(res, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        ...stats,
      });
    } catch (error) {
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

      const result = await ordersService.getOrdersByDate(tenant.id, query.from, query.to);

      sendSuccess(res, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        from: query.from,
        to: query.to,
        orders: result,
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
export const ordersController = new OrdersController();
