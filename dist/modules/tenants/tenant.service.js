"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tenantService = exports.TenantService = void 0;
const client_1 = require("../../db/client");
const logger_1 = require("../../utils/logger");
const errorHandler_1 = require("../../middleware/errorHandler");
const shopifyClient_1 = require("../../services/shopifyClient");
class TenantService {
    async createTenant(data) {
        try {
            const apiKey = data.apiKey || this.generateApiKey();
            const tempTenant = {
                id: 'temp',
                name: data.name,
                shopUrl: data.shopUrl,
                apiKey,
                accessToken: data.accessToken,
            };
            const shopifyClient = (0, shopifyClient_1.createShopifyClient)(tempTenant);
            const isConnected = await shopifyClient.testConnection();
            if (!isConnected) {
                throw new errorHandler_1.AppError('Invalid Shopify credentials or shop URL', 400, 'INVALID_SHOPIFY_CREDENTIALS');
            }
            const tenant = await client_1.prisma.tenant.create({
                data: {
                    name: data.name,
                    shopUrl: data.shopUrl,
                    accessToken: data.accessToken,
                    apiKey,
                },
                select: {
                    id: true,
                    name: true,
                    shopUrl: true,
                    apiKey: true,
                    createdAt: true,
                },
            });
            logger_1.logger.info('Tenant created successfully:', {
                tenantId: tenant.id,
                tenantName: tenant.name,
                shopUrl: tenant.shopUrl,
            });
            return tenant;
        }
        catch (error) {
            if (error instanceof errorHandler_1.AppError) {
                throw error;
            }
            logger_1.logger.error('Error creating tenant:', error);
            throw new errorHandler_1.AppError('Failed to create tenant', 500, 'TENANT_CREATION_ERROR');
        }
    }
    async getTenantById(tenantId) {
        try {
            const tenant = await client_1.prisma.tenant.findUnique({
                where: { id: tenantId },
                select: {
                    id: true,
                    name: true,
                    shopUrl: true,
                    apiKey: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            if (!tenant) {
                throw new errorHandler_1.AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
            }
            return tenant;
        }
        catch (error) {
            if (error instanceof errorHandler_1.AppError) {
                throw error;
            }
            logger_1.logger.error('Error getting tenant:', error);
            throw new errorHandler_1.AppError('Failed to get tenant', 500, 'TENANT_FETCH_ERROR');
        }
    }
    async getAllTenants() {
        try {
            const tenants = await client_1.prisma.tenant.findMany({
                select: {
                    id: true,
                    name: true,
                    shopUrl: true,
                    apiKey: true,
                    createdAt: true,
                    updatedAt: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });
            return tenants;
        }
        catch (error) {
            logger_1.logger.error('Error getting all tenants:', error);
            throw new errorHandler_1.AppError('Failed to get tenants', 500, 'TENANTS_FETCH_ERROR');
        }
    }
    async updateTenant(tenantId, data) {
        try {
            const existingTenant = await client_1.prisma.tenant.findUnique({
                where: { id: tenantId },
            });
            if (!existingTenant) {
                throw new errorHandler_1.AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
            }
            if (data.shopUrl || data.accessToken) {
                const tempTenant = {
                    id: 'temp',
                    name: data.name || existingTenant.name,
                    shopUrl: data.shopUrl || existingTenant.shopUrl,
                    apiKey: existingTenant.apiKey,
                    accessToken: data.accessToken || existingTenant.accessToken,
                };
                const shopifyClient = (0, shopifyClient_1.createShopifyClient)(tempTenant);
                const isConnected = await shopifyClient.testConnection();
                if (!isConnected) {
                    throw new errorHandler_1.AppError('Invalid Shopify credentials or shop URL', 400, 'INVALID_SHOPIFY_CREDENTIALS');
                }
            }
            const tenant = await client_1.prisma.tenant.update({
                where: { id: tenantId },
                data: {
                    ...(data.name && { name: data.name }),
                    ...(data.shopUrl && { shopUrl: data.shopUrl }),
                    ...(data.accessToken && { accessToken: data.accessToken }),
                },
                select: {
                    id: true,
                    name: true,
                    shopUrl: true,
                    apiKey: true,
                    updatedAt: true,
                },
            });
            logger_1.logger.info('Tenant updated successfully:', {
                tenantId: tenant.id,
                tenantName: tenant.name,
            });
            return tenant;
        }
        catch (error) {
            if (error instanceof errorHandler_1.AppError) {
                throw error;
            }
            logger_1.logger.error('Error updating tenant:', error);
            throw new errorHandler_1.AppError('Failed to update tenant', 500, 'TENANT_UPDATE_ERROR');
        }
    }
    async deleteTenant(tenantId) {
        try {
            const existingTenant = await client_1.prisma.tenant.findUnique({
                where: { id: tenantId },
            });
            if (!existingTenant) {
                throw new errorHandler_1.AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
            }
            await client_1.prisma.tenant.delete({
                where: { id: tenantId },
            });
            logger_1.logger.info('Tenant deleted successfully:', {
                tenantId,
                tenantName: existingTenant.name,
            });
        }
        catch (error) {
            if (error instanceof errorHandler_1.AppError) {
                throw error;
            }
            logger_1.logger.error('Error deleting tenant:', error);
            throw new errorHandler_1.AppError('Failed to delete tenant', 500, 'TENANT_DELETE_ERROR');
        }
    }
    generateApiKey() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < 32; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
    async testTenantConnection(tenant) {
        try {
            const shopifyClient = (0, shopifyClient_1.createShopifyClient)(tenant);
            return await shopifyClient.testConnection();
        }
        catch (error) {
            logger_1.logger.error('Error testing tenant connection:', error);
            return false;
        }
    }
}
exports.TenantService = TenantService;
exports.tenantService = new TenantService();
//# sourceMappingURL=tenant.service.js.map