import { Response } from 'express';
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        message: string;
        code?: string;
        details?: any;
    };
    meta?: {
        timestamp: string;
        requestId?: string;
    };
}
export declare const sendSuccess: <T>(res: Response, data: T, statusCode?: number, meta?: Partial<ApiResponse["meta"]>) => void;
export declare const sendError: (res: Response, message: string, statusCode?: number, code?: string, details?: any) => void;
export declare const sendValidationError: (res: Response, message: string, details?: any) => void;
export declare const sendNotFound: (res: Response, message?: string) => void;
export declare const sendUnauthorized: (res: Response, message?: string) => void;
export declare const sendForbidden: (res: Response, message?: string) => void;
export declare const sendInternalError: (res: Response, message?: string) => void;
//# sourceMappingURL=responses.d.ts.map