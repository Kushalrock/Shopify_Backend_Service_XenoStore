import { Router } from 'express';
import { customersController } from './customers.controller';
import { asyncHandler } from '../../middleware/errorHandler';
import { tenantMiddleware } from '../../middleware/tenantMiddleware';

/**
 * Customers routes
 */
const router = Router();

// Apply tenant middleware to all routes

/**
 * @swagger
 * /api/ingest/{tenantId}/customers:
 *   post:
 *     summary: Sync customers from Shopify
 *     tags: [Customers]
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
 *         description: Customer sync completed successfully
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
 *                       example: "Customer sync completed"
 *                     tenantId:
 *                       type: string
 *                       example: "123e4567-e89b-12d3-a456-426614174000"
 *                     tenantName:
 *                       type: string
 *                       example: "My Shopify Store"
 *                     totalFetched:
 *                       type: number
 *                       example: 150
 *                     created:
 *                       type: number
 *                       example: 25
 *                     updated:
 *                       type: number
 *                       example: 125
 *                     errors:
 *                       type: number
 *                       example: 0
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.post('/ingest/:tenantId/customers', tenantMiddleware, asyncHandler(customersController.syncCustomers));

/**
 * @swagger
 * /api/customers/{tenantId}:
 *   get:
 *     summary: Get customers for a tenant
 *     tags: [Customers]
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
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of customers per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for name or email
 *     responses:
 *       200:
 *         description: List of customers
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
 *                     customers:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "123e4567-e89b-12d3-a456-426614174000"
 *                           shopifyId:
 *                             type: string
 *                             example: "123456789"
 *                           firstName:
 *                             type: string
 *                             nullable: true
 *                             example: "John"
 *                           lastName:
 *                             type: string
 *                             nullable: true
 *                             example: "Doe"
 *                           email:
 *                             type: string
 *                             nullable: true
 *                             example: "john.doe@example.com"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *                     total:
 *                       type: number
 *                       example: 150
 *                     page:
 *                       type: number
 *                       example: 1
 *                     limit:
 *                       type: number
 *                       example: 20
 *                     totalPages:
 *                       type: number
 *                       example: 8
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/customers/:tenantId', tenantMiddleware, asyncHandler(customersController.getCustomers));

/**
 * @swagger
 * /api/customers/{tenantId}/{customerId}:
 *   get:
 *     summary: Get customer by ID
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *       - in: path
 *         name: customerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Customer ID
 *       - in: header
 *         name: x-api-key
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant API key
 *     responses:
 *       200:
 *         description: Customer details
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
 *                     id:
 *                       type: string
 *                       example: "123e4567-e89b-12d3-a456-426614174000"
 *                     shopifyId:
 *                       type: string
 *                       example: "123456789"
 *                     firstName:
 *                       type: string
 *                       nullable: true
 *                       example: "John"
 *                     lastName:
 *                       type: string
 *                       nullable: true
 *                       example: "Doe"
 *                     email:
 *                       type: string
 *                       nullable: true
 *                       example: "john.doe@example.com"
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant or customer not found
 *       500:
 *         description: Internal server error
 */
router.get('/customers/:tenantId/:customerId', tenantMiddleware, asyncHandler(customersController.getCustomerById));

/**
 * @swagger
 * /api/customers/{tenantId}/stats:
 *   get:
 *     summary: Get customer statistics for a tenant
 *     tags: [Customers]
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
 *         description: Customer statistics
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
 *                     tenantId:
 *                       type: string
 *                       example: "123e4567-e89b-12d3-a456-426614174000"
 *                     tenantName:
 *                       type: string
 *                       example: "My Shopify Store"
 *                     totalCustomers:
 *                       type: number
 *                       example: 150
 *                     customersWithEmail:
 *                       type: number
 *                       example: 120
 *                     customersWithoutEmail:
 *                       type: number
 *                       example: 30
 *                     recentCustomers:
 *                       type: number
 *                       example: 25
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/customers/:tenantId/stats', tenantMiddleware, asyncHandler(customersController.getCustomerStats));

export { router as customersRoutes };
