"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ordersController = exports.OrdersController = void 0;
const zod_1 = require("zod");
const orders_service_1 = require("./orders.service");
const responses_1 = require("../../utils/responses");
const getOrdersQuerySchema = zod_1.z.object({
    page: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : undefined)),
    limit: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : undefined)),
    from: zod_1.z.string().optional(),
    to: zod_1.z.string().optional(),
    customerId: zod_1.z.string().optional(),
});
const getOrdersByDateQuerySchema = zod_1.z.object({
    from: zod_1.z.string().min(1, 'From date is required'),
    to: zod_1.z.string().min(1, 'To date is required'),
});
class OrdersController {
    syncOrders = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const result = await orders_service_1.ordersService.syncFromShopify(tenant);
            (0, responses_1.sendSuccess)(res, {
                message: 'Order sync completed',
                tenantId: tenant.id,
                tenantName: tenant.name,
                ...result,
            });
        }
        catch (error) {
            next(error);
        }
    };
    getOrders = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const query = getOrdersQuerySchema.parse(req.query);
            const result = await orders_service_1.ordersService.getOrders(tenant.id, {
                ...(query.page && { page: query.page }),
                ...(query.limit && { limit: query.limit }),
                ...(query.from && { from: query.from }),
                ...(query.to && { to: query.to }),
                ...(query.customerId && { customerId: query.customerId }),
            });
            (0, responses_1.sendSuccess)(res, result);
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                (0, responses_1.sendValidationError)(res, 'Invalid query parameters', error.issues);
                return;
            }
            next(error);
        }
    };
    getOrderById = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const { orderId } = req.params;
            if (!orderId) {
                (0, responses_1.sendValidationError)(res, 'Order ID is required');
                return;
            }
            const order = await orders_service_1.ordersService.getOrderById(tenant.id, orderId);
            (0, responses_1.sendSuccess)(res, order);
        }
        catch (error) {
            next(error);
        }
    };
    getOrderStats = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const stats = await orders_service_1.ordersService.getOrderStats(tenant.id);
            (0, responses_1.sendSuccess)(res, {
                tenantId: tenant.id,
                tenantName: tenant.name,
                ...stats,
            });
        }
        catch (error) {
            next(error);
        }
    };
    getOrdersByDate = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const query = getOrdersByDateQuerySchema.parse(req.query);
            const result = await orders_service_1.ordersService.getOrdersByDate(tenant.id, query.from, query.to);
            (0, responses_1.sendSuccess)(res, {
                tenantId: tenant.id,
                tenantName: tenant.name,
                from: query.from,
                to: query.to,
                orders: result,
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
exports.OrdersController = OrdersController;
exports.ordersController = new OrdersController();
//# sourceMappingURL=orders.controller.js.map