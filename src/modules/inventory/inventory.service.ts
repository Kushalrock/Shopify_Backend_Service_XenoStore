import { prisma } from '../../db/client';

export const inventoryService = {
  async getInventorySnapshot(tenantId: string) {
    return prisma.product.findMany({
      where: { tenantId },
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
  },

  async getLowInventory(tenantId: string, threshold: number) {
    return prisma.product.findMany({
      where: {
        tenantId,
        inventory: { lt: threshold },
      },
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
  },
};
