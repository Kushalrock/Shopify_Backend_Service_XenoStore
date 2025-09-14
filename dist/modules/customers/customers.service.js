"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.customersService = exports.CustomersService = void 0;
const client_1 = require("../../db/client");
const logger_1 = require("../../utils/logger");
const errorHandler_1 = require("../../middleware/errorHandler");
const shopifyClient_1 = require("../../services/shopifyClient");
class CustomersService {
    async syncFromShopify(tenant) {
        try {
            logger_1.logger.info(`Starting customer sync for tenant: ${tenant.name}`, { tenantId: tenant.id });
            const shopifyClient = (0, shopifyClient_1.createShopifyClient)(tenant);
            const shopifyCustomers = await shopifyClient.fetchCustomers();
            let created = 0;
            let updated = 0;
            let errors = 0;
            for (const shopifyCustomer of shopifyCustomers) {
                try {
                    await this.upsertCustomer(tenant.id, shopifyCustomer);
                    const existingCustomer = await client_1.prisma.customer.findUnique({
                        where: {
                            tenantId_shopifyId: {
                                tenantId: tenant.id,
                                shopifyId: shopifyCustomer.id.toString(),
                            },
                        },
                    });
                    if (existingCustomer) {
                        updated++;
                    }
                    else {
                        created++;
                    }
                }
                catch (error) {
                    logger_1.logger.error('Error processing customer:', {
                        tenantId: tenant.id,
                        shopifyCustomerId: shopifyCustomer.id,
                        error: error.message,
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
            logger_1.logger.info(`Customer sync completed for tenant: ${tenant.name}`, {
                tenantId: tenant.id,
                ...result,
            });
            return result;
        }
        catch (error) {
            logger_1.logger.error('Customer sync failed:', {
                tenantId: tenant.id,
                error: error.message,
            });
            throw new errorHandler_1.AppError('Customer sync failed', 500, 'CUSTOMER_SYNC_ERROR');
        }
    }
    async upsertCustomer(tenantId, shopifyCustomer) {
        await client_1.prisma.customer.upsert({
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
    async getCustomers(tenantId, options = {}) {
        try {
            const page = options.page || 1;
            const limit = Math.min(options.limit || 20, 100);
            const skip = (page - 1) * limit;
            const searchConditions = options.search
                ? {
                    OR: [
                        { firstName: { contains: options.search, mode: 'insensitive' } },
                        { lastName: { contains: options.search, mode: 'insensitive' } },
                        { email: { contains: options.search, mode: 'insensitive' } },
                    ],
                }
                : {};
            const [customers, total] = await Promise.all([
                client_1.prisma.customer.findMany({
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
                client_1.prisma.customer.count({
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
        }
        catch (error) {
            logger_1.logger.error('Error getting customers:', error);
            throw new errorHandler_1.AppError('Failed to get customers', 500, 'CUSTOMERS_FETCH_ERROR');
        }
    }
    async getCustomerById(tenantId, customerId) {
        try {
            const customer = await client_1.prisma.customer.findFirst({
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
                throw new errorHandler_1.AppError('Customer not found', 404, 'CUSTOMER_NOT_FOUND');
            }
            return customer;
        }
        catch (error) {
            if (error instanceof errorHandler_1.AppError) {
                throw error;
            }
            logger_1.logger.error('Error getting customer:', error);
            throw new errorHandler_1.AppError('Failed to get customer', 500, 'CUSTOMER_FETCH_ERROR');
        }
    }
    async getCustomerStats(tenantId) {
        try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const [totalCustomers, customersWithEmail, customersWithoutEmail, recentCustomers] = await Promise.all([
                client_1.prisma.customer.count({
                    where: { tenantId },
                }),
                client_1.prisma.customer.count({
                    where: {
                        tenantId,
                        email: { not: null },
                    },
                }),
                client_1.prisma.customer.count({
                    where: {
                        tenantId,
                        email: null,
                    },
                }),
                client_1.prisma.customer.count({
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
        }
        catch (error) {
            logger_1.logger.error('Error getting customer stats:', error);
            throw new errorHandler_1.AppError('Failed to get customer statistics', 500, 'CUSTOMER_STATS_ERROR');
        }
    }
}
exports.CustomersService = CustomersService;
exports.customersService = new CustomersService();
//# sourceMappingURL=customers.service.js.map