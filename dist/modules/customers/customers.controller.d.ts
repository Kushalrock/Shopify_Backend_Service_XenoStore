import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';
export declare class CustomersController {
    syncCustomers: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getCustomers: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getCustomerById: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getCustomerStats: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
}
export declare const customersController: CustomersController;
//# sourceMappingURL=customers.controller.d.ts.map