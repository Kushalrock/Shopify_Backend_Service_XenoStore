import { prisma } from '../../db/client';
import { logger } from '../../utils/logger';
import { AppError } from '../../middleware/errorHandler';
// Remove unused import

/**
 * Metrics service for analytics and reporting
 */
export class MetricsService {
  /**
   * Get tenant summary metrics
   */
  async getTenantSummary(tenantId: string): Promise<{
    totalCustomers: number;
    totalOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    totalProducts: number;
  }> {
    try {
      const [totalCustomers, totalOrders, totalRevenue, averageOrderValue, totalProducts] = await Promise.all([
        prisma.customer.count({
          where: { tenantId },
        }),
        prisma.order.count({
          where: { tenantId },
        }),
        prisma.order.aggregate({
          where: { tenantId },
          _sum: { totalPrice: true },
        }),
        prisma.order.aggregate({
          where: { tenantId },
          _avg: { totalPrice: true },
        }),
        prisma.product.count({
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
    } catch (error) {
      logger.error('Error getting tenant summary:', error);
      throw new AppError('Failed to get tenant summary', 500, 'METRICS_SUMMARY_ERROR');
    }
  }

  /**
   * Get top customers by total spent
   */
  async getTopCustomers(
    tenantId: string,
    limit: number = 5
  ): Promise<
    Array<{
      customerId: string;
      firstName: string | null;
      lastName: string | null;
      email: string | null;
      totalSpent: number;
      orderCount: number;
    }>
  > {
    try {
      const topCustomers = await prisma.customer.findMany({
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

      // Calculate total spent and order count for each customer
      const customersWithStats = topCustomers
        .map((customer: { orders: any[]; id: any; firstName: any; lastName: any; email: any; }) => {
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
        .sort((a: { totalSpent: number; }, b: { totalSpent: number; }) => b.totalSpent - a.totalSpent)
        .slice(0, limit);

      return customersWithStats;
    } catch (error) {
      logger.error('Error getting top customers:', error);
      throw new AppError('Failed to get top customers', 500, 'METRICS_TOP_CUSTOMERS_ERROR');
    }
  }

  /**
   * Get orders grouped by date
   */
  async getOrdersByDate(
    tenantId: string,
    from: string,
    to: string
  ): Promise<
    Array<{
      date: string;
      orderCount: number;
      revenue: number;
    }>
  > {
    try {
      const orders = await prisma.order.findMany({
        where: {
          tenantId,
          createdAt: {
            gte: new Date(from),
            lte: new Date(new Date(to).setHours(23, 59, 59, 999)),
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

      logger.info(orders);

      // Group orders by date
      const ordersByDate = new Map<string, { count: number; revenue: number }>();

      orders.forEach((order: { createdAt: { toISOString: () => string; }; totalPrice: any; }) => {
        const date = order.createdAt.toISOString().split('T')[0];
        if (date) {
          const existing = ordersByDate.get(date) || { count: 0, revenue: 0 };
          ordersByDate.set(date, {
            count: existing.count + 1,
            revenue: existing.revenue + Number(order.totalPrice),
          });
        }
      });

      // Convert to array and sort by date
      return Array.from(ordersByDate.entries())
        .map(([date, stats]) => ({
          date,
          orderCount: stats.count,
          revenue: stats.revenue,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));
    } catch (error) {
      logger.error('Error getting orders by date:', error);
      throw new AppError('Failed to get orders by date', 500, 'METRICS_ORDERS_BY_DATE_ERROR');
    }
  }

  /**
   * Get revenue trends (monthly)
   */
  async getRevenueTrends(
    tenantId: string,
    months: number = 12
  ): Promise<
    Array<{
      month: string;
      revenue: number;
      orderCount: number;
    }>
  > {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - months);

      const orders = await prisma.order.findMany({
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

      // Group orders by month
      const ordersByMonth = new Map<string, { count: number; revenue: number }>();

      orders.forEach((order: { createdAt: { toISOString: () => string; }; totalPrice: any; }) => {
        const month = order.createdAt.toISOString().substring(0, 7); // YYYY-MM
        const existing = ordersByMonth.get(month) || { count: 0, revenue: 0 };
        ordersByMonth.set(month, {
          count: existing.count + 1,
          revenue: existing.revenue + Number(order.totalPrice),
        });
      });

      // Fill in missing months with zero values
      const result: Array<{ month: string; revenue: number; orderCount: number }> = [];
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
    } catch (error) {
      logger.error('Error getting revenue trends:', error);
      throw new AppError('Failed to get revenue trends', 500, 'METRICS_REVENUE_TRENDS_ERROR');
    }
  }

  /**
   * Get customer acquisition trends
   */
  async getCustomerAcquisitionTrends(
    tenantId: string,
    months: number = 12
  ): Promise<
    Array<{
      month: string;
      newCustomers: number;
    }>
  > {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - months);

      const customers = await prisma.customer.findMany({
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

      // Group customers by month
      const customersByMonth = new Map<string, number>();

      customers.forEach((customer: { createdAt: { toISOString: () => string; }; }) => {
        const month = customer.createdAt.toISOString().substring(0, 7); // YYYY-MM
        customersByMonth.set(month, (customersByMonth.get(month) || 0) + 1);
      });

      // Fill in missing months with zero values
      const result: Array<{ month: string; newCustomers: number }> = [];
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
    } catch (error) {
      logger.error('Error getting customer acquisition trends:', error);
      throw new AppError('Failed to get customer acquisition trends', 500, 'METRICS_CUSTOMER_TRENDS_ERROR');
    }
  }
}

// Export singleton instance
export const metricsService = new MetricsService();
