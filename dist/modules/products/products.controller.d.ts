import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/tenantMiddleware';
export declare class ProductsController {
    syncProducts: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getProducts: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getProductById: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getProductStats: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
}
export declare const productsController: ProductsController;
//# sourceMappingURL=products.controller.d.ts.map