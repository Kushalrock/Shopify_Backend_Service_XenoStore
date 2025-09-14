"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiRoutes = void 0;
const express_1 = require("express");
const tenant_routes_1 = require("../modules/tenants/tenant.routes");
const customers_routes_1 = require("../modules/customers/customers.routes");
const products_routes_1 = require("../modules/products/products.routes");
const orders_routes_1 = require("../modules/orders/orders.routes");
const metrics_routes_1 = require("../modules/metrics/metrics.routes");
const responses_1 = require("../utils/responses");
const userTenant_routes_1 = __importDefault(require("../modules/tenants/userTenant.routes"));
const scheduler_1 = require("../services/scheduler");
const client_1 = require("../db/client");
const router = (0, express_1.Router)();
exports.apiRoutes = router;
router.get('/healthz', async (_req, res) => {
    try {
        const databaseHealthy = await (0, client_1.checkDatabaseHealth)();
        const schedulerStatus = scheduler_1.schedulerService.getStatus();
        const healthData = {
            ok: databaseHealthy,
            now: new Date().toISOString(),
            database: databaseHealthy,
            scheduler: schedulerStatus,
        };
        if (databaseHealthy) {
            (0, responses_1.sendSuccess)(res, healthData);
        }
        else {
            res.status(503).json({
                success: false,
                error: {
                    message: 'Service unhealthy',
                    code: 'SERVICE_UNHEALTHY',
                },
                data: healthData,
            });
        }
    }
    catch (error) {
        res.status(503).json({
            success: false,
            error: {
                message: 'Health check failed',
                code: 'HEALTH_CHECK_FAILED',
            },
        });
    }
});
router.post('/api/sync/:tenantId', async (req, res) => {
    try {
        const { tenantId } = req.params;
        const adminKey = req.headers['x-admin-key'];
        if (!adminKey || adminKey !== process.env['ADMIN_API_KEY']) {
            res.status(401).json({
                success: false,
                error: {
                    message: 'Invalid admin key',
                    code: 'UNAUTHORIZED',
                },
            });
            return;
        }
        await scheduler_1.schedulerService.runTenantSync(tenantId);
        (0, responses_1.sendSuccess)(res, {
            message: 'Manual sync triggered for tenant',
            tenantId,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: {
                message: 'Failed to trigger manual sync',
                code: 'SYNC_TRIGGER_ERROR',
            },
        });
    }
});
router.post('/api/sync', async (req, res) => {
    try {
        const adminKey = req.headers['x-admin-key'];
        if (!adminKey || adminKey !== process.env['ADMIN_API_KEY']) {
            res.status(401).json({
                success: false,
                error: {
                    message: 'Invalid admin key',
                    code: 'UNAUTHORIZED',
                },
            });
            return;
        }
        await scheduler_1.schedulerService.runManualSync();
        (0, responses_1.sendSuccess)(res, {
            message: 'Manual sync triggered for all tenants',
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: {
                message: 'Failed to trigger manual sync',
                code: 'SYNC_TRIGGER_ERROR',
            },
        });
    }
});
router.use('/api/tenants', tenant_routes_1.tenantRoutes);
router.use('/api/user', userTenant_routes_1.default);
router.use('/api', customers_routes_1.customersRoutes);
router.use('/api/', products_routes_1.productsRoutes);
router.use('/api', orders_routes_1.ordersRoutes);
router.use('/api', metrics_routes_1.metricsRoutes);
//# sourceMappingURL=index.js.map