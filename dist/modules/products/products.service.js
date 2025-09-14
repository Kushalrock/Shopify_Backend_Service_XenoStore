"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productsService = exports.ProductsService = void 0;
const client_1 = require("../../db/client");
const logger_1 = require("../../utils/logger");
const errorHandler_1 = require("../../middleware/errorHandler");
const shopifyClient_1 = require("../../services/shopifyClient");
class ProductsService {
    async syncFromShopify(tenant) {
        try {
            logger_1.logger.info(`Starting product sync for tenant: ${tenant.name}`, { tenantId: tenant.id });
            const shopifyClient = (0, shopifyClient_1.createShopifyClient)(tenant);
            const shopifyProducts = await shopifyClient.fetchProducts();
            let created = 0;
            let updated = 0;
            let errors = 0;
            for (const shopifyProduct of shopifyProducts) {
                try {
                    await this.upsertProduct(tenant.id, shopifyProduct);
                    const existingProduct = await client_1.prisma.product.findUnique({
                        where: {
                            tenantId_shopifyId: {
                                tenantId: tenant.id,
                                shopifyId: shopifyProduct.id.toString(),
                            },
                        },
                    });
                    if (existingProduct) {
                        updated++;
                    }
                    else {
                        created++;
                    }
                }
                catch (error) {
                    logger_1.logger.error('Error processing product:', {
                        tenantId: tenant.id,
                        shopifyProductId: shopifyProduct.id,
                        error: error.message,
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
            logger_1.logger.info(`Product sync completed for tenant: ${tenant.name}`, {
                tenantId: tenant.id,
                ...result,
            });
            return result;
        }
        catch (error) {
            logger_1.logger.error('Product sync failed:', {
                tenantId: tenant.id,
                error: error.message,
            });
            throw new errorHandler_1.AppError('Product sync failed', 500, 'PRODUCT_SYNC_ERROR');
        }
    }
    async upsertProduct(tenantId, shopifyProduct) {
        const price = shopifyProduct.variants && shopifyProduct.variants.length > 0
            ? parseFloat(shopifyProduct.variants[0]?.price || '0')
            : 0;
        await client_1.prisma.product.upsert({
            where: {
                tenantId_shopifyId: {
                    tenantId,
                    shopifyId: shopifyProduct.id.toString(),
                },
            },
            update: {
                title: shopifyProduct.title,
                price,
                updatedAt: new Date(),
            },
            create: {
                tenantId,
                shopifyId: shopifyProduct.id.toString(),
                title: shopifyProduct.title,
                price,
            },
        });
    }
    async getProducts(tenantId, options = {}) {
        try {
            const page = options.page || 1;
            const limit = Math.min(options.limit || 20, 100);
            const skip = (page - 1) * limit;
            const whereConditions = {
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
            const [products, total] = await Promise.all([
                client_1.prisma.product.findMany({
                    where: whereConditions,
                    select: {
                        id: true,
                        shopifyId: true,
                        title: true,
                        price: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                    skip,
                    take: limit,
                }),
                client_1.prisma.product.count({
                    where: whereConditions,
                }),
            ]);
            const totalPages = Math.ceil(total / limit);
            return {
                products: products.map((product) => ({
                    ...product,
                    price: Number(product.price),
                })),
                total,
                page,
                limit,
                totalPages,
            };
        }
        catch (error) {
            logger_1.logger.error('Error getting products:', error);
            throw new errorHandler_1.AppError('Failed to get products', 500, 'PRODUCTS_FETCH_ERROR');
        }
    }
    async getProductById(tenantId, productId) {
        try {
            const product = await client_1.prisma.product.findFirst({
                where: {
                    id: productId,
                    tenantId,
                },
                select: {
                    id: true,
                    shopifyId: true,
                    title: true,
                    price: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            if (!product) {
                throw new errorHandler_1.AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
            }
            return {
                ...product,
                price: Number(product.price),
            };
        }
        catch (error) {
            if (error instanceof errorHandler_1.AppError) {
                throw error;
            }
            logger_1.logger.error('Error getting product:', error);
            throw new errorHandler_1.AppError('Failed to get product', 500, 'PRODUCT_FETCH_ERROR');
        }
    }
    async getProductStats(tenantId) {
        try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const [totalProducts, priceStats, recentProducts] = await Promise.all([
                client_1.prisma.product.count({
                    where: { tenantId },
                }),
                client_1.prisma.product.aggregate({
                    where: { tenantId },
                    _avg: { price: true },
                    _min: { price: true },
                    _max: { price: true },
                }),
                client_1.prisma.product.count({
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
        }
        catch (error) {
            logger_1.logger.error('Error getting product stats:', error);
            throw new errorHandler_1.AppError('Failed to get product statistics', 500, 'PRODUCT_STATS_ERROR');
        }
    }
}
exports.ProductsService = ProductsService;
exports.productsService = new ProductsService();
//# sourceMappingURL=products.service.js.map