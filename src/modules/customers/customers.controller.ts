import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { customersService } from './customers.service';
import { sendSuccess, sendValidationError } from '../../utils/responses';
// Remove unused import
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';

/**
 * Validation schemas
 */
const getCustomersQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform(val => (val ? parseInt(val, 10) : undefined)),
  limit: z
    .string()
    .optional()
    .transform(val => (val ? parseInt(val, 10) : undefined)),
  search: z.string().optional(),
});

/**
 * Customers controller for handling HTTP requests
 */
export class CustomersController {
  /**
   * Sync customers from Shopify
   */
  syncCustomers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const result = await customersService.syncFromShopify(tenant);

      sendSuccess(res, {
        message: 'Customer sync completed',
        tenantId: tenant.id,
        tenantName: tenant.name,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get customers for a tenant
   */
  getCustomers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const query = getCustomersQuerySchema.parse(req.query);

      const result = await customersService.getCustomers(tenant.id, {
        ...(query.page && { page: query.page }),
        ...(query.limit && { limit: query.limit }),
        ...(query.search && { search: query.search }),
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
   * Get customer by ID
   */
  getCustomerById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const { customerId } = req.params;

      if (!customerId) {
        sendValidationError(res, 'Customer ID is required');
        return;
      }

      const customer = await customersService.getCustomerById(tenant.id, customerId);

      sendSuccess(res, customer);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get customer statistics
   */
  getCustomerStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const stats = await customersService.getCustomerStats(tenant.id);

      sendSuccess(res, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        ...stats,
      });
    } catch (error) {
      next(error);
    }
  };
}

// Export singleton instance
export const customersController = new CustomersController();
