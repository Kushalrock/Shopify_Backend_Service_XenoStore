import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';
export declare class OrdersService {
    syncFromShopify(tenant: NonNullable<AuthenticatedRequest['tenant']>): Promise<{
        totalFetched: number;
        created: number;
        updated: number;
        errors: number;
    }>;
    private upsertOrder;
    getOrders(tenantId: string, options?: {
        page?: number;
        limit?: number;
        from?: string;
        to?: string;
        customerId?: string;
    }): Promise<{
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
        }>;
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getOrderById(tenantId: string, orderId: string): Promise<{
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
    }>;
    getOrderStats(tenantId: string): Promise<{
        totalOrders: number;
        totalRevenue: number;
        averageOrderValue: number;
        recentOrders: number;
        recentRevenue: number;
    }>;
    getOrdersByDate(tenantId: string, from: string, to: string): Promise<Array<{
        date: string;
        orderCount: number;
        revenue: number;
    }>>;
}
export declare const ordersService: OrdersService;
//# sourceMappingURL=orders.service.d.ts.map