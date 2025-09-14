import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';
export declare class CustomersService {
    syncFromShopify(tenant: NonNullable<AuthenticatedRequest['tenant']>): Promise<{
        totalFetched: number;
        created: number;
        updated: number;
        errors: number;
    }>;
    private upsertCustomer;
    getCustomers(tenantId: string, options?: {
        page?: number;
        limit?: number;
        search?: string;
    }): Promise<{
        customers: Array<{
            id: string;
            shopifyId: string;
            firstName: string | null;
            lastName: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
        }>;
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getCustomerById(tenantId: string, customerId: string): Promise<{
        id: string;
        shopifyId: string;
        firstName: string | null;
        lastName: string | null;
        email: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getCustomerStats(tenantId: string): Promise<{
        totalCustomers: number;
        customersWithEmail: number;
        customersWithoutEmail: number;
        recentCustomers: number;
    }>;
}
export declare const customersService: CustomersService;
//# sourceMappingURL=customers.service.d.ts.map