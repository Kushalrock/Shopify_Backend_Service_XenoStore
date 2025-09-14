import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';
export declare class MetricsController {
    getTenantSummary: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getTopCustomers: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getOrdersByDate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getRevenueTrends: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getCustomerAcquisitionTrends: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
}
export declare const metricsController: MetricsController;
//# sourceMappingURL=metrics.controller.d.ts.map