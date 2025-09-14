import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { productsService } from './products.service';
import { sendSuccess, sendValidationError } from '../../utils/responses';
// Remove unused import
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';

/**
 * Validation schemas
 */
const getProductsQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform(val => (val ? parseInt(val, 10) : undefined)),
  limit: z
    .string()
    .optional()
    .transform(val => (val ? parseInt(val, 10) : undefined)),
  search: z.string().optional(),
  minPrice: z
    .string()
    .optional()
    .transform(val => (val ? parseFloat(val) : undefined)),
  maxPrice: z
    .string()
    .optional()
    .transform(val => (val ? parseFloat(val) : undefined)),
});

/**
 * Products controller for handling HTTP requests
 */
export class ProductsController {
  /**
   * Sync products from Shopify
   */
  syncProducts = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const result = await productsService.syncFromShopify(tenant);

      sendSuccess(res, {
        message: 'Product sync completed',
        tenantId: tenant.id,
        tenantName: tenant.name,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get products for a tenant
   */
  getProducts = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const query = getProductsQuerySchema.parse(req.query);

      const result = await productsService.getProducts(tenant.id, {
        ...(query.page && { page: query.page }),
        ...(query.limit && { limit: query.limit }),
        ...(query.search && { search: query.search }),
        ...(query.minPrice && { minPrice: query.minPrice }),
        ...(query.maxPrice && { maxPrice: query.maxPrice }),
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
   * Get product by ID
   */
  getProductById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const { productId } = req.params;

      if (!productId) {
        sendValidationError(res, 'Product ID is required');
        return;
      }

      const product = await productsService.getProductById(tenant.id, productId);

      sendSuccess(res, product);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get product statistics
   */
  getProductStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenant = req.tenant!;
      const stats = await productsService.getProductStats(tenant.id);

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
export const productsController = new ProductsController();
