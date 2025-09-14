import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';
export declare class TenantService {
    createTenant(data: {
        name: string;
        shopUrl: string;
        accessToken: string;
        apiKey?: string;
    }): Promise<{
        id: string;
        name: string;
        shopUrl: string;
        apiKey: string;
        createdAt: Date;
    }>;
    getTenantById(tenantId: string): Promise<{
        id: string;
        name: string;
        shopUrl: string;
        apiKey: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getAllTenants(): Promise<Array<{
        id: string;
        name: string;
        shopUrl: string;
        apiKey: string;
        createdAt: Date;
        updatedAt: Date;
    }>>;
    updateTenant(tenantId: string, data: {
        name?: string;
        shopUrl?: string;
        accessToken?: string;
    }): Promise<{
        id: string;
        name: string;
        shopUrl: string;
        apiKey: string;
        updatedAt: Date;
    }>;
    deleteTenant(tenantId: string): Promise<void>;
    private generateApiKey;
    testTenantConnection(tenant: AuthenticatedRequest['tenant']): Promise<boolean>;
}
export declare const tenantService: TenantService;
//# sourceMappingURL=tenant.service.d.ts.map