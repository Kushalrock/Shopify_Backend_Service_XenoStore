import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';
export declare class ProductsService {
    syncFromShopify(tenant: NonNullable<AuthenticatedRequest['tenant']>): Promise<{
        totalFetched: number;
        created: number;
        updated: number;
        errors: number;
    }>;
    private upsertProduct;
    getProducts(tenantId: string, options?: {
        page?: number;
        limit?: number;
        search?: string;
        minPrice?: number;
        maxPrice?: number;
    }): Promise<{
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
    }>;
    getProductById(tenantId: string, productId: string): Promise<{
        id: string;
        shopifyId: string;
        title: string;
        price: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getProductStats(tenantId: string): Promise<{
        totalProducts: number;
        averagePrice: number;
        minPrice: number;
        maxPrice: number;
        recentProducts: number;
    }>;
}
export declare const productsService: ProductsService;
//# sourceMappingURL=products.service.d.ts.map