import { prisma } from '../../db/client';
import { logger } from '../../utils/logger';
import { AppError } from '../../middleware/errorHandler';
import { createShopifyClient, ShopifyOrder } from '../../services/shopifyClient';
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';

/**
 * Order service for managing order operations
 */
export class OrdersService {
  /**
   * Sync orders from Shopify
   */
  async syncFromShopify(tenant: NonNullable<AuthenticatedRequest['tenant']>): Promise<{
    totalFetched: number;
    created: number;
    updated: number;
    errors: number;
  }> {
    try {
      logger.info(`Starting order sync for tenant: ${tenant.name}`, { tenantId: tenant.id });

      const shopifyClient = createShopifyClient(tenant);
      const shopifyOrders = await shopifyClient.fetchOrders();

      let created = 0;
      let updated = 0;
      let errors = 0;

      // Process each order
      for (const shopifyOrder of shopifyOrders) {
        try {
          await this.upsertOrder(tenant.id, shopifyOrder);

          // Check if this was a new order or update
          const existingOrder = await prisma.order.findUnique({
            where: {
              tenantId_shopifyId: {
                tenantId: tenant.id,
                shopifyId: shopifyOrder.id.toString(),
              },
            },
          });

          if (existingOrder) {
            updated++;
          } else {
            created++;
          }
        } catch (error) {
          logger.error('Error processing order:', {
            tenantId: tenant.id,
            shopifyOrderId: shopifyOrder.id,
            error: (error as Error).message,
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

      logger.info(`Order sync completed for tenant: ${tenant.name}`, {
        tenantId: tenant.id,
        ...result,
      });

      return result;
    } catch (error) {
      logger.error('Order sync failed:', {
        tenantId: tenant.id,
        error: (error as Error).message,
      });
      throw new AppError('Order sync failed', 500, 'ORDER_SYNC_ERROR');
    }
  }

  /**
   * Upsert order (create or update)
   */
  private async upsertOrder(tenantId: string, shopifyOrder: ShopifyOrder): Promise<void> {
    // Find customer if exists
    let customerId: string | null = null;
    if (shopifyOrder.customer) {
      const customer = await prisma.customer.findUnique({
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

    // Upsert the order
    const order = await prisma.order.upsert({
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

    // Sync order line items as OrderItem records
    if (Array.isArray(shopifyOrder.line_items)) {
      for (const item of shopifyOrder.line_items) {
        // Find the product by tenantId and shopifyId
        const product = await prisma.product.findUnique({
          where: {
            tenantId_shopifyId: {
              tenantId,
              shopifyId: item.product_id?.toString() || '',
            },
          },
          select: { id: true },
        });
        if (!product) continue;

        // Upsert OrderItem
        await prisma.orderItem.upsert({
          where: {
            orderId_productId: {
              orderId: order.id,
              productId: product.id,
            },
          },
          update: {
            quantity: item.quantity,
            price: parseFloat(item.price),
          },
          create: {
            orderId: order.id,
            productId: product.id,
            quantity: item.quantity,
            price: parseFloat(item.price),
          },
        });
      }
    }
  }

  /**
   * Get orders for a tenant
   */
  async getOrders(
    tenantId: string,
    options: {
      page?: number;
      limit?: number;
      from?: string;
      to?: string;
      customerId?: string;
    } = {}
  ): Promise<{
    orders: Array<{
      id: string;
      shopifyId: string;
      customerId: string | null;
      totalPrice: number;
      currency: string;
      createdAt: Date;
      updatedAt: Date;
      customer?: {
        id: string;
        firstName: string | null;
        lastName: string | null;
        email: string | null;
      } | null;
      orderItems: Array<{
        id: string;
        quantity: number;
        price: number;
        product: {
          id: string;
          shopifyId: string;
          title: string;
          price: number;
          inventory: number;
        } | null;
      }>;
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

      // Build filter conditions
      const whereConditions: any = {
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

      // Get orders with pagination
      const [orders, total] = await Promise.all([
        prisma.order.findMany({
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
            orderItems: {
              select: {
                id: true,
                quantity: true,
                price: true,
                product: {
                  select: {
                    id: true,
                    shopifyId: true,
                    title: true,
                    price: true,
                    inventory: true,
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          skip,
          take: limit,
        }),
        prisma.order.count({
          where: whereConditions,
        }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        orders: orders.map((order: any) => ({
          ...order,
          totalPrice: Number(order.totalPrice),
          orderItems: order.orderItems.map((item: any) => ({
            ...item,
            price: Number(item.price),
            product: item.product ? {
              ...item.product,
              price: Number(item.product.price),
              inventory: Number(item.product.inventory),
            } : null,
          })),
        })),
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      logger.error('Error getting orders:', error);
      throw new AppError('Failed to get orders', 500, 'ORDERS_FETCH_ERROR');
    }
  }

  /**
   * Get order by ID
   */
  async getOrderById(
    tenantId: string,
    orderId: string
  ): Promise<{
    id: string;
    shopifyId: string;
    customerId: string | null;
    totalPrice: number;
    currency: string;
    createdAt: Date;
    updatedAt: Date;
    customer?: {
      id: string;
      firstName: string | null;
      lastName: string | null;
      email: string | null;
    } | null;
    orderItems: Array<{
      id: string;
      quantity: number;
      price: number;
      product: {
        id: string;
        shopifyId: string;
        title: string;
        price: number;
        inventory: number;
      } | null;
    }>;
  }> {
    try {
      const order = await prisma.order.findFirst({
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
          orderItems: {
            select: {
              id: true,
              quantity: true,
              price: true,
              product: {
                select: {
                  id: true,
                  shopifyId: true,
                  title: true,
                  price: true,
                  inventory: true,
                },
              },
            },
          },
        },
      });

      if (!order) {
        throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
      }

      return {
        ...order,
        totalPrice: Number(order.totalPrice),
        orderItems: order.orderItems.map((item: any) => ({
          ...item,
          price: Number(item.price),
          product: item.product ? {
            ...item.product,
            price: Number(item.product.price),
            inventory: Number(item.product.inventory),
          } : null,
        })),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('Error getting order:', error);
      throw new AppError('Failed to get order', 500, 'ORDER_FETCH_ERROR');
    }
  }

  /**
   * Get order statistics for a tenant
   */
  async getOrderStats(tenantId: string): Promise<{
    totalOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    recentOrders: number; // Last 30 days
    recentRevenue: number; // Last 30 days
  }> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [totalOrders, totalRevenue, averageOrderValue, recentOrders, recentRevenue] = await Promise.all([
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
        prisma.order.count({
          where: {
            tenantId,
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
        prisma.order.aggregate({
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
    } catch (error) {
      logger.error('Error getting order stats:', error);
      throw new AppError('Failed to get order statistics', 500, 'ORDER_STATS_ERROR');
    }
  }

  /**
   * Get orders grouped by date for analytics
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
      throw new AppError('Failed to get orders by date', 500, 'ORDERS_BY_DATE_ERROR');
    }
  }
}

// Export singleton instance
export const ordersService = new OrdersService();
