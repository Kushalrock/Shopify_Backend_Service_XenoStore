"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalTenantMiddleware = exports.tenantMiddleware = void 0;
const client_1 = require("../db/client");
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
const errorHandler_1 = require("./errorHandler");
const tenantMiddleware = async (req, _res, next) => {
    logger_1.logger.info(req);
    try {
        const { tenantId } = req.params;
        console.log('Tenant ID:', tenantId);
        const apiKey = req.headers['x-api-key'];
        const adminKey = req.headers['x-admin-key'];
        if (!tenantId) {
            throw new errorHandler_1.AppError('Tenant ID is required', 400, 'MISSING_TENANT_ID');
        }
        if (adminKey && env_1.config.ADMIN_API_KEY && adminKey === env_1.config.ADMIN_API_KEY) {
            logger_1.logger.info('Admin access granted for tenant:', tenantId);
            const tenant = await client_1.prisma.tenant.findUnique({
                where: { id: tenantId },
                select: {
                    id: true,
                    name: true,
                    shopUrl: true,
                    apiKey: true,
                    accessToken: true,
                },
            });
            if (!tenant) {
                throw new errorHandler_1.AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
            }
            req.tenant = tenant;
            return next();
        }
        if (!apiKey) {
            throw new errorHandler_1.AppError('API key is required', 401, 'MISSING_API_KEY');
        }
        const tenant = await client_1.prisma.tenant.findUnique({
            where: { id: tenantId },
            select: {
                id: true,
                name: true,
                shopUrl: true,
                apiKey: true,
                accessToken: true,
            },
        });
        if (!tenant) {
            throw new errorHandler_1.AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
        }
        if (tenant.apiKey !== apiKey) {
            throw new errorHandler_1.AppError('Invalid API key', 401, 'INVALID_API_KEY');
        }
        req.tenant = tenant;
        logger_1.logger.debug('Tenant access granted:', {
            tenantId: tenant.id,
            tenantName: tenant.name,
        });
        next();
    }
    catch (error) {
        if (error instanceof errorHandler_1.AppError) {
            return next(error);
        }
        logger_1.logger.error('Tenant middleware error:', error);
        next(new errorHandler_1.AppError('Tenant validation failed', 500, 'TENANT_VALIDATION_ERROR'));
    }
};
exports.tenantMiddleware = tenantMiddleware;
const optionalTenantMiddleware = async (req, res, next) => {
    try {
        const tenantId = req.params['tenantId'];
        const apiKey = req.headers['x-api-key'];
        if (tenantId && apiKey) {
            return (0, exports.tenantMiddleware)(req, res, next);
        }
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.optionalTenantMiddleware = optionalTenantMiddleware;
//# sourceMappingURL=tenantMiddleware.js.map