"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ordersService = exports.OrdersService = void 0;
const client_1 = require("../../db/client");
const logger_1 = require("../../utils/logger");
const errorHandler_1 = require("../../middleware/errorHandler");
const shopifyClient_1 = require("../../services/shopifyClient");
class OrdersService {
    async syncFromShopify(tenant) {
        try {
            logger_1.logger.info(`Starting order sync for tenant: ${tenant.name}`, { tenantId: tenant.id });
            const shopifyClient = (0, shopifyClient_1.createShopifyClient)(tenant);
            const shopifyOrders = await shopifyClient.fetchOrders();
            let created = 0;
            let updated = 0;
            let errors = 0;
            for (const shopifyOrder of shopifyOrders) {
                try {
                    await this.upsertOrder(tenant.id, shopifyOrder);
                    const existingOrder = await client_1.prisma.order.findUnique({
                        where: {
                            tenantId_shopifyId: {
                                tenantId: tenant.id,
                                shopifyId: shopifyOrder.id.toString(),
                            },
                        },
                    });
                    if (existingOrder) {
                        updated++;
                    }
                    else {
                        created++;
                    }
                }
                catch (error) {
                    logger_1.logger.error('Error processing order:', {
                        tenantId: tenant.id,
                        shopifyOrderId: shopifyOrder.id,
                        error: error.message,
                    });
                    errors++;
                }
            }
            const result = {
                totalFetched: shopifyOrders.length,
                created,
                updated,
                errors,
            };
            logger_1.logger.info(`Order sync completed for tenant: ${tenant.name}`, {
                tenantId: tenant.id,
                ...result,
            });
            return result;
        }
        catch (error) {
            logger_1.logger.error('Order sync failed:', {
                tenantId: tenant.id,
                error: error.message,
            });
            throw new errorHandler_1.AppError('Order sync failed', 500, 'ORDER_SYNC_ERROR');
        }
    }
    async upsertOrder(tenantId, shopifyOrder) {
        let customerId = null;
        if (shopifyOrder.customer) {
            const customer = await client_1.prisma.customer.findUnique({
                where: {
                    tenantId_shopifyId: {
                        tenantId,
                        shopifyId: shopifyOrder.customer.id.toString(),
                    },
                },
                select: { id: true },
            });
            customerId = customer?.id || null;
        }
        await client_1.prisma.order.upsert({
            where: {
                tenantId_shopifyId: {
                    tenantId,
                    shopifyId: shopifyOrder.id.toString(),
                },
            },
            update: {
                customerId,
                totalPrice: parseFloat(shopifyOrder.total_price),
                currency: shopifyOrder.currency,
                updatedAt: new Date(),
            },
            create: {
                tenantId,
                shopifyId: shopifyOrder.id.toString(),
                customerId,
                totalPrice: parseFloat(shopifyOrder.total_price),
                currency: shopifyOrder.currency,
            },
        });
    }
    async getOrders(tenantId, options = {}) {
        try {
            const page = options.page || 1;
            const limit = Math.min(options.limit || 20, 100);
            const skip = (page - 1) * limit;
            const whereConditions = {
                tenantId,
            };
            if (options.customerId) {
                whereConditions.customerId = options.customerId;
            }
            if (options.from || options.to) {
                whereConditions.createdAt = {};
                if (options.from) {
                    whereConditions.createdAt.gte = new Date(options.from);
                }
                if (options.to) {
                    whereConditions.createdAt.lte = new Date(options.to);
                }
            }
            const [orders, total] = await Promise.all([
                client_1.prisma.order.findMany({
                    where: whereConditions,
                    select: {
                        id: true,
                        shopifyId: true,
                        customerId: true,
                        totalPrice: true,
                        currency: true,
                        createdAt: true,
                        updatedAt: true,
                        customer: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                email: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                    skip,
                    take: limit,
                }),
                client_1.prisma.order.count({
                    where: whereConditions,
                }),
            ]);
            const totalPages = Math.ceil(total / limit);
            return {
                orders: orders.map((order) => ({
                    ...order,
                    totalPrice: Number(order.totalPrice),
                })),
                total,
                page,
                limit,
                totalPages,
            };
        }
        catch (error) {
            logger_1.logger.error('Error getting orders:', error);
            throw new errorHandler_1.AppError('Failed to get orders', 500, 'ORDERS_FETCH_ERROR');
        }
    }
    async getOrderById(tenantId, orderId) {
        try {
            const order = await client_1.prisma.order.findFirst({
                where: {
                    id: orderId,
                    tenantId,
                },
                select: {
                    id: true,
                    shopifyId: true,
                    customerId: true,
                    totalPrice: true,
                    currency: true,
                    createdAt: true,
                    updatedAt: true,
                    customer: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                },
            });
            if (!order) {
                throw new errorHandler_1.AppError('Order not found', 404, 'ORDER_NOT_FOUND');
            }
            return {
                ...order,
                totalPrice: Number(order.totalPrice),
            };
        }
        catch (error) {
            if (error instanceof errorHandler_1.AppError) {
                throw error;
            }
            logger_1.logger.error('Error getting order:', error);
            throw new errorHandler_1.AppError('Failed to get order', 500, 'ORDER_FETCH_ERROR');
        }
    }
    async getOrderStats(tenantId) {
        try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const [totalOrders, totalRevenue, averageOrderValue, recentOrders, recentRevenue] = await Promise.all([
                client_1.prisma.order.count({
                    where: { tenantId },
                }),
                client_1.prisma.order.aggregate({
                    where: { tenantId },
                    _sum: { totalPrice: true },
                }),
                client_1.prisma.order.aggregate({
                    where: { tenantId },
                    _avg: { totalPrice: true },
                }),
                client_1.prisma.order.count({
                    where: {
                        tenantId,
                        createdAt: { gte: thirtyDaysAgo },
                    },
                }),
                client_1.prisma.order.aggregate({
                    where: {
                        tenantId,
                        createdAt: { gte: thirtyDaysAgo },
                    },
                    _sum: { totalPrice: true },
                }),
            ]);
            return {
                totalOrders,
                totalRevenue: Number(totalRevenue._sum.totalPrice || 0),
                averageOrderValue: Number(averageOrderValue._avg.totalPrice || 0),
                recentOrders,
                recentRevenue: Number(recentRevenue._sum.totalPrice || 0),
            };
        }
        catch (error) {
            logger_1.logger.error('Error getting order stats:', error);
            throw new errorHandler_1.AppError('Failed to get order statistics', 500, 'ORDER_STATS_ERROR');
        }
    }
    async getOrdersByDate(tenantId, from, to) {
        try {
            const orders = await client_1.prisma.order.findMany({
                where: {
                    tenantId,
                    createdAt: {
                        gte: new Date(from),
                        lte: new Date(to),
                    },
                },
                select: {
                    createdAt: true,
                    totalPrice: true,
                },
                orderBy: {
                    createdAt: 'asc',
                },
            });
            const ordersByDate = new Map();
            orders.forEach((order) => {
                const date = order.createdAt.toISOString().split('T')[0];
                if (date) {
                    const existing = ordersByDate.get(date) || { count: 0, revenue: 0 };
                    ordersByDate.set(date, {
                        count: existing.count + 1,
                        revenue: existing.revenue + Number(order.totalPrice),
                    });
                }
            });
            return Array.from(ordersByDate.entries())
                .map(([date, stats]) => ({
                date,
                orderCount: stats.count,
                revenue: stats.revenue,
            }))
                .sort((a, b) => a.date.localeCompare(b.date));
        }
        catch (error) {
            logger_1.logger.error('Error getting orders by date:', error);
            throw new errorHandler_1.AppError('Failed to get orders by date', 500, 'ORDERS_BY_DATE_ERROR');
        }
    }
}
exports.OrdersService = OrdersService;
exports.ordersService = new OrdersService();
//# sourceMappingURL=orders.service.js.map