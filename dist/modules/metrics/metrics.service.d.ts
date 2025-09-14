export declare class MetricsService {
    getTenantSummary(tenantId: string): Promise<{
        totalCustomers: number;
        totalOrders: number;
        totalRevenue: number;
        averageOrderValue: number;
        totalProducts: number;
    }>;
    getTopCustomers(tenantId: string, limit?: number): Promise<Array<{
        customerId: string;
        firstName: string | null;
        lastName: string | null;
        email: string | null;
        totalSpent: number;
        orderCount: number;
    }>>;
    getOrdersByDate(tenantId: string, from: string, to: string): Promise<Array<{
        date: string;
        orderCount: number;
        revenue: number;
    }>>;
    getRevenueTrends(tenantId: string, months?: number): Promise<Array<{
        month: string;
        revenue: number;
        orderCount: number;
    }>>;
    getCustomerAcquisitionTrends(tenantId: string, months?: number): Promise<Array<{
        month: string;
        newCustomers: number;
    }>>;
}
export declare const metricsService: MetricsService;
//# sourceMappingURL=metrics.service.d.ts.map