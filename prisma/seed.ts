import { PrismaClient } from '@prisma/client';
import { logger } from '../src/utils/logger';
import { createShopifyClient } from '../src/services/shopifyClient';
import { customersService } from '../src/modules/customers/customers.service';
import { productsService } from '../src/modules/products/products.service';
import { ordersService } from '../src/modules/orders/orders.service';

const prisma = new PrismaClient();

/**
 * Seed script that fetches real data from your Shopify store
 */
async function main() {
  logger.info('Starting database seeding with real Shopify data...');

  try {
    // Check if we have Shopify credentials
    const shopUrl = process.env['SHOPIFY_SHOP_URL'];
    const accessToken = process.env['SHOPIFY_ACCESS_TOKEN'];
    const tenantName = process.env['SHOPIFY_TENANT_NAME'] || 'My Shopify Store';

    if (!shopUrl || !accessToken) {
      logger.error('Missing Shopify credentials in environment variables');
      logger.error('Please set SHOPIFY_SHOP_URL and SHOPIFY_ACCESS_TOKEN in your .env file');
      throw new Error('Missing Shopify credentials');
    }

    // Create tenant with your actual Shopify store info
    const tenant = await prisma.tenant.create({
      data: {
        name: tenantName,
        shopUrl: shopUrl.replace('https://', '').replace('http://', ''), // Remove protocol
        apiKey: `api-key-${Date.now()}`, // Generate unique API key
        accessToken: accessToken,
      },
    });

    logger.info('Created tenant:', { 
      tenantId: tenant.id, 
      name: tenant.name, 
      shopUrl: tenant.shopUrl 
    });

    // Test connection to Shopify
    const shopifyClient = createShopifyClient(tenant);
    const isConnected = await shopifyClient.testConnection();
    
    if (!isConnected) {
      logger.error('Failed to connect to Shopify store. Please check your credentials.');
      throw new Error('Shopify connection failed');
    }

    logger.info('Successfully connected to Shopify store');

    // Fetch and sync real data from Shopify
    logger.info('Fetching customers from Shopify...');
    const customerResult = await customersService.syncFromShopify(tenant);
    logger.info('Customer sync completed:', customerResult);

    logger.info('Fetching products from Shopify...');
    const productResult = await productsService.syncFromShopify(tenant);
    logger.info('Product sync completed:', productResult);

    logger.info('Fetching orders from Shopify...');
    const orderResult = await ordersService.syncFromShopify(tenant);
    logger.info('Order sync completed:', orderResult);

    // Get summary of synced data
    const [customerCount, productCount, orderCount] = await Promise.all([
      prisma.customer.count({ where: { tenantId: tenant.id } }),
      prisma.product.count({ where: { tenantId: tenant.id } }),
      prisma.order.count({ where: { tenantId: tenant.id } }),
    ]);

    logger.info('Database seeding completed successfully!');
    logger.info('Synced data summary:', {
      customers: customerCount,
      products: productCount,
      orders: orderCount,
    });
    logger.info('Tenant API key:', tenant.apiKey);
    logger.info('You can now use this API key to access your store data via the API');

  } catch (error) {
    logger.error('Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    logger.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
