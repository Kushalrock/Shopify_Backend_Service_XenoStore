import { Request, Response, NextFunction } from 'express';
export declare class TenantController {
    createTenant: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getTenantById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getAllTenants: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
    updateTenant: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    deleteTenant: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    testConnection: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
export declare const tenantController: TenantController;
//# sourceMappingURL=tenant.controller.d.ts.map