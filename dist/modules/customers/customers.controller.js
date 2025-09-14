"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.customersController = exports.CustomersController = void 0;
const zod_1 = require("zod");
const customers_service_1 = require("./customers.service");
const responses_1 = require("../../utils/responses");
const getCustomersQuerySchema = zod_1.z.object({
    page: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : undefined)),
    limit: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : undefined)),
    search: zod_1.z.string().optional(),
});
class CustomersController {
    syncCustomers = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const result = await customers_service_1.customersService.syncFromShopify(tenant);
            (0, responses_1.sendSuccess)(res, {
                message: 'Customer sync completed',
                tenantId: tenant.id,
                tenantName: tenant.name,
                ...result,
            });
        }
        catch (error) {
            next(error);
        }
    };
    getCustomers = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const query = getCustomersQuerySchema.parse(req.query);
            const result = await customers_service_1.customersService.getCustomers(tenant.id, {
                ...(query.page && { page: query.page }),
                ...(query.limit && { limit: query.limit }),
                ...(query.search && { search: query.search }),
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
    getCustomerById = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const { customerId } = req.params;
            if (!customerId) {
                (0, responses_1.sendValidationError)(res, 'Customer ID is required');
                return;
            }
            const customer = await customers_service_1.customersService.getCustomerById(tenant.id, customerId);
            (0, responses_1.sendSuccess)(res, customer);
        }
        catch (error) {
            next(error);
        }
    };
    getCustomerStats = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const stats = await customers_service_1.customersService.getCustomerStats(tenant.id);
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
}
exports.CustomersController = CustomersController;
exports.customersController = new CustomersController();
//# sourceMappingURL=customers.controller.js.map