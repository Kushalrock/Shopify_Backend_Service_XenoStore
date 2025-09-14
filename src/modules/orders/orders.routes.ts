import { Router } from 'express';
import { ordersController } from './orders.controller';
import { asyncHandler } from '../../middleware/errorHandler';
import { tenantMiddleware } from '../../middleware/tenantMiddleware';


/**
 * Orders routes
 */
const router = Router();

// Apply tenant middleware to all routes

/**
 * @swagger
 * /api/ingest/{tenantId}/orders:
 *   post:
 *     summary: Sync orders from Shopify
 *     tags: [Orders]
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
 *         description: Order sync completed successfully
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
 *                       example: "Order sync completed"
 *                     tenantId:
 *                       type: string
 *                       example: "123e4567-e89b-12d3-a456-426614174000"
 *                     tenantName:
 *                       type: string
 *                       example: "My Shopify Store"
 *                     totalFetched:
 *                       type: number
 *                       example: 100
 *                     created:
 *                       type: number
 *                       example: 20
 *                     updated:
 *                       type: number
 *                       example: 80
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
router.post('/ingest/:tenantId/orders', tenantMiddleware, asyncHandler(ordersController.syncOrders));

/**
 * @swagger
 * /api/orders/{tenantId}:
 *   get:
 *     summary: Get orders for a tenant
 *     tags: [Orders]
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
 *         description: Number of orders per page
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date filter (YYYY-MM-DD)
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date filter (YYYY-MM-DD)
 *       - in: query
 *         name: customerId
 *         schema:
 *           type: string
 *         description: Filter by customer ID
 *     responses:
 *       200:
 *         description: List of orders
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
 *                     orders:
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
 *                           customerId:
 *                             type: string
 *                             nullable: true
 *                             example: "123e4567-e89b-12d3-a456-426614174000"
 *                           totalPrice:
 *                             type: number
 *                             format: float
 *                             example: 99.99
 *                           currency:
 *                             type: string
 *                             example: "USD"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *                           customer:
 *                             type: object
 *                             nullable: true
 *                             properties:
 *                               id:
 *                                 type: string
 *                                 example: "123e4567-e89b-12d3-a456-426614174000"
 *                               firstName:
 *                                 type: string
 *                                 nullable: true
 *                                 example: "John"
 *                               lastName:
 *                                 type: string
 *                                 nullable: true
 *                                 example: "Doe"
 *                               email:
 *                                 type: string
 *                                 nullable: true
 *                                 example: "john.doe@example.com"
 *                           orderItems:
 *                             type: array
 *                             description: List of order items for this order
 *                             items:
 *                               type: object
 *                               properties:
 *                                 id:
 *                                   type: string
 *                                   example: "orderitem-uuid"
 *                                 productId:
 *                                   type: string
 *                                   example: "product-uuid"
 *                                 quantity:
 *                                   type: integer
 *                                   example: 2
 *                                 price:
 *                                   type: number
 *                                   format: float
 *                                   example: 19.99
 *                                 product:
 *                                   type: object
 *                                   description: Product info for this order item
 *                                   properties:
 *                                     id:
 *                                       type: string
 *                                       example: "product-uuid"
 *                                     shopifyId:
 *                                       type: string
 *                                       example: "123456789"
 *                                     title:
 *                                       type: string
 *                                       example: "Amazing Product"
 *                                     price:
 *                                       type: number
 *                                       format: float
 *                                       example: 29.99
 *                                     inventory:
 *                                       type: integer
 *                                       example: 100
 *                     total:
 *                       type: number
 *                       example: 100
 *                     page:
 *                       type: number
 *                       example: 1
 *                     limit:
 *                       type: number
 *                       example: 20
 *                     totalPages:
 *                       type: number
 *                       example: 5
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/orders/:tenantId', tenantMiddleware, asyncHandler(ordersController.getOrders));

/**
 * @swagger
 * /api/orders/{tenantId}/{orderId}:
 *   get:
 *     summary: Get order by ID
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID
 *       - in: header
 *         name: x-api-key
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant API key
 *     responses:
 *       200:
 *         description: Order details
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
 *                     customerId:
 *                       type: string
 *                       nullable: true
 *                       example: "123e4567-e89b-12d3-a456-426614174000"
 *                     totalPrice:
 *                       type: number
 *                       format: float
 *                       example: 99.99
 *                     currency:
 *                       type: string
 *                       example: "USD"
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                     customer:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: "123e4567-e89b-12d3-a456-426614174000"
 *                         firstName:
 *                           type: string
 *                           nullable: true
 *                           example: "John"
 *                         lastName:
 *                           type: string
 *                           nullable: true
 *                           example: "Doe"
 *                         email:
 *                           type: string
 *                           nullable: true
 *                           example: "john.doe@example.com"
 *                     orderItems:
 *                       type: array
 *                       description: List of order items for this order
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "orderitem-uuid"
 *                           productId:
 *                             type: string
 *                             example: "product-uuid"
 *                           quantity:
 *                             type: integer
 *                             example: 2
 *                           price:
 *                             type: number
 *                             format: float
 *                             example: 19.99
 *                           product:
 *                             type: object
 *                             description: Product info for this order item
 *                             properties:
 *                               id:
 *                                 type: string
 *                                 example: "product-uuid"
 *                               shopifyId:
 *                                 type: string
 *                                 example: "123456789"
 *                               title:
 *                                 type: string
 *                                 example: "Amazing Product"
 *                               price:
 *                                 type: number
 *                                 format: float
 *                                 example: 29.99
 *                               inventory:
 *                                 type: integer
 *                                 example: 100
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant or order not found
 *       500:
 *         description: Internal server error
 */
router.get('/orders/:tenantId/:orderId', tenantMiddleware, asyncHandler(ordersController.getOrderById));

/**
 * @swagger
 * /api/orderstats/{tenantId}/stats:
 *   get:
 *     summary: Get order statistics for a tenant
 *     tags: [Orders]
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
 *         description: Order statistics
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
 *                     totalOrders:
 *                       type: number
 *                       example: 100
 *                     totalRevenue:
 *                       type: number
 *                       format: float
 *                       example: 9999.99
 *                     averageOrderValue:
 *                       type: number
 *                       format: float
 *                       example: 99.99
 *                     recentOrders:
 *                       type: number
 *                       example: 25
 *                     recentRevenue:
 *                       type: number
 *                       format: float
 *                       example: 2499.75
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/orderstats/:tenantId/stats', tenantMiddleware, asyncHandler(ordersController.getOrderStats));

/**
 * @swagger
 * /api/orders/{tenantId}/by-date:
 *   get:
 *     summary: Get orders grouped by date for analytics
 *     tags: [Orders]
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
 *         name: from
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: to
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Orders grouped by date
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
 *                     from:
 *                       type: string
 *                       example: "2024-01-01"
 *                     to:
 *                       type: string
 *                       example: "2024-01-31"
 *                     orders:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                             example: "2024-01-15"
 *                           orderCount:
 *                             type: number
 *                             example: 5
 *                           revenue:
 *                             type: number
 *                             format: float
 *                             example: 499.95
 *       400:
 *         description: Validation error - Missing required date parameters
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/orders/:tenantId/by-date', tenantMiddleware, asyncHandler(ordersController.getOrdersByDate));

export { router as ordersRoutes };
