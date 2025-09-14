import { AuthenticatedRequest } from '../middleware/tenantMiddleware';
export interface ShopifyCustomer {
    id: number;
    email?: string;
    first_name?: string;
    last_name?: string;
    created_at: string;
    updated_at: string;
}
export interface ShopifyProduct {
    id: number;
    title: string;
    variants: Array<{
        id: number;
        price: string;
    }>;
    created_at: string;
    updated_at: string;
}
export interface ShopifyOrder {
    id: number;
    customer?: {
        id: number;
        email?: string;
        first_name?: string;
        last_name?: string;
    };
    total_price: string;
    currency: string;
    created_at: string;
    updated_at: string;
}
export interface ShopifyApiResponse<T> {
    customers?: T[];
    products?: T[];
    orders?: T[];
}
export declare class ShopifyClient {
    private client;
    private tenant;
    constructor(tenant: AuthenticatedRequest['tenant']);
    private withRetry;
    fetchCustomers(limit?: number): Promise<ShopifyCustomer[]>;
    fetchProducts(limit?: number): Promise<ShopifyProduct[]>;
    fetchOrders(limit?: number, created_at_min?: string, created_at_max?: string): Promise<ShopifyOrder[]>;
    testConnection(): Promise<boolean>;
}
export declare const createShopifyClient: (tenant: AuthenticatedRequest["tenant"]) => ShopifyClient;
//# sourceMappingURL=shopifyClient.d.ts.map