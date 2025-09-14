"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ordersRoutes = void 0;
const express_1 = require("express");
const orders_controller_1 = require("./orders.controller");
const errorHandler_1 = require("../../middleware/errorHandler");
const tenantMiddleware_1 = require("../../middleware/tenantMiddleware");
const router = (0, express_1.Router)();
exports.ordersRoutes = router;
router.post('/ingest/:tenantId/orders', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(orders_controller_1.ordersController.syncOrders));
router.get('/orders/:tenantId', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(orders_controller_1.ordersController.getOrders));
router.get('/orders/:tenantId/:orderId', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(orders_controller_1.ordersController.getOrderById));
router.get('/orders/:tenantId/stats', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(orders_controller_1.ordersController.getOrderStats));
router.get('/orders/:tenantId/by-date', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(orders_controller_1.ordersController.getOrdersByDate));
//# sourceMappingURL=orders.routes.js.map