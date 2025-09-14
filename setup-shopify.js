#!/usr/bin/env node

/**
 * Setup script to help configure Shopify credentials
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

console.log('🛍️  Shopify Data Ingestion Service Setup');
console.log('==========================================\n');

async function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function main() {
  try {
    console.log('This script will help you set up your Shopify credentials for the seed script.\n');
    
    const shopUrl = await askQuestion('Enter your Shopify store URL (e.g., https://your-store.myshopify.com): ');
    const accessToken = await askQuestion('Enter your Shopify access token (starts with shpat_): ');
    const tenantName = await askQuestion('Enter a name for your tenant (optional, press Enter for default): ') || 'My Shopify Store';
    
    // Validate inputs
    if (!shopUrl || !accessToken) {
      console.log('❌ Error: Both shop URL and access token are required');
      process.exit(1);
    }
    
    if (!shopUrl.includes('myshopify.com')) {
      console.log('⚠️  Warning: The shop URL should contain "myshopify.com"');
    }
    
    if (!accessToken.startsWith('shpat_')) {
      console.log('⚠️  Warning: The access token should start with "shpat_"');
    }
    
    // Create .env file
    const envContent = `# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
# Use Prisma Accelerate connection string format
DATABASE_URL="prisma+postgres://username:password@host:port/database?schema=public"

# Prisma Accelerate Configuration
# Set to true if using Prisma Accelerate
PRISMA_ACCELERATE=true

# Admin API Key (optional, for tenant management)
# Generate a secure random string for production
ADMIN_API_KEY="admin-secret-key-1234567890abcdef"

# Shopify Store Configuration (for seeding with real data)
SHOPIFY_SHOP_URL="${shopUrl}"
SHOPIFY_ACCESS_TOKEN="${accessToken}"
SHOPIFY_TENANT_NAME="${tenantName}"

# Scheduler Configuration
# Cron expression for automatic sync (default: every 30 minutes)
SYNC_CRON_EXPRESSION="*/30 * * * *"

# Logging Configuration
# Log level: error, warn, info, debug
LOG_LEVEL=info

# CORS Configuration
# Set to * for development, specific origins for production
CORS_ORIGIN="*"

# Rate Limiting (optional)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
`;

    fs.writeFileSync('.env', envContent);
    
    console.log('\n✅ Success! Created .env file with your Shopify credentials');
    console.log('\nNext steps:');
    console.log('1. Update your DATABASE_URL in .env with your actual Prisma Accelerate connection string');
    console.log('2. Run: npm run prisma:generate');
    console.log('3. Run: npm run prisma:migrate');
    console.log('4. Run: npm run prisma:seed (this will fetch real data from your Shopify store)');
    console.log('5. Run: npm run dev');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();
