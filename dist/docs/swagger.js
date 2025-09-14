"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerSpec = void 0;
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const env_1 = require("../config/env");
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Shopify Data Ingestion & Insights Service',
            version: '1.0.0',
            description: 'A multi-tenant backend service for ingesting and analyzing Shopify data including customers, products, and orders.',
            contact: {
                name: 'API Support',
                email: 'support@example.com',
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT',
            },
        },
        servers: [
            {
                url: env_1.isDevelopment ? `http://localhost:${env_1.config.PORT}` : 'https://your-production-url.com',
                description: env_1.isDevelopment ? 'Development server' : 'Production server',
            },
        ],
        components: {
            securitySchemes: {
                ApiKeyAuth: {
                    type: 'apiKey',
                    in: 'header',
                    name: 'x-api-key',
                    description: 'Tenant API key for authentication',
                },
                AdminKeyAuth: {
                    type: 'apiKey',
                    in: 'header',
                    name: 'x-admin-key',
                    description: 'Admin API key for tenant management',
                },
            },
            schemas: {
                Error: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: false,
                        },
                        error: {
                            type: 'object',
                            properties: {
                                message: {
                                    type: 'string',
                                    example: 'Error message',
                                },
                                code: {
                                    type: 'string',
                                    example: 'ERROR_CODE',
                                },
                                details: {
                                    type: 'object',
                                    description: 'Additional error details',
                                },
                            },
                        },
                        meta: {
                            type: 'object',
                            properties: {
                                timestamp: {
                                    type: 'string',
                                    format: 'date-time',
                                    example: '2024-01-15T10:30:00.000Z',
                                },
                                requestId: {
                                    type: 'string',
                                    example: 'req_123456789',
                                },
                            },
                        },
                    },
                },
                Tenant: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        name: {
                            type: 'string',
                            example: 'My Shopify Store',
                        },
                        shopUrl: {
                            type: 'string',
                            example: 'my-shop.myshopify.com',
                        },
                        apiKey: {
                            type: 'string',
                            example: 'abc12345...',
                            description: 'Masked API key for security',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00.000Z',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00.000Z',
                        },
                    },
                },
                Customer: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        shopifyId: {
                            type: 'string',
                            example: '123456789',
                        },
                        firstName: {
                            type: 'string',
                            nullable: true,
                            example: 'John',
                        },
                        lastName: {
                            type: 'string',
                            nullable: true,
                            example: 'Doe',
                        },
                        email: {
                            type: 'string',
                            nullable: true,
                            example: 'john.doe@example.com',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00.000Z',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00.000Z',
                        },
                    },
                },
                Product: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        shopifyId: {
                            type: 'string',
                            example: '123456789',
                        },
                        title: {
                            type: 'string',
                            example: 'Amazing Product',
                        },
                        price: {
                            type: 'number',
                            format: 'float',
                            example: 29.99,
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00.000Z',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00.000Z',
                        },
                    },
                },
                Order: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        shopifyId: {
                            type: 'string',
                            example: '123456789',
                        },
                        customerId: {
                            type: 'string',
                            format: 'uuid',
                            nullable: true,
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        totalPrice: {
                            type: 'number',
                            format: 'float',
                            example: 99.99,
                        },
                        currency: {
                            type: 'string',
                            example: 'USD',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00.000Z',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00.000Z',
                        },
                        customer: {
                            type: 'object',
                            nullable: true,
                            properties: {
                                id: {
                                    type: 'string',
                                    format: 'uuid',
                                    example: '123e4567-e89b-12d3-a456-426614174000',
                                },
                                firstName: {
                                    type: 'string',
                                    nullable: true,
                                    example: 'John',
                                },
                                lastName: {
                                    type: 'string',
                                    nullable: true,
                                    example: 'Doe',
                                },
                                email: {
                                    type: 'string',
                                    nullable: true,
                                    example: 'john.doe@example.com',
                                },
                            },
                        },
                    },
                },
                SyncResult: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Sync completed successfully',
                        },
                        tenantId: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        tenantName: {
                            type: 'string',
                            example: 'My Shopify Store',
                        },
                        totalFetched: {
                            type: 'number',
                            example: 100,
                        },
                        created: {
                            type: 'number',
                            example: 20,
                        },
                        updated: {
                            type: 'number',
                            example: 80,
                        },
                        errors: {
                            type: 'number',
                            example: 0,
                        },
                    },
                },
                PaginationMeta: {
                    type: 'object',
                    properties: {
                        total: {
                            type: 'number',
                            example: 100,
                        },
                        page: {
                            type: 'number',
                            example: 1,
                        },
                        limit: {
                            type: 'number',
                            example: 20,
                        },
                        totalPages: {
                            type: 'number',
                            example: 5,
                        },
                    },
                },
            },
            responses: {
                UnauthorizedError: {
                    description: 'Unauthorized - Invalid API key',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error',
                            },
                        },
                    },
                },
                NotFoundError: {
                    description: 'Resource not found',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error',
                            },
                        },
                    },
                },
                ValidationError: {
                    description: 'Validation error',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error',
                            },
                        },
                    },
                },
                InternalServerError: {
                    description: 'Internal server error',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error',
                            },
                        },
                    },
                },
            },
        },
        tags: [
            {
                name: 'Tenants',
                description: 'Tenant management operations',
            },
            {
                name: 'Customers',
                description: 'Customer data operations',
            },
            {
                name: 'Products',
                description: 'Product data operations',
            },
            {
                name: 'Orders',
                description: 'Order data operations',
            },
            {
                name: 'Metrics',
                description: 'Analytics and reporting operations',
            },
            {
                name: 'Health',
                description: 'Health check and system status',
            },
        ],
    },
    apis: [
        './src/modules/tenants/tenant.routes.ts',
        './src/modules/customers/customers.routes.ts',
        './src/modules/products/products.routes.ts',
        './src/modules/orders/orders.routes.ts',
        './src/modules/metrics/metrics.routes.ts',
        './src/routes/index.ts',
    ],
};
exports.swaggerSpec = (0, swagger_jsdoc_1.default)(options);
//# sourceMappingURL=swagger.js.map