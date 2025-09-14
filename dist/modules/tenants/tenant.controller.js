"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tenantController = exports.TenantController = void 0;
const zod_1 = require("zod");
const tenant_service_1 = require("./tenant.service");
const responses_1 = require("../../utils/responses");
const logger_1 = require("../../utils/logger");
const createTenantSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Name is required'),
    shopUrl: zod_1.z.string().url('Invalid shop URL format'),
    accessToken: zod_1.z.string().min(1, 'Access token is required'),
    apiKey: zod_1.z.string().optional(),
});
const updateTenantSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    shopUrl: zod_1.z.string().url('Invalid shop URL format').optional(),
    accessToken: zod_1.z.string().min(1).optional(),
});
class TenantController {
    createTenant = async (req, res, next) => {
        try {
            const validatedData = createTenantSchema.parse(req.body);
            const tenant = await tenant_service_1.tenantService.createTenant({
                name: validatedData.name,
                shopUrl: validatedData.shopUrl,
                accessToken: validatedData.accessToken,
                ...(validatedData.apiKey && { apiKey: validatedData.apiKey }),
            });
            const response = {
                ...tenant,
                apiKey: `${tenant.apiKey.substring(0, 8)}...`,
            };
            (0, responses_1.sendSuccess)(res, response, 201);
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                (0, responses_1.sendValidationError)(res, 'Validation failed', error.issues);
                return;
            }
            next(error);
        }
    };
    getTenantById = async (req, res, next) => {
        try {
            logger_1.logger.error(req);
            const tenantId = req.params["tenantId"];
            logger_1.logger.info(tenantId);
            if (!tenantId) {
                (0, responses_1.sendValidationError)(res, 'Tenant ID is required');
                return;
            }
            const tenant = await tenant_service_1.tenantService.getTenantById(tenantId);
            const response = {
                ...tenant,
                apiKey: `${tenant.apiKey.substring(0, 8)}...`,
            };
            (0, responses_1.sendSuccess)(res, response);
        }
        catch (error) {
            next(error);
        }
    };
    getAllTenants = async (_req, res, next) => {
        try {
            const tenants = await tenant_service_1.tenantService.getAllTenants();
            const response = tenants.map(tenant => ({
                ...tenant,
                apiKey: `${tenant.apiKey.substring(0, 8)}...`,
            }));
            (0, responses_1.sendSuccess)(res, response);
        }
        catch (error) {
            next(error);
        }
    };
    updateTenant = async (req, res, next) => {
        try {
            const { tenantId } = req.params;
            if (!tenantId) {
                (0, responses_1.sendValidationError)(res, 'Tenant ID is required');
                return;
            }
            const validatedData = updateTenantSchema.parse(req.body);
            if (Object.keys(validatedData).length === 0) {
                (0, responses_1.sendValidationError)(res, 'At least one field must be provided for update');
                return;
            }
            const tenant = await tenant_service_1.tenantService.updateTenant(tenantId, {
                ...(validatedData.name && { name: validatedData.name }),
                ...(validatedData.shopUrl && { shopUrl: validatedData.shopUrl }),
                ...(validatedData.accessToken && { accessToken: validatedData.accessToken }),
            });
            const response = {
                ...tenant,
                apiKey: `${tenant.apiKey.substring(0, 8)}...`,
            };
            (0, responses_1.sendSuccess)(res, response);
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                (0, responses_1.sendValidationError)(res, 'Validation failed', error.issues);
                return;
            }
            next(error);
        }
    };
    deleteTenant = async (req, res, next) => {
        try {
            const { tenantId } = req.params;
            if (!tenantId) {
                (0, responses_1.sendValidationError)(res, 'Tenant ID is required');
                return;
            }
            await tenant_service_1.tenantService.deleteTenant(tenantId);
            (0, responses_1.sendSuccess)(res, { message: 'Tenant deleted successfully' });
        }
        catch (error) {
            next(error);
        }
    };
    testConnection = async (req, res, next) => {
        try {
            const { tenantId } = req.params;
            if (!tenantId) {
                (0, responses_1.sendValidationError)(res, 'Tenant ID is required');
                return;
            }
            const tenant = await tenant_service_1.tenantService.getTenantById(tenantId);
            const isConnected = await tenant_service_1.tenantService.testTenantConnection(tenant);
            (0, responses_1.sendSuccess)(res, {
                tenantId: tenant.id,
                tenantName: tenant.name,
                isConnected,
                message: isConnected ? 'Connection successful' : 'Connection failed',
            });
        }
        catch (error) {
            next(error);
        }
    };
}
exports.TenantController = TenantController;
exports.tenantController = new TenantController();
//# sourceMappingURL=tenant.controller.js.map