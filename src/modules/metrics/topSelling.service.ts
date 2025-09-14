import { prisma } from '../../db/client';

export const topSellingService = {
  async getTopSellingProducts(tenantId: string, limit: number = 5) {
    // Aggregate order items by productId for the tenant
    const topProducts = await prisma.orderItem.groupBy({
      by: ['productId'],
      where: {
        order: { tenantId },
      },
      _sum: {
        quantity: true,
        price: true,
      },
      orderBy: {
        _sum: { quantity: 'desc' },
      },
      take: limit,
    });

    // Fetch product details for these productIds
    const productIds = topProducts.map(p => p.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        shopifyId: true,
        title: true,
        price: true,
        inventory: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Merge product info with sales data
    return topProducts.map(tp => {
      const product = products.find(p => p.id === tp.productId);
      return {
        productId: tp.productId,
        quantitySold: tp._sum.quantity || 0,
        totalRevenue: tp._sum.price || 0,
        product,
      };
    });
  },
};
