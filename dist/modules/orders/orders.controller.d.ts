import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';
export declare class OrdersController {
    syncOrders: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getOrders: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getOrderById: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getOrderStats: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getOrdersByDate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
}
export declare const ordersController: OrdersController;
//# sourceMappingURL=orders.controller.d.ts.map