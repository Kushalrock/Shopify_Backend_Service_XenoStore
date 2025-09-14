"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.customersRoutes = void 0;
const express_1 = require("express");
const customers_controller_1 = require("./customers.controller");
const errorHandler_1 = require("../../middleware/errorHandler");
const tenantMiddleware_1 = require("../../middleware/tenantMiddleware");
const router = (0, express_1.Router)();
exports.customersRoutes = router;
router.post('/ingest/:tenantId/customers', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(customers_controller_1.customersController.syncCustomers));
router.get('/customers/:tenantId', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(customers_controller_1.customersController.getCustomers));
router.get('/customers/:tenantId/:customerId', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(customers_controller_1.customersController.getCustomerById));
router.get('/customers/:tenantId/stats', tenantMiddleware_1.tenantMiddleware, (0, errorHandler_1.asyncHandler)(customers_controller_1.customersController.getCustomerStats));
//# sourceMappingURL=customers.routes.js.map