"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createShopifyClient = exports.ShopifyClient = void 0;
const axios_1 = __importDefault(require("axios"));
const logger_1 = require("../utils/logger");
class ShopifyClient {
    client;
    tenant;
    constructor(tenant) {
        if (!tenant) {
            throw new Error('Tenant is required');
        }
        this.tenant = tenant;
        this.client = axios_1.default.create({
            baseURL: `https://${tenant.shopUrl}/admin/api/2023-10`,
            headers: {
                'X-Shopify-Access-Token': tenant.accessToken,
                'Content-Type': 'application/json',
            },
            timeout: 30000,
        });
        this.client.interceptors.request.use(config => {
            logger_1.logger.debug('Shopify API request:', {
                method: config.method,
                url: config.url,
                tenantId: this.tenant?.id,
            });
            return config;
        }, error => {
            logger_1.logger.error('Shopify API request error:', error);
            return Promise.reject(error);
        });
        this.client.interceptors.response.use(response => response, error => {
            logger_1.logger.error('Shopify API response error:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                tenantId: this.tenant?.id,
            });
            return Promise.reject(error);
        });
    }
    async withRetry(operation, maxRetries = 3, baseDelay = 1000) {
        let lastError;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                return await operation();
            }
            catch (error) {
                lastError = error;
                if (axios_1.default.isAxiosError(error) &&
                    error.response?.status &&
                    error.response.status >= 400 &&
                    error.response.status < 500) {
                    throw error;
                }
                if (attempt === maxRetries) {
                    break;
                }
                const delay = baseDelay * Math.pow(2, attempt);
                logger_1.logger.warn(`Shopify API retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms`, {
                    error: error.message,
                    tenantId: this.tenant?.id,
                });
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
        throw lastError;
    }
    async fetchCustomers(limit = 250) {
        const customers = [];
        let pageInfo = null;
        do {
            const params = { limit };
            if (pageInfo) {
                params.page_info = pageInfo;
            }
            const response = await this.withRetry(() => this.client.get('/customers.json', { params }));
            customers.push(...response.data.customers);
            pageInfo = response.data.page_info || null;
            logger_1.logger.debug(`Fetched ${response.data.customers.length} customers`, {
                totalFetched: customers.length,
                tenantId: this.tenant?.id,
            });
        } while (pageInfo);
        return customers;
    }
    async fetchProducts(limit = 250) {
        const products = [];
        let pageInfo = null;
        do {
            const params = { limit };
            if (pageInfo) {
                params.page_info = pageInfo;
            }
            const response = await this.withRetry(() => this.client.get('/products.json', { params }));
            products.push(...response.data.products);
            pageInfo = response.data.page_info || null;
            logger_1.logger.debug(`Fetched ${response.data.products.length} products`, {
                totalFetched: products.length,
                tenantId: this.tenant?.id,
            });
        } while (pageInfo);
        return products;
    }
    async fetchOrders(limit = 250, created_at_min, created_at_max) {
        const orders = [];
        let pageInfo = null;
        do {
            const params = { limit };
            if (pageInfo) {
                params.page_info = pageInfo;
            }
            if (created_at_min) {
                params.created_at_min = created_at_min;
            }
            if (created_at_max) {
                params.created_at_max = created_at_max;
            }
            const response = await this.withRetry(() => this.client.get('/orders.json', { params }));
            orders.push(...response.data.orders);
            pageInfo = response.data.page_info || null;
            logger_1.logger.debug(`Fetched ${response.data.orders.length} orders`, {
                totalFetched: orders.length,
                tenantId: this.tenant?.id,
            });
        } while (pageInfo);
        return orders;
    }
    async testConnection() {
        try {
            await this.withRetry(() => this.client.get('/shop.json'));
            return true;
        }
        catch (error) {
            logger_1.logger.error('Shopify connection test failed:', {
                error: error.message,
                tenantId: this.tenant?.id,
            });
            return false;
        }
    }
}
exports.ShopifyClient = ShopifyClient;
const createShopifyClient = (tenant) => {
    return new ShopifyClient(tenant);
};
exports.createShopifyClient = createShopifyClient;
//# sourceMappingURL=shopifyClient.js.map