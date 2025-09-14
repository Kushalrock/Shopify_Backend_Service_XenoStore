"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metricsRoutes = void 0;
const express_1 = require("express");
const metrics_controller_1 = require("./metrics.controller");
const errorHandler_1 = require("../../middleware/errorHandler");
const tenantMiddleware_1 = require("../../middleware/tenantMiddleware");
const router = (0, express_1.Router)();
exports.metricsRoutes = router;
router.get('/metrics/:tenantId/summary', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(metrics_controller_1.metricsController.getTenantSummary));
router.get('/metrics/:tenantId/top-customers', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(metrics_controller_1.metricsController.getTopCustomers));
router.get('/metrics/:tenantId/orders-by-date', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(metrics_controller_1.metricsController.getOrdersByDate));
router.get('/metrics/:tenantId/revenue-trends', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(metrics_controller_1.metricsController.getRevenueTrends));
router.get('/metrics/:tenantId/customer-acquisition-trends', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(metrics_controller_1.metricsController.getCustomerAcquisitionTrends));
//# sourceMappingURL=metrics.routes.js.map