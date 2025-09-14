"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metricsController = exports.MetricsController = void 0;
const zod_1 = require("zod");
const metrics_service_1 = require("./metrics.service");
const responses_1 = require("../../utils/responses");
const getTopCustomersQuerySchema = zod_1.z.object({
    limit: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : 5)),
});
const getOrdersByDateQuerySchema = zod_1.z.object({
    from: zod_1.z.string().min(1, 'From date is required'),
    to: zod_1.z.string().min(1, 'To date is required'),
});
const getTrendsQuerySchema = zod_1.z.object({
    months: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : 12)),
});
class MetricsController {
    getTenantSummary = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const summary = await metrics_service_1.metricsService.getTenantSummary(tenant.id);
            (0, responses_1.sendSuccess)(res, {
                tenantId: tenant.id,
                tenantName: tenant.name,
                ...summary,
            });
        }
        catch (error) {
            next(error);
        }
    };
    getTopCustomers = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const query = getTopCustomersQuerySchema.parse(req.query);
            const topCustomers = await metrics_service_1.metricsService.getTopCustomers(tenant.id, query.limit);
            (0, responses_1.sendSuccess)(res, {
                tenantId: tenant.id,
                tenantName: tenant.name,
                limit: query.limit,
                customers: topCustomers,
            });
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                (0, responses_1.sendValidationError)(res, 'Invalid query parameters', error.issues);
                return;
            }
            next(error);
        }
    };
    getOrdersByDate = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const query = getOrdersByDateQuerySchema.parse(req.query);
            const orders = await metrics_service_1.metricsService.getOrdersByDate(tenant.id, query.from, query.to);
            (0, responses_1.sendSuccess)(res, {
                tenantId: tenant.id,
                tenantName: tenant.name,
                from: query.from,
                to: query.to,
                orders,
            });
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                (0, responses_1.sendValidationError)(res, 'Invalid query parameters', error.issues);
                return;
            }
            next(error);
        }
    };
    getRevenueTrends = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const query = getTrendsQuerySchema.parse(req.query);
            const trends = await metrics_service_1.metricsService.getRevenueTrends(tenant.id, query.months);
            (0, responses_1.sendSuccess)(res, {
                tenantId: tenant.id,
                tenantName: tenant.name,
                months: query.months,
                trends,
            });
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                (0, responses_1.sendValidationError)(res, 'Invalid query parameters', error.issues);
                return;
            }
            next(error);
        }
    };
    getCustomerAcquisitionTrends = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const query = getTrendsQuerySchema.parse(req.query);
            const trends = await metrics_service_1.metricsService.getCustomerAcquisitionTrends(tenant.id, query.months);
            (0, responses_1.sendSuccess)(res, {
                tenantId: tenant.id,
                tenantName: tenant.name,
                months: query.months,
                trends,
            });
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                (0, responses_1.sendValidationError)(res, 'Invalid query parameters', error.issues);
                return;
            }
            next(error);
        }
    };
}
exports.MetricsController = MetricsController;
exports.metricsController = new MetricsController();
//# sourceMappingURL=metrics.controller.js.map