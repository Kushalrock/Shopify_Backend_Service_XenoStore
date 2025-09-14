import { Router } from 'express';
import { inventoryController } from './inventory.controller';
import { tenantMiddleware } from '../../middleware/tenantMiddleware';
import { asyncHandler } from '../../middleware/errorHandler';

const router = Router();

/**
 * @swagger
 * /api/inventory/{tenantId}/snapshot:
 *   get:
 *     summary: Get inventory snapshot for a tenant
 *     tags: [Inventory]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *       - in: header
 *         name: x-api-key
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant API key
 *     responses:
 *       200:
 *         description: Inventory snapshot
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       shopifyId:
 *                         type: string
 *                       title:
 *                         type: string
 *                       price:
 *                         type: number
 *                         format: float
 *                       inventory:
 *                         type: integer
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/inventory/:tenantId/snapshot', tenantMiddleware, asyncHandler(inventoryController.getInventorySnapshot));

/**
 * @swagger
 * /api/inventory/{tenantId}/low:
 *   get:
 *     summary: Get products with low inventory for a tenant
 *     tags: [Inventory]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *       - in: header
 *         name: x-api-key
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant API key
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Inventory threshold
 *     responses:
 *       200:
 *         description: Low inventory products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       shopifyId:
 *                         type: string
 *                       title:
 *                         type: string
 *                       price:
 *                         type: number
 *                         format: float
 *                       inventory:
 *                         type: integer
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/inventory/:tenantId/low', tenantMiddleware, asyncHandler(inventoryController.getLowInventory));

export { router as inventoryRoutes };
