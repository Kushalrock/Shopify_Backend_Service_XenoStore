"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.schedulerService = exports.SchedulerService = void 0;
const cron = __importStar(require("node-cron"));
const client_1 = require("../db/client");
const logger_1 = require("../utils/logger");
const env_1 = require("../config/env");
const shopifyClient_1 = require("./shopifyClient");
const customers_service_1 = require("../modules/customers/customers.service");
const products_service_1 = require("../modules/products/products.service");
const orders_service_1 = require("../modules/orders/orders.service");
class SchedulerService {
    syncJob = null;
    isRunning = false;
    start() {
        if (this.syncJob) {
            logger_1.logger.warn('Scheduler is already running');
            return;
        }
        logger_1.logger.info('Starting scheduler with cron expression:', env_1.config.SYNC_CRON_EXPRESSION);
        this.syncJob = cron.schedule(env_1.config.SYNC_CRON_EXPRESSION, async () => {
            await this.runSync();
        }, {
            timezone: 'UTC',
        });
        this.syncJob.start();
        logger_1.logger.info('Scheduler started successfully');
    }
    stop() {
        if (this.syncJob) {
            this.syncJob.stop();
            this.syncJob.destroy();
            this.syncJob = null;
            logger_1.logger.info('Scheduler stopped');
        }
    }
    async runManualSync() {
        logger_1.logger.info('Manual sync triggered');
        await this.runSync();
    }
    async runTenantSync(tenantId) {
        logger_1.logger.info('Tenant sync triggered for:', tenantId);
        await this.syncTenant(tenantId);
    }
    async runSync() {
        if (this.isRunning) {
            logger_1.logger.warn('Sync is already running, skipping this execution');
            return;
        }
        this.isRunning = true;
        const startTime = Date.now();
        try {
            logger_1.logger.info('Starting scheduled sync for all tenants');
            const tenants = await client_1.prisma.tenant.findMany({
                select: {
                    id: true,
                    name: true,
                    shopUrl: true,
                    apiKey: true,
                    accessToken: true,
                },
            });
            if (tenants.length === 0) {
                logger_1.logger.info('No tenants found for sync');
                return;
            }
            logger_1.logger.info(`Found ${tenants.length} tenants to sync`);
            const results = await Promise.allSettled(tenants.map((tenant) => this.syncTenant(tenant.id)));
            const successful = results.filter(r => r.status === 'fulfilled').length;
            const failed = results.filter(r => r.status === 'rejected').length;
            const duration = Date.now() - startTime;
            logger_1.logger.info('Scheduled sync completed', {
                totalTenants: tenants.length,
                successful,
                failed,
                duration: `${duration}ms`,
            });
            results.forEach((result, index) => {
                if (result.status === 'rejected') {
                    const tenant = tenants[index];
                    if (tenant) {
                        logger_1.logger.error(`Tenant sync failed for ${tenant.name}:`, {
                            tenantId: tenant.id,
                            error: result.reason,
                        });
                    }
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Scheduled sync failed:', error);
        }
        finally {
            this.isRunning = false;
        }
    }
    async syncTenant(tenantId) {
        const tenantStartTime = Date.now();
        try {
            const tenant = await client_1.prisma.tenant.findUnique({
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
                logger_1.logger.error('Tenant not found for sync:', tenantId);
                return;
            }
            logger_1.logger.info(`Starting sync for tenant: ${tenant.name}`, { tenantId });
            const shopifyClient = (0, shopifyClient_1.createShopifyClient)(tenant);
            const isConnected = await shopifyClient.testConnection();
            if (!isConnected) {
                logger_1.logger.error('Shopify connection failed for tenant:', tenant.name);
                return;
            }
            const customerResult = await customers_service_1.customersService.syncFromShopify(tenant);
            logger_1.logger.info(`Customer sync completed for ${tenant.name}`, customerResult);
            const productResult = await products_service_1.productsService.syncFromShopify(tenant);
            logger_1.logger.info(`Product sync completed for ${tenant.name}`, productResult);
            const orderResult = await orders_service_1.ordersService.syncFromShopify(tenant);
            logger_1.logger.info(`Order sync completed for ${tenant.name}`, orderResult);
            const duration = Date.now() - tenantStartTime;
            logger_1.logger.info(`Tenant sync completed for ${tenant.name}`, {
                tenantId,
                duration: `${duration}ms`,
                customers: customerResult,
                products: productResult,
                orders: orderResult,
            });
        }
        catch (error) {
            logger_1.logger.error(`Tenant sync failed for ${tenantId}:`, error);
            throw error;
        }
    }
    getStatus() {
        return {
            isRunning: this.isRunning,
            hasJob: this.syncJob !== null,
        };
    }
}
exports.SchedulerService = SchedulerService;
exports.schedulerService = new SchedulerService();
//# sourceMappingURL=scheduler.js.map