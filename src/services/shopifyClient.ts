import axios, { AxiosInstance } from 'axios';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../middleware/tenantMiddleware';

/**
 * Shopify API response interfaces
 */
export interface ShopifyCustomer {
  id: number;
  email?: string;
  first_name?: string;
  last_name?: string;
  created_at: string;
  updated_at: string;
}

export interface ShopifyProduct {
  id: number;
  title: string;
  variants: Array<{
    id: number;
    price: string;
    inventory_quantity?: number;
  }>;
  created_at: string;
  updated_at: string;
}

export interface ShopifyOrder {
  id: number;
  customer?: {
    id: number;
    email?: string;
    first_name?: string;
    last_name?: string;
  };
  total_price: string;
  currency: string;
  created_at: string;
  updated_at: string;
  line_items?: Array<{
    id: number;
    product_id: number;
    quantity: number;
    price: string;
  }>;
}

export interface ShopifyApiResponse<T> {
  customers?: T[];
  products?: T[];
  orders?: T[];
}

/**
 * Shopify client class for API interactions
 */
export class ShopifyClient {
  private client: AxiosInstance;
  private tenant: AuthenticatedRequest['tenant'];

  constructor(tenant: AuthenticatedRequest['tenant']) {
    if (!tenant) {
      throw new Error('Tenant is required');
    }
    this.tenant = tenant;

    this.client = axios.create({
      baseURL: `https://${tenant.shopUrl}/admin/api/2023-10`,
      headers: {
        'X-Shopify-Access-Token': tenant.accessToken,
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 seconds timeout
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      config => {
        logger.debug('Shopify API request:', {
          method: config.method,
          url: config.url,
          tenantId: this.tenant?.id,
        });
        return config;
      },
      error => {
        logger.error('Shopify API request error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      response => response,
      error => {
        logger.error('Shopify API response error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          tenantId: this.tenant?.id,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Retry mechanism with exponential backoff
   */
  private async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;

        // Don't retry on 4xx errors (client errors)
        if (
          axios.isAxiosError(error) &&
          error.response?.status &&
          error.response.status >= 400 &&
          error.response.status < 500
        ) {
          throw error;
        }

        if (attempt === maxRetries) {
          break;
        }

        // Calculate delay with exponential backoff
        const delay = baseDelay * Math.pow(2, attempt);
        logger.warn(`Shopify API retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms`, {
          error: (error as Error).message,
          tenantId: this.tenant?.id,
        });

        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError!;
  }

  /**
   * Fetch all customers from Shopify
   */
  async fetchCustomers(limit: number = 250): Promise<ShopifyCustomer[]> {
    const customers: ShopifyCustomer[] = [];
    let pageInfo: string | null = null;

    do {
      const params: any = { limit };
      if (pageInfo) {
        params.page_info = pageInfo;
      }

      const response = await this.withRetry(() =>
        this.client.get<{ customers: ShopifyCustomer[]; page_info?: string }>('/customers.json', { params })
      );

      customers.push(...response.data.customers);
      pageInfo = response.data.page_info || null;

      logger.debug(`Fetched ${response.data.customers.length} customers`, {
        totalFetched: customers.length,
        tenantId: this.tenant?.id,
      });
    } while (pageInfo);

    return customers;
  }

  /**
   * Fetch all products from Shopify
   */
  async fetchProducts(limit: number = 250): Promise<ShopifyProduct[]> {
    const products: ShopifyProduct[] = [];
    let pageInfo: string | null = null;

    do {
      const params: any = { limit };
      if (pageInfo) {
        params.page_info = pageInfo;
      }

      const response = await this.withRetry(() =>
        this.client.get<{ products: ShopifyProduct[]; page_info?: string }>('/products.json', { params })
      );

      products.push(...response.data.products);
      pageInfo = response.data.page_info || null;

      logger.debug(`Fetched ${response.data.products.length} products`, {
        totalFetched: products.length,
        tenantId: this.tenant?.id,
      });
    } while (pageInfo);

    return products;
  }

  /**
   * Fetch orders from Shopify with date range
   */
  async fetchOrders(limit: number = 250, created_at_min?: string, created_at_max?: string): Promise<ShopifyOrder[]> {
    const orders: ShopifyOrder[] = [];
    let pageInfo: string | null = null;

    do {
      const params: any = { limit };
      if (pageInfo) {
        params.page_info = pageInfo;
      }
      if (created_at_min) {
        params.created_at_min = created_at_min;
      }
      if (created_at_max) {
        params.created_at_max = created_at_max;
      }

      const response = await this.withRetry(() =>
        this.client.get<{ orders: ShopifyOrder[]; page_info?: string }>('/orders.json', { params })
      );

      orders.push(...response.data.orders);
      pageInfo = response.data.page_info || null;

      logger.debug(`Fetched ${response.data.orders.length} orders`, {
        totalFetched: orders.length,
        tenantId: this.tenant?.id,
      });
    } while (pageInfo);

    return orders;
  }

  /**
   * Test Shopify API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.withRetry(() => this.client.get('/shop.json'));
      return true;
    } catch (error) {
      logger.error('Shopify connection test failed:', {
        error: (error as Error).message,
        tenantId: this.tenant?.id,
      });
      return false;
    }
  }
}

/**
 * Create Shopify client instance for a tenant
 */
export const createShopifyClient = (tenant: AuthenticatedRequest['tenant']): ShopifyClient => {
  return new ShopifyClient(tenant);
};
