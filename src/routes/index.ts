import { Router } from 'express';
import { tenantRoutes } from '../modules/tenants/tenant.routes';
import { customersRoutes } from '../modules/customers/customers.routes';
import { productsRoutes } from '../modules/products/products.routes';
import { ordersRoutes } from '../modules/orders/orders.routes';
import { metricsRoutes } from '../modules/metrics/metrics.routes';
import { inventoryRoutes } from '../modules/inventory/inventory.routes';
import { sendSuccess } from '../utils/responses';
import userAuthRoutes from '../modules/tenants/userAuth.routes';
import { schedulerService } from '../services/scheduler';
import { checkDatabaseHealth } from '../db/client';

/**
 * Main API routes
 */
const router = Router();

/**
 * @swagger
 * /healthz:
 *   get:
 *     summary: Health check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     ok:
 *                       type: boolean
 *                       example: true
 *                     now:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00.000Z"
 *                     database:
 *                       type: boolean
 *                       example: true
 *                     scheduler:
 *                       type: object
 *                       properties:
 *                         isRunning:
 *                           type: boolean
 *                           example: true
 *                         hasJob:
 *                           type: boolean
 *                           example: true
 *       500:
 *         description: Service is unhealthy
 */
router.get('/healthz', async (_req, res) => {
  try {
    const databaseHealthy = await checkDatabaseHealth();
    const schedulerStatus = schedulerService.getStatus();

    const healthData = {
      ok: databaseHealthy,
      now: new Date().toISOString(),
      database: databaseHealthy,
      scheduler: schedulerStatus,
    };

    if (databaseHealthy) {
      sendSuccess(res, healthData);
    } else {
      res.status(503).json({
        success: false,
        error: {
          message: 'Service unhealthy',
          code: 'SERVICE_UNHEALTHY',
        },
        data: healthData,
      });
    }
  } catch (error) {
    res.status(503).json({
      success: false,
      error: {
        message: 'Health check failed',
        code: 'HEALTH_CHECK_FAILED',
      },
    });
  }
});

/**
 * @swagger
 * /api/sync/{tenantId}:
 *   post:
 *     summary: Trigger manual sync for a specific tenant
 *     tags: [Health]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *       - in: header
 *         name: x-admin-key
 *         required: true
 *         schema:
 *           type: string
 *         description: Admin API key
 *     responses:
 *       200:
 *         description: Manual sync triggered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Manual sync triggered for tenant"
 *                     tenantId:
 *                       type: string
 *                       example: "123e4567-e89b-12d3-a456-426614174000"
 *       401:
 *         description: Unauthorized - Invalid admin key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.post('/api/sync/:tenantId', async (req, res): Promise<void> => {
  try {
    const { tenantId } = req.params;
    const adminKey = req.headers['x-admin-key'] as string;

    // Check admin key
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

    // Trigger manual sync
    await schedulerService.runTenantSync(tenantId);

    sendSuccess(res, {
      message: 'Manual sync triggered for tenant',
      tenantId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to trigger manual sync',
        code: 'SYNC_TRIGGER_ERROR',
      },
    });
  }
});

/**
 * @swagger
 * /api/sync:
 *   post:
 *     summary: Trigger manual sync for all tenants
 *     tags: [Health]
 *     parameters:
 *       - in: header
 *         name: x-admin-key
 *         required: true
 *         schema:
 *           type: string
 *         description: Admin API key
 *     responses:
 *       200:
 *         description: Manual sync triggered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Manual sync triggered for all tenants"
 *       401:
 *         description: Unauthorized - Invalid admin key
 *       500:
 *         description: Internal server error
 */
router.post('/api/sync', async (req, res): Promise<void> => {
  try {
    const adminKey = req.headers['x-admin-key'] as string;

    // Check admin key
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

    // Trigger manual sync for all tenants
    await schedulerService.runManualSync();

    sendSuccess(res, {
      message: 'Manual sync triggered for all tenants',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to trigger manual sync',
        code: 'SYNC_TRIGGER_ERROR',
      },
    });
  }
});

// Mount module routes
router.use('/api/tenants', tenantRoutes);
router.use('/api/user', userAuthRoutes);
router.use('/api', customersRoutes);
router.use('/api/', productsRoutes);
router.use('/api', ordersRoutes);
router.use('/api', metricsRoutes);
router.use('/api', inventoryRoutes);

export { router as apiRoutes };
