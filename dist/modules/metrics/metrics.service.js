"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metricsService = exports.MetricsService = void 0;
const client_1 = require("../../db/client");
const logger_1 = require("../../utils/logger");
const errorHandler_1 = require("../../middleware/errorHandler");
class MetricsService {
    async getTenantSummary(tenantId) {
        try {
            const [totalCustomers, totalOrders, totalRevenue, averageOrderValue, totalProducts] = await Promise.all([
                client_1.prisma.customer.count({
                    where: { tenantId },
                }),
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
                client_1.prisma.product.count({
                    where: { tenantId },
                }),
            ]);
            return {
                totalCustomers,
                totalOrders,
                totalRevenue: Number(totalRevenue._sum.totalPrice || 0),
                averageOrderValue: Number(averageOrderValue._avg.totalPrice || 0),
                totalProducts,
            };
        }
        catch (error) {
            logger_1.logger.error('Error getting tenant summary:', error);
            throw new errorHandler_1.AppError('Failed to get tenant summary', 500, 'METRICS_SUMMARY_ERROR');
        }
    }
    async getTopCustomers(tenantId, limit = 5) {
        try {
            const topCustomers = await client_1.prisma.customer.findMany({
                where: { tenantId },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    orders: {
                        select: {
                            totalPrice: true,
                        },
                    },
                },
                take: limit,
            });
            const customersWithStats = topCustomers
                .map((customer) => {
                const totalSpent = customer.orders.reduce((sum, order) => sum + Number(order.totalPrice), 0);
                const orderCount = customer.orders.length;
                return {
                    customerId: customer.id,
                    firstName: customer.firstName,
                    lastName: customer.lastName,
                    email: customer.email,
                    totalSpent,
                    orderCount,
                };
            })
                .sort((a, b) => b.totalSpent - a.totalSpent)
                .slice(0, limit);
            return customersWithStats;
        }
        catch (error) {
            logger_1.logger.error('Error getting top customers:', error);
            throw new errorHandler_1.AppError('Failed to get top customers', 500, 'METRICS_TOP_CUSTOMERS_ERROR');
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
            throw new errorHandler_1.AppError('Failed to get orders by date', 500, 'METRICS_ORDERS_BY_DATE_ERROR');
        }
    }
    async getRevenueTrends(tenantId, months = 12) {
        try {
            const endDate = new Date();
            const startDate = new Date();
            startDate.setMonth(startDate.getMonth() - months);
            const orders = await client_1.prisma.order.findMany({
                where: {
                    tenantId,
                    createdAt: {
                        gte: startDate,
                        lte: endDate,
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
            const ordersByMonth = new Map();
            orders.forEach((order) => {
                const month = order.createdAt.toISOString().substring(0, 7);
                const existing = ordersByMonth.get(month) || { count: 0, revenue: 0 };
                ordersByMonth.set(month, {
                    count: existing.count + 1,
                    revenue: existing.revenue + Number(order.totalPrice),
                });
            });
            const result = [];
            const currentDate = new Date(startDate);
            while (currentDate <= endDate) {
                const month = currentDate.toISOString().substring(0, 7);
                const stats = ordersByMonth.get(month) || { count: 0, revenue: 0 };
                result.push({
                    month,
                    revenue: stats.revenue,
                    orderCount: stats.count,
                });
                currentDate.setMonth(currentDate.getMonth() + 1);
            }
            return result;
        }
        catch (error) {
            logger_1.logger.error('Error getting revenue trends:', error);
            throw new errorHandler_1.AppError('Failed to get revenue trends', 500, 'METRICS_REVENUE_TRENDS_ERROR');
        }
    }
    async getCustomerAcquisitionTrends(tenantId, months = 12) {
        try {
            const endDate = new Date();
            const startDate = new Date();
            startDate.setMonth(startDate.getMonth() - months);
            const customers = await client_1.prisma.customer.findMany({
                where: {
                    tenantId,
                    createdAt: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                select: {
                    createdAt: true,
                },
                orderBy: {
                    createdAt: 'asc',
                },
            });
            const customersByMonth = new Map();
            customers.forEach((customer) => {
                const month = customer.createdAt.toISOString().substring(0, 7);
                customersByMonth.set(month, (customersByMonth.get(month) || 0) + 1);
            });
            const result = [];
            const currentDate = new Date(startDate);
            while (currentDate <= endDate) {
                const month = currentDate.toISOString().substring(0, 7);
                const count = customersByMonth.get(month) || 0;
                result.push({
                    month,
                    newCustomers: count,
                });
                currentDate.setMonth(currentDate.getMonth() + 1);
            }
            return result;
        }
        catch (error) {
            logger_1.logger.error('Error getting customer acquisition trends:', error);
            throw new errorHandler_1.AppError('Failed to get customer acquisition trends', 500, 'METRICS_CUSTOMER_TRENDS_ERROR');
        }
    }
}
exports.MetricsService = MetricsService;
exports.metricsService = new MetricsService();
//# sourceMappingURL=metrics.service.js.map