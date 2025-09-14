import { Router } from 'express';
import { tenantController } from './tenant.controller';
import { asyncHandler } from '../../middleware/errorHandler';

/**
 * Tenant routes
 */
const router = Router();

/**
 * @swagger
 * /api/tenants:
 *   post:
 *     summary: Create a new tenant
 *     tags: [Tenants]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - shopUrl
 *               - accessToken
 *             properties:
 *               name:
 *                 type: string
 *                 description: Tenant name
 *                 example: "My Shopify Store"
 *               shopUrl:
 *                 type: string
 *                 format: uri
 *                 description: Shopify shop URL
 *                 example: "my-shop.myshopify.com"
 *               accessToken:
 *                 type: string
 *                 description: Shopify access token
 *                 example: "shpat_1234567890abcdef"
 *               apiKey:
 *                 type: string
 *                 description: Custom API key (optional, will be generated if not provided)
 *                 example: "custom-api-key-123"
 *     responses:
 *       201:
 *         description: Tenant created successfully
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
 *                     name:
 *                       type: string
 *                       example: "My Shopify Store"
 *                     shopUrl:
 *                       type: string
 *                       example: "my-shop.myshopify.com"
 *                     apiKey:
 *                       type: string
 *                       example: "abc12345..."
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Validation error or invalid Shopify credentials
 *       500:
 *         description: Internal server error
 */
router.post('/', asyncHandler(tenantController.createTenant));

/**
 * @swagger
 * /api/tenants:
 *   get:
 *     summary: Get all tenants
 *     tags: [Tenants]
 *     responses:
 *       200:
 *         description: List of all tenants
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
 *                         example: "123e4567-e89b-12d3-a456-426614174000"
 *                       name:
 *                         type: string
 *                         example: "My Shopify Store"
 *                       shopUrl:
 *                         type: string
 *                         example: "my-shop.myshopify.com"
 *                       apiKey:
 *                         type: string
 *                         example: "abc12345..."
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *       500:
 *         description: Internal server error
 */
router.get('/', asyncHandler(tenantController.getAllTenants));

/**
 * @swagger
 * /api/tenants/{tenantId}:
 *   get:
 *     summary: Get tenant by ID
 *     tags: [Tenants]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *     responses:
 *       200:
 *         description: Tenant details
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
 *                     name:
 *                       type: string
 *                       example: "My Shopify Store"
 *                     shopUrl:
 *                       type: string
 *                       example: "my-shop.myshopify.com"
 *                     apiKey:
 *                       type: string
 *                       example: "abc12345..."
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.get('/:tenantId', asyncHandler(tenantController.getTenantById));

/**
 * @swagger
 * /api/tenants/{tenantId}:
 *   put:
 *     summary: Update tenant
 *     tags: [Tenants]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Tenant name
 *                 example: "Updated Store Name"
 *               shopUrl:
 *                 type: string
 *                 format: uri
 *                 description: Shopify shop URL
 *                 example: "updated-shop.myshopify.com"
 *               accessToken:
 *                 type: string
 *                 description: Shopify access token
 *                 example: "shpat_updated_token"
 *     responses:
 *       200:
 *         description: Tenant updated successfully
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
 *                     name:
 *                       type: string
 *                       example: "Updated Store Name"
 *                     shopUrl:
 *                       type: string
 *                       example: "updated-shop.myshopify.com"
 *                     apiKey:
 *                       type: string
 *                       example: "abc12345..."
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Validation error or invalid Shopify credentials
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.put('/:tenantId', asyncHandler(tenantController.updateTenant));

/**
 * @swagger
 * /api/tenants/{tenantId}:
 *   delete:
 *     summary: Delete tenant
 *     tags: [Tenants]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *     responses:
 *       200:
 *         description: Tenant deleted successfully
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
 *                       example: "Tenant deleted successfully"
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.delete('/:tenantId', asyncHandler(tenantController.deleteTenant));

/**
 * @swagger
 * /api/tenants/{tenantId}/test-connection:
 *   post:
 *     summary: Test tenant's Shopify connection
 *     tags: [Tenants]
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *     responses:
 *       200:
 *         description: Connection test result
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
 *                     isConnected:
 *                       type: boolean
 *                       example: true
 *                     message:
 *                       type: string
 *                       example: "Connection successful"
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Internal server error
 */
router.post('/:tenantId/test-connection', asyncHandler(tenantController.testConnection));

export { router as tenantRoutes };
