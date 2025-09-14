"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productsRoutes = void 0;
const express_1 = require("express");
const products_controller_1 = require("./products.controller");
const tenantMiddleware_1 = require("../../middleware/tenantMiddleware");
const errorHandler_1 = require("../../middleware/errorHandler");
const router = (0, express_1.Router)();
exports.productsRoutes = router;
router.post('/ingest/:tenantId/products', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(products_controller_1.productsController.syncProducts));
router.get('/products/:tenantId', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(products_controller_1.productsController.getProducts));
router.get('/products/:tenantId/:productId', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(products_controller_1.productsController.getProductById));
router.get('/products/:tenantId/stats', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(products_controller_1.productsController.getProductStats));
//# sourceMappingURL=products.routes.js.map