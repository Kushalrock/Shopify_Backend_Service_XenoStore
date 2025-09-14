"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tenantRoutes = void 0;
const express_1 = require("express");
const tenant_controller_1 = require("./tenant.controller");
const errorHandler_1 = require("../../middleware/errorHandler");
const router = (0, express_1.Router)();
exports.tenantRoutes = router;
router.post('/', (0, errorHandler_1.asyncHandler)(tenant_controller_1.tenantController.createTenant));
router.get('/', (0, errorHandler_1.asyncHandler)(tenant_controller_1.tenantController.getAllTenants));
router.get('/:tenantId', (0, errorHandler_1.asyncHandler)(tenant_controller_1.tenantController.getTenantById));
router.put('/:tenantId', (0, errorHandler_1.asyncHandler)(tenant_controller_1.tenantController.updateTenant));
router.delete('/:tenantId', (0, errorHandler_1.asyncHandler)(tenant_controller_1.tenantController.deleteTenant));
router.post('/:tenantId/test-connection', (0, errorHandler_1.asyncHandler)(tenant_controller_1.tenantController.testConnection));
//# sourceMappingURL=tenant.routes.js.map