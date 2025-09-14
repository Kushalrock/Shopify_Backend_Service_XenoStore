import { prisma } from '../../db/client';
import { logger } from '../../utils/logger';
import { AppError } from '../../middleware/errorHandler';
import { createShopifyClient, ShopifyProduct } from '../../services/shopifyClient';
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';

/**
 * Product service for managing product operations
 */
export class ProductsService {
  /**
   * Sync products from Shopify
   */
  async syncFromShopify(tenant: NonNullable<AuthenticatedRequest['tenant']>): Promise<{
    totalFetched: number;
    created: number;
    updated: number;
    errors: number;
  }> {
    try {
      logger.info(`Starting product sync for tenant: ${tenant.name}`, { tenantId: tenant.id });

      const shopifyClient = createShopifyClient(tenant);
      const shopifyProducts = await shopifyClient.fetchProducts();

      let created = 0;
      let updated = 0;
      let errors = 0;

      // Process each product
      for (const shopifyProduct of shopifyProducts) {
        try {
          await this.upsertProduct(tenant.id, shopifyProduct);

          // Check if this was a new product or update
          const existingProduct = await prisma.product.findUnique({
            where: {
              tenantId_shopifyId: {
                tenantId: tenant.id,
                shopifyId: shopifyProduct.id.toString(),
              },
            },
          });

          if (existingProduct) {
            updated++;
          } else {
            created++;
          }
        } catch (error) {
          logger.error('Error processing product:', {
            tenantId: tenant.id,
            shopifyProductId: shopifyProduct.id,
            error: (error as Error).message,
          });
          errors++;
        }
      }

      const result = {
        totalFetched: shopifyProducts.length,
        created,
        updated,
        errors,
      };

      logger.info(`Product sync completed for tenant: ${tenant.name}`, {
        tenantId: tenant.id,
        ...result,
      });

      return result;
    } catch (error) {
      logger.error('Product sync failed:', {
        tenantId: tenant.id,
        error: (error as Error).message,
      });
      throw new AppError('Product sync failed', 500, 'PRODUCT_SYNC_ERROR');
    }
  }

  /**
   * Upsert product (create or update)
   */
  private async upsertProduct(tenantId: string, shopifyProduct: ShopifyProduct): Promise<void> {
    // Get the first variant's price and inventory as the main price/inventory
    const price =
      shopifyProduct.variants && shopifyProduct.variants.length > 0
        ? parseFloat(shopifyProduct.variants[0]?.price || '0')
        : 0;
    // Use inventory_quantity if available, else default to 0
    let inventory = 0;
    if (
      shopifyProduct.variants &&
      shopifyProduct.variants.length > 0 &&
      shopifyProduct.variants[0] !== undefined &&
      typeof shopifyProduct.variants[0].inventory_quantity === 'number'
    ) {
      inventory = shopifyProduct.variants[0].inventory_quantity;
    }

    await prisma.product.upsert({
      where: {
        tenantId_shopifyId: {
          tenantId,
          shopifyId: shopifyProduct.id.toString(),
        },
      },
      update: {
        title: shopifyProduct.title,
        price,
        inventory,
        updatedAt: new Date(),
      },
      create: {
        tenantId,
        shopifyId: shopifyProduct.id.toString(),
        title: shopifyProduct.title,
        price,
        inventory,
      },
    });
  }

  /**
   * Get products for a tenant
   */
  async getProducts(
    tenantId: string,
    options: {
      page?: number;
      limit?: number;
      search?: string;
      minPrice?: number;
      maxPrice?: number;
    } = {}
  ): Promise<{
    products: Array<{
      id: string;
      shopifyId: string;
      title: string;
      price: number;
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

      // Build search and filter conditions
      const whereConditions: any = {
        tenantId,
      };

      if (options.search) {
        whereConditions.title = {
          contains: options.search,
          mode: 'insensitive',
        };
      }

      if (options.minPrice !== undefined || options.maxPrice !== undefined) {
        whereConditions.price = {};
        if (options.minPrice !== undefined) {
          whereConditions.price.gte = options.minPrice;
        }
        if (options.maxPrice !== undefined) {
          whereConditions.price.lte = options.maxPrice;
        }
      }

      // Get products with pagination
      const [products, total] = await Promise.all([
        prisma.product.findMany({
          where: whereConditions,
          select: {
            id: true,
            shopifyId: true,
            title: true,
            price: true,
            inventory: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
          skip,
          take: limit,
        }),
        prisma.product.count({
          where: whereConditions,
        }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        products: products.map((product: { price: any; id: any; shopifyId: any; title: any; inventory: any; createdAt: any; updatedAt: any; }) => ({
          ...product,
          price: Number(product.price),
          inventory: Number(product.inventory),
        })),
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      logger.error('Error getting products:', error);
      throw new AppError('Failed to get products', 500, 'PRODUCTS_FETCH_ERROR');
    }
  }

  /**
   * Get product by ID
   */
  async getProductById(
    tenantId: string,
    productId: string
  ): Promise<{
    id: string;
    shopifyId: string;
    title: string;
    price: number;
    inventory: number;
    createdAt: Date;
    updatedAt: Date;
  }> {
    try {
      const product = await prisma.product.findFirst({
        where: {
          id: productId,
          tenantId,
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

      if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }

      return {
        ...product,
        price: Number(product.price),
        inventory: Number(product.inventory),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('Error getting product:', error);
      throw new AppError('Failed to get product', 500, 'PRODUCT_FETCH_ERROR');
    }
  }

  /**
   * Get product statistics for a tenant
   */
  async getProductStats(tenantId: string): Promise<{
    totalProducts: number;
    averagePrice: number;
    minPrice: number;
    maxPrice: number;
    recentProducts: number; // Last 30 days
  }> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [totalProducts, priceStats, recentProducts] = await Promise.all([
        prisma.product.count({
          where: { tenantId },
        }),
        prisma.product.aggregate({
          where: { tenantId },
          _avg: { price: true },
          _min: { price: true },
          _max: { price: true },
        }),
        prisma.product.count({
          where: {
            tenantId,
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
      ]);

      return {
        totalProducts,
        averagePrice: Number(priceStats._avg.price || 0),
        minPrice: Number(priceStats._min.price || 0),
        maxPrice: Number(priceStats._max.price || 0),
        recentProducts,
      };
    } catch (error) {
      logger.error('Error getting product stats:', error);
      throw new AppError('Failed to get product statistics', 500, 'PRODUCT_STATS_ERROR');
    }
  }
}

// Export singleton instance
export const productsService = new ProductsService();
