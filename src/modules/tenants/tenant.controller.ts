import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { tenantService } from './tenant.service';
import { sendSuccess, sendValidationError } from '../../utils/responses';
import { logger } from '../../utils/logger';
// Remove unused import
// Remove unused import

/**
 * Validation schemas
 */
const createTenantSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  shopUrl: z.string().url('Invalid shop URL format'),
  accessToken: z.string().min(1, 'Access token is required'),
  apiKey: z.string().optional(),
});

const updateTenantSchema = z.object({
  name: z.string().min(1).optional(),
  shopUrl: z.string().url('Invalid shop URL format').optional(),
  accessToken: z.string().min(1).optional(),
});

/**
 * Tenant controller for handling HTTP requests
 */
export class TenantController {
  /**
   * Create a new tenant
   */
  createTenant = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate request body
      const validatedData = createTenantSchema.parse(req.body);

      // Create tenant
      const tenant = await tenantService.createTenant({
        name: validatedData.name,
        shopUrl: validatedData.shopUrl,
        accessToken: validatedData.accessToken,
        ...(validatedData.apiKey && { apiKey: validatedData.apiKey }),
      });

      // Mask API key in response
      const response = {
        ...tenant,
        apiKey: `${tenant.apiKey.substring(0, 8)}...`,
      };

      sendSuccess(res, response, 201);
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendValidationError(res, 'Validation failed', error.issues);
        return;
      }
      next(error);
    }
  };

  /**
   * Get tenant by ID
   */
  getTenantById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    
    try {
      logger.error(req);
      const  tenantId = req.params["tenantId"];
      logger.info(tenantId);

      if (!tenantId) {
        sendValidationError(res, 'Tenant ID is required');
        return;
      }

      const tenant = await tenantService.getTenantById(tenantId);

      // Mask API key in response
      const response = {
        ...tenant,
        apiKey: `${tenant.apiKey.substring(0, 8)}...`,
      };

      sendSuccess(res, response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all tenants
   */
  getAllTenants = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenants = await tenantService.getAllTenants();

      // Mask API keys in response
      const response = tenants.map(tenant => ({
        ...tenant,
        apiKey: `${tenant.apiKey.substring(0, 8)}...`,
      }));

      sendSuccess(res, response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update tenant
   */
  updateTenant = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { tenantId } = req.params;

      if (!tenantId) {
        sendValidationError(res, 'Tenant ID is required');
        return;
      }

      // Validate request body
      const validatedData = updateTenantSchema.parse(req.body);

      if (Object.keys(validatedData).length === 0) {
        sendValidationError(res, 'At least one field must be provided for update');
        return;
      }

      const tenant = await tenantService.updateTenant(tenantId, {
        ...(validatedData.name && { name: validatedData.name }),
        ...(validatedData.shopUrl && { shopUrl: validatedData.shopUrl }),
        ...(validatedData.accessToken && { accessToken: validatedData.accessToken }),
      });

      // Mask API key in response
      const response = {
        ...tenant,
        apiKey: `${tenant.apiKey.substring(0, 8)}...`,
      };

      sendSuccess(res, response);
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendValidationError(res, 'Validation failed', error.issues);
        return;
      }
      next(error);
    }
  };

  /**
   * Delete tenant
   */
  deleteTenant = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { tenantId } = req.params;

      if (!tenantId) {
        sendValidationError(res, 'Tenant ID is required');
        return;
      }

      await tenantService.deleteTenant(tenantId);

      sendSuccess(res, { message: 'Tenant deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Test tenant connection
   */
  testConnection = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { tenantId } = req.params;

      if (!tenantId) {
        sendValidationError(res, 'Tenant ID is required');
        return;
      }

      const tenant = await tenantService.getTenantById(tenantId);
      const isConnected = await tenantService.testTenantConnection(tenant as any);

      sendSuccess(res, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        isConnected,
        message: isConnected ? 'Connection successful' : 'Connection failed',
      });
    } catch (error) {
      next(error);
    }
  };
}

// Export singleton instance
export const tenantController = new TenantController();
