import { prisma } from '../../db/client';
import { logger } from '../../utils/logger';
import { AppError } from '../../middleware/errorHandler';
import { createShopifyClient } from '../../services/shopifyClient';
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';

/**
 * Tenant service for managing tenant operations
 */
export class TenantService {
  /**
   * Create a new tenant
   */
  async createTenant(data: { name: string; shopUrl: string; accessToken: string; apiKey?: string }): Promise<{
    id: string;
    name: string;
    shopUrl: string;
    apiKey: string;
    createdAt: Date;
  }> {
    try {
      // Generate API key if not provided
      const apiKey = data.apiKey || this.generateApiKey();

      // Validate Shopify connection
      const tempTenant = {
        id: 'temp',
        name: data.name,
        shopUrl: data.shopUrl,
        apiKey,
        accessToken: data.accessToken,
      };

      const shopifyClient = createShopifyClient(tempTenant as any);
      const isConnected = await shopifyClient.testConnection();

      if (!isConnected) {
        throw new AppError('Invalid Shopify credentials or shop URL', 400, 'INVALID_SHOPIFY_CREDENTIALS');
      }

      // Create tenant in database
      const tenant = await prisma.tenant.create({
        data: {
          name: data.name,
          shopUrl: data.shopUrl,
          accessToken: data.accessToken,
          apiKey,
        },
        select: {
          id: true,
          name: true,
          shopUrl: true,
          apiKey: true,
          createdAt: true,
        },
      });

      logger.info('Tenant created successfully:', {
        tenantId: tenant.id,
        tenantName: tenant.name,
        shopUrl: tenant.shopUrl,
      });

      return tenant;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('Error creating tenant:', error);
      throw new AppError('Failed to create tenant', 500, 'TENANT_CREATION_ERROR');
    }
  }

  /**
   * Get tenant by ID
   */
  async getTenantById(tenantId: string): Promise<{
    id: string;
    name: string;
    shopUrl: string;
    apiKey: string;
    createdAt: Date;
    updatedAt: Date;
  }> {
    
    try {
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
        select: {
          id: true,
          name: true,
          shopUrl: true,
          apiKey: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!tenant) {
        throw new AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
      }

      return tenant;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('Error getting tenant:', error);
      throw new AppError('Failed to get tenant', 500, 'TENANT_FETCH_ERROR');
    }
  }

  /**
   * Get all tenants
   */
  async getAllTenants(): Promise<
    Array<{
      id: string;
      name: string;
      shopUrl: string;
      apiKey: string;
      createdAt: Date;
      updatedAt: Date;
    }>
  > {
    try {
      const tenants = await prisma.tenant.findMany({
        select: {
          id: true,
          name: true,
          shopUrl: true,
          apiKey: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return tenants;
    } catch (error) {
      logger.error('Error getting all tenants:', error);
      throw new AppError('Failed to get tenants', 500, 'TENANTS_FETCH_ERROR');
    }
  }

  /**
   * Update tenant
   */
  async updateTenant(
    tenantId: string,
    data: {
      name?: string;
      shopUrl?: string;
      accessToken?: string;
    }
  ): Promise<{
    id: string;
    name: string;
    shopUrl: string;
    apiKey: string;
    updatedAt: Date;
  }> {
    try {
      // Check if tenant exists
      const existingTenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
      });

      if (!existingTenant) {
        throw new AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
      }

      // If updating credentials, validate them
      if (data.shopUrl || data.accessToken) {
        const tempTenant = {
          id: 'temp',
          name: data.name || existingTenant.name,
          shopUrl: data.shopUrl || existingTenant.shopUrl,
          apiKey: existingTenant.apiKey,
          accessToken: data.accessToken || existingTenant.accessToken,
        };

        const shopifyClient = createShopifyClient(tempTenant as any);
        const isConnected = await shopifyClient.testConnection();

        if (!isConnected) {
          throw new AppError('Invalid Shopify credentials or shop URL', 400, 'INVALID_SHOPIFY_CREDENTIALS');
        }
      }

      // Update tenant
      const tenant = await prisma.tenant.update({
        where: { id: tenantId },
        data: {
          ...(data.name && { name: data.name }),
          ...(data.shopUrl && { shopUrl: data.shopUrl }),
          ...(data.accessToken && { accessToken: data.accessToken }),
        },
        select: {
          id: true,
          name: true,
          shopUrl: true,
          apiKey: true,
          updatedAt: true,
        },
      });

      logger.info('Tenant updated successfully:', {
        tenantId: tenant.id,
        tenantName: tenant.name,
      });

      return tenant;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('Error updating tenant:', error);
      throw new AppError('Failed to update tenant', 500, 'TENANT_UPDATE_ERROR');
    }
  }

  /**
   * Delete tenant
   */
  async deleteTenant(tenantId: string): Promise<void> {
    try {
      // Check if tenant exists
      const existingTenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
      });

      if (!existingTenant) {
        throw new AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
      }

      // Delete tenant (cascade will handle related records)
      await prisma.tenant.delete({
        where: { id: tenantId },
      });

      logger.info('Tenant deleted successfully:', {
        tenantId,
        tenantName: existingTenant.name,
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('Error deleting tenant:', error);
      throw new AppError('Failed to delete tenant', 500, 'TENANT_DELETE_ERROR');
    }
  }

  /**
   * Generate a secure API key
   */
  private generateApiKey(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 32; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Test tenant's Shopify connection
   */
  async testTenantConnection(tenant: AuthenticatedRequest['tenant']): Promise<boolean> {
    try {
      const shopifyClient = createShopifyClient(tenant);
      return await shopifyClient.testConnection();
    } catch (error) {
      logger.error('Error testing tenant connection:', error);
      return false;
    }
  }
}

// Export singleton instance
export const tenantService = new TenantService();
