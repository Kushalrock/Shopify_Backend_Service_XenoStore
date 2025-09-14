import { Router } from 'express';
import { productsController } from './products.controller';
import { tenantMiddleware } from '../../middleware/tenantMiddleware';
import { asyncHandler } from '../../middleware/errorHandler';

/**
 * Products routes
 */
const router = Router();

// Apply tenant middleware to all routes

/**
 * @swagger
 * /api/ingest/{tenantId}/products:
 *   post:
 *     summary: Sync products from Shopify
 *     tags: [Products]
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
 *         description: Product sync completed successfully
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
 *                       example: "Product sync completed"
 *                     tenantId:
 *                       type: string
 *                       example: "123e4567-e89b-12d3-a456-426614174000"
 *                     tenantName:
 *                       type: string
 *                       example: "My Shopify Store"
 *                     totalFetched:
 *                       type: number
 *                       example: 50
 *                     created:
 *                       type: number
 *                       example: 10
 *                     updated:
 *                       type: number
 *                       example: 40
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
router.post('/ingest/:tenantId/products', tenantMiddleware, asyncHandler(productsController.syncProducts));

/**
 * @swagger
 * /api/products/{tenantId}:
 *   get:
 *     summary: Get products for a tenant
 *     tags: [Products]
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
 *         description: Number of products per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for product title
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *           format: float
 *         description: Minimum price filter
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *           format: float
 *         description: Maximum price filter
 *     responses:
 *       200:
 *         description: List of products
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
 *                     products:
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
 *                           title:
 *                             type: string
 *                             example: "Amazing Product"
 *                           price:
 *                             type: number
 *                             format: float
 *                             example: 29.99
 *                           inventory:
 *                             type: integer
 *                             example: 100
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *                     total:
 *                       type: number
 *                       example: 50
 *                     page:
 *                       type: number
 *                       example: 1
 *                     limit:
 *                       type: number
 *                       example: 20
 *                     totalPages:
 *                       type: number
 *                       example: 3
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/products/:tenantId', tenantMiddleware, asyncHandler(productsController.getProducts));

/**
 * @swagger
 * /api/products/{tenantId}/{productId}:
 *   get:
 *     summary: Get product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *       - in: header
 *         name: x-api-key
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant API key
 *     responses:
 *       200:
 *         description: Product details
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
 *                     title:
 *                       type: string
 *                       example: "Amazing Product"
 *                     price:
 *                       type: number
 *                       format: float
 *                       example: 29.99
 *                     inventory:
 *                       type: integer
 *                       example: 100
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant or product not found
 *       500:
 *         description: Internal server error
 */
router.get('/products/:tenantId/:productId', tenantMiddleware, asyncHandler(productsController.getProductById));

/**
 * @swagger
 * /api/productstats/{tenantId}/stats:
 *   get:
 *     summary: Get product statistics for a tenant
 *     tags: [Products]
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
 *         description: Product statistics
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
 *                     totalProducts:
 *                       type: number
 *                       example: 50
 *                     averagePrice:
 *                       type: number
 *                       format: float
 *                       example: 29.99
 *                     minPrice:
 *                       type: number
 *                       format: float
 *                       example: 9.99
 *                     maxPrice:
 *                       type: number
 *                       format: float
 *                       example: 199.99
 *                     recentProducts:
 *                       type: number
 *                       example: 5
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/productstats/:tenantId/stats', tenantMiddleware, asyncHandler(productsController.getProductStats));

export { router as productsRoutes };
