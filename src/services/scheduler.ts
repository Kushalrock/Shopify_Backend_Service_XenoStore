import * as cron from 'node-cron';
import { prisma } from '../db/client';
import { logger } from '../utils/logger';
import { config } from '../config/env';
import { createShopifyClient } from './shopifyClient';
import { customersService } from '../modules/customers/customers.service';
import { productsService } from '../modules/products/products.service';
import { ordersService } from '../modules/orders/orders.service';

/**
 * Scheduler service for automated data synchronization
 */
export class SchedulerService {
  private syncJob: cron.ScheduledTask | null = null;
  private isRunning = false;

  /**
   * Start the scheduler
   */
  start(): void {
    if (this.syncJob) {
      logger.warn('Scheduler is already running');
      return;
    }

    logger.info('Starting scheduler with cron expression:', config.SYNC_CRON_EXPRESSION);

    this.syncJob = cron.schedule(
      config.SYNC_CRON_EXPRESSION,
      async () => {
        await this.runSync();
      },
      {
        timezone: 'UTC',
      }
    );

    this.syncJob.start();
    logger.info('Scheduler started successfully');
  }

  /**
   * Stop the scheduler
   */
  stop(): void {
    if (this.syncJob) {
      this.syncJob.stop();
      this.syncJob.destroy();
      this.syncJob = null;
      logger.info('Scheduler stopped');
    }
  }

  /**
   * Run manual sync for all tenants
   */
  async runManualSync(): Promise<void> {
    logger.info('Manual sync triggered');
    await this.runSync();
  }

  /**
   * Run sync for a specific tenant
   */
  async runTenantSync(tenantId: string): Promise<void> {
    logger.info('Tenant sync triggered for:', tenantId);
    await this.syncTenant(tenantId);
  }

  /**
   * Main sync process for all tenants
   */
  private async runSync(): Promise<void> {
    if (this.isRunning) {
      logger.warn('Sync is already running, skipping this execution');
      return;
    }

    this.isRunning = true;
    const startTime = Date.now();

    try {
      logger.info('Starting scheduled sync for all tenants');

      // Get all active tenants
      const tenants = await prisma.tenant.findMany({
        select: {
          id: true,
          name: true,
          shopUrl: true,
          apiKey: true,
          accessToken: true,
        },
      });

      if (tenants.length === 0) {
        logger.info('No tenants found for sync');
        return;
      }

      logger.info(`Found ${tenants.length} tenants to sync`);

      // Sync each tenant
      const results = await Promise.allSettled(tenants.map((tenant: { id: string; }) => this.syncTenant(tenant.id)));

      // Log results
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;

      const duration = Date.now() - startTime;
      logger.info('Scheduled sync completed', {
        totalTenants: tenants.length,
        successful,
        failed,
        duration: `${duration}ms`,
      });

      // Log individual failures
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          const tenant = tenants[index];
          if (tenant) {
            logger.error(`Tenant sync failed for ${tenant.name}:`, {
              tenantId: tenant.id,
              error: result.reason,
            });
          }
        }
      });
    } catch (error) {
      logger.error('Scheduled sync failed:', error);
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Sync data for a specific tenant
   */
  private async syncTenant(tenantId: string): Promise<void> {
    const tenantStartTime = Date.now();

    try {
      // Get tenant details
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
        logger.error('Tenant not found for sync:', tenantId);
        return;
      }

      logger.info(`Starting sync for tenant: ${tenant.name}`, { tenantId });

      // Test Shopify connection
      const shopifyClient = createShopifyClient(tenant);
      const isConnected = await shopifyClient.testConnection();

      if (!isConnected) {
        logger.error('Shopify connection failed for tenant:', tenant.name);
        return;
      }

      // Sync customers
      const customerResult = await customersService.syncFromShopify(tenant);
      logger.info(`Customer sync completed for ${tenant.name}`, customerResult);

      // Sync products
      const productResult = await productsService.syncFromShopify(tenant);
      logger.info(`Product sync completed for ${tenant.name}`, productResult);

      // Sync orders
      const orderResult = await ordersService.syncFromShopify(tenant);
      logger.info(`Order sync completed for ${tenant.name}`, orderResult);

      const duration = Date.now() - tenantStartTime;
      logger.info(`Tenant sync completed for ${tenant.name}`, {
        tenantId,
        duration: `${duration}ms`,
        customers: customerResult,
        products: productResult,
        orders: orderResult,
      });
    } catch (error) {
      logger.error(`Tenant sync failed for ${tenantId}:`, error);
      throw error;
    }
  }

  /**
   * Get scheduler status
   */
  getStatus(): { isRunning: boolean; hasJob: boolean } {
    return {
      isRunning: this.isRunning,
      hasJob: this.syncJob !== null,
    };
  }
}

// Export singleton instance
export const schedulerService = new SchedulerService();
