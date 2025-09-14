import { prisma } from '../../db/client';
import { logger } from '../../utils/logger';
import { AppError } from '../../middleware/errorHandler';
import { createShopifyClient, ShopifyCustomer } from '../../services/shopifyClient';
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';

/**
 * Customer service for managing customer operations
 */
export class CustomersService {
  /**
   * Sync customers from Shopify
   */
  async syncFromShopify(tenant: NonNullable<AuthenticatedRequest['tenant']>): Promise<{
    totalFetched: number;
    created: number;
    updated: number;
    errors: number;
  }> {
    try {
      logger.info(`Starting customer sync for tenant: ${tenant.name}`, { tenantId: tenant.id });

      const shopifyClient = createShopifyClient(tenant);
      const shopifyCustomers = await shopifyClient.fetchCustomers();

      let created = 0;
      let updated = 0;
      let errors = 0;

      // Process each customer
      for (const shopifyCustomer of shopifyCustomers) {
        try {
          await this.upsertCustomer(tenant.id, shopifyCustomer);

          // Check if this was a new customer or update
          const existingCustomer = await prisma.customer.findUnique({
            where: {
              tenantId_shopifyId: {
                tenantId: tenant.id,
                shopifyId: shopifyCustomer.id.toString(),
              },
            },
          });

          if (existingCustomer) {
            updated++;
          } else {
            created++;
          }
        } catch (error) {
          logger.error('Error processing customer:', {
            tenantId: tenant.id,
            shopifyCustomerId: shopifyCustomer.id,
            error: (error as Error).message,
          });
          errors++;
        }
      }

      const result = {
        totalFetched: shopifyCustomers.length,
        created,
        updated,
        errors,
      };

      logger.info(`Customer sync completed for tenant: ${tenant.name}`, {
        tenantId: tenant.id,
        ...result,
      });

      return result;
    } catch (error) {
      logger.error('Customer sync failed:', {
        tenantId: tenant.id,
        error: (error as Error).message,
      });
      throw new AppError('Customer sync failed', 500, 'CUSTOMER_SYNC_ERROR');
    }
  }

  /**
   * Upsert customer (create or update)
   */
  private async upsertCustomer(tenantId: string, shopifyCustomer: ShopifyCustomer): Promise<void> {
    await prisma.customer.upsert({
      where: {
        tenantId_shopifyId: {
          tenantId,
          shopifyId: shopifyCustomer.id.toString(),
        },
      },
      update: {
        firstName: shopifyCustomer.first_name || null,
        lastName: shopifyCustomer.last_name || null,
        email: shopifyCustomer.email || null,
        updatedAt: new Date(),
      },
      create: {
        tenantId,
        shopifyId: shopifyCustomer.id.toString(),
        firstName: shopifyCustomer.first_name || null,
        lastName: shopifyCustomer.last_name || null,
        email: shopifyCustomer.email || null,
      },
    });
  }

  /**
   * Get customers for a tenant
   */
  async getCustomers(
    tenantId: string,
    options: {
      page?: number;
      limit?: number;
      search?: string;
    } = {}
  ): Promise<{
    customers: Array<{
      id: string;
      shopifyId: string;
      firstName: string | null;
      lastName: string | null;
      email: string | null;
      createdAt: Date;
      updatedAt: Date;
    }>;
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const page = options.page || 1;
      const limit = Math.min(options.limit || 20, 100); // Max 100 per page
      const skip = (page - 1) * limit;

      // Build search conditions
      const searchConditions = options.search
        ? {
            OR: [
              { firstName: { contains: options.search, mode: 'insensitive' as const } },
              { lastName: { contains: options.search, mode: 'insensitive' as const } },
              { email: { contains: options.search, mode: 'insensitive' as const } },
            ],
          }
        : {};

      // Get customers with pagination
      const [customers, total] = await Promise.all([
        prisma.customer.findMany({
          where: {
            tenantId,
            ...searchConditions,
          },
          select: {
            id: true,
            shopifyId: true,
            firstName: true,
            lastName: true,
            email: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
          skip,
          take: limit,
        }),
        prisma.customer.count({
          where: {
            tenantId,
            ...searchConditions,
          },
        }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        customers,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      logger.error('Error getting customers:', error);
      throw new AppError('Failed to get customers', 500, 'CUSTOMERS_FETCH_ERROR');
    }
  }

  /**
   * Get customer by ID
   */
  async getCustomerById(
    tenantId: string,
    customerId: string
  ): Promise<{
    id: string;
    shopifyId: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    createdAt: Date;
    updatedAt: Date;
  }> {
    try {
      const customer = await prisma.customer.findFirst({
        where: {
          id: customerId,
          tenantId,
        },
        select: {
          id: true,
          shopifyId: true,
          firstName: true,
          lastName: true,
          email: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!customer) {
        throw new AppError('Customer not found', 404, 'CUSTOMER_NOT_FOUND');
      }

      return customer;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('Error getting customer:', error);
      throw new AppError('Failed to get customer', 500, 'CUSTOMER_FETCH_ERROR');
    }
  }

  /**
   * Get customer statistics for a tenant
   */
  async getCustomerStats(tenantId: string): Promise<{
    totalCustomers: number;
    customersWithEmail: number;
    customersWithoutEmail: number;
    recentCustomers: number; // Last 30 days
  }> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [totalCustomers, customersWithEmail, customersWithoutEmail, recentCustomers] = await Promise.all([
        prisma.customer.count({
          where: { tenantId },
        }),
        prisma.customer.count({
          where: {
            tenantId,
            email: { not: null },
          },
        }),
        prisma.customer.count({
          where: {
            tenantId,
            email: null,
          },
        }),
        prisma.customer.count({
          where: {
            tenantId,
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
      ]);

      return {
        totalCustomers,
        customersWithEmail,
        customersWithoutEmail,
        recentCustomers,
      };
    } catch (error) {
      logger.error('Error getting customer stats:', error);
      throw new AppError('Failed to get customer statistics', 500, 'CUSTOMER_STATS_ERROR');
    }
  }
}

// Export singleton instance
export const customersService = new CustomersService();
