"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productsController = exports.ProductsController = void 0;
const zod_1 = require("zod");
const products_service_1 = require("./products.service");
const responses_1 = require("../../utils/responses");
const getProductsQuerySchema = zod_1.z.object({
    page: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : undefined)),
    limit: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : undefined)),
    search: zod_1.z.string().optional(),
    minPrice: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseFloat(val) : undefined)),
    maxPrice: zod_1.z
        .string()
        .optional()
        .transform(val => (val ? parseFloat(val) : undefined)),
});
class ProductsController {
    syncProducts = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const result = await products_service_1.productsService.syncFromShopify(tenant);
            (0, responses_1.sendSuccess)(res, {
                message: 'Product sync completed',
                tenantId: tenant.id,
                tenantName: tenant.name,
                ...result,
            });
        }
        catch (error) {
            next(error);
        }
    };
    getProducts = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const query = getProductsQuerySchema.parse(req.query);
            const result = await products_service_1.productsService.getProducts(tenant.id, {
                ...(query.page && { page: query.page }),
                ...(query.limit && { limit: query.limit }),
                ...(query.search && { search: query.search }),
                ...(query.minPrice && { minPrice: query.minPrice }),
                ...(query.maxPrice && { maxPrice: query.maxPrice }),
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
    getProductById = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const { productId } = req.params;
            if (!productId) {
                (0, responses_1.sendValidationError)(res, 'Product ID is required');
                return;
            }
            const product = await products_service_1.productsService.getProductById(tenant.id, productId);
            (0, responses_1.sendSuccess)(res, product);
        }
        catch (error) {
            next(error);
        }
    };
    getProductStats = async (req, res, next) => {
        try {
            const tenant = req.tenant;
            const stats = await products_service_1.productsService.getProductStats(tenant.id);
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
exports.ProductsController = ProductsController;
exports.productsController = new ProductsController();
//# sourceMappingURL=products.controller.js.map