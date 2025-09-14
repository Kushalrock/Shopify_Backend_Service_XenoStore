import { Router } from 'express';
import { metricsController } from './metrics.controller';
import { topSellingController } from './topSelling.controller';
import { asyncHandler } from '../../middleware/errorHandler';
import { tenantMiddleware } from '../../middleware/tenantMiddleware';

/**
 * Metrics routes
 */
const router = Router();

// Apply tenant middleware to all routes

/**
 * @swagger
 * /api/metrics/{tenantId}/top-selling-products:
 *   get:
 *     summary: Get top selling products for a tenant
 *     tags: [Metrics]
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
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 5
 *         description: Number of top products to return
 *     responses:
 *       200:
 *         description: Top selling products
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
 *                       productId:
 *                         type: string
 *                         example: "product-uuid"
 *                       quantitySold:
 *                         type: integer
 *                         example: 120
 *                       totalRevenue:
 *                         type: number
 *                         format: float
 *                         example: 2999.99
 *                       product:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           shopifyId:
 *                             type: string
 *                           title:
 *                             type: string
 *                           price:
 *                             type: number
 *                             format: float
 *                           inventory:
 *                             type: integer
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/metrics/:tenantId/top-selling-products', tenantMiddleware, asyncHandler(topSellingController.getTopSellingProducts));

/**
 * @swagger
 * /api/metrics/{tenantId}/summary:
 *   get:
 *     summary: Get tenant summary metrics
 *     tags: [Metrics]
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
 *         description: Tenant summary metrics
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
 *                     totalProducts:
 *                       type: number
 *                       example: 50
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/metrics/:tenantId/summary', tenantMiddleware, asyncHandler(metricsController.getTenantSummary));

/**
 * @swagger
 * /api/metrics/{tenantId}/top-customers:
 *   get:
 *     summary: Get top customers by total spent
 *     tags: [Metrics]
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
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 5
 *         description: Number of top customers to return
 *     responses:
 *       200:
 *         description: Top customers by total spent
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
 *                     limit:
 *                       type: number
 *                       example: 5
 *                     customers:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           customerId:
 *                             type: string
 *                             example: "123e4567-e89b-12d3-a456-426614174000"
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
 *                           totalSpent:
 *                             type: number
 *                             format: float
 *                             example: 999.99
 *                           orderCount:
 *                             type: number
 *                             example: 10
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/metrics/:tenantId/top-customers', tenantMiddleware, asyncHandler(metricsController.getTopCustomers));

/**
 * @swagger
 * /api/metrics/{tenantId}/orders-by-date:
 *   get:
 *     summary: Get orders grouped by date for analytics
 *     tags: [Metrics]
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
router.get('/metrics/:tenantId/orders-by-date', tenantMiddleware, asyncHandler(metricsController.getOrdersByDate));

/**
 * @swagger
 * /api/metrics/{tenantId}/revenue-trends:
 *   get:
 *     summary: Get revenue trends over time
 *     tags: [Metrics]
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
 *         name: months
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 24
 *           default: 12
 *         description: Number of months to analyze
 *     responses:
 *       200:
 *         description: Revenue trends over time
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
 *                     months:
 *                       type: number
 *                       example: 12
 *                     trends:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           month:
 *                             type: string
 *                             example: "2024-01"
 *                           revenue:
 *                             type: number
 *                             format: float
 *                             example: 999.99
 *                           orderCount:
 *                             type: number
 *                             example: 10
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/metrics/:tenantId/revenue-trends', tenantMiddleware, asyncHandler(metricsController.getRevenueTrends));

/**
 * @swagger
 * /api/metrics/{tenantId}/customer-acquisition-trends:
 *   get:
 *     summary: Get customer acquisition trends over time
 *     tags: [Metrics]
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
 *         name: months
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 24
 *           default: 12
 *         description: Number of months to analyze
 *     responses:
 *       200:
 *         description: Customer acquisition trends over time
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
 *                     months:
 *                       type: number
 *                       example: 12
 *                     trends:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           month:
 *                             type: string
 *                             example: "2024-01"
 *                           newCustomers:
 *                             type: number
 *                             example: 25
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get(
  '/metrics/:tenantId/customer-acquisition-trends', 
  tenantMiddleware,
  asyncHandler(metricsController.getCustomerAcquisitionTrends)
);

export { router as metricsRoutes };
