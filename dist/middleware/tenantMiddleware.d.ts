import { Request, Response, NextFunction } from 'express';
export interface AuthenticatedRequest extends Request {
    tenant?: {
        id: string;
        name: string;
        shopUrl: string;
        apiKey: string;
        accessToken: string;
    };
}
export declare const tenantMiddleware: (req: AuthenticatedRequest, _res: Response, next: NextFunction) => Promise<void>;
export declare const optionalTenantMiddleware: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=tenantMiddleware.d.ts.map