# Shopify Data Ingestion & Insights Service

A production-ready, multi-tenant Node.js backend service for ingesting and analyzing Shopify data including customers, products, and orders. Built with TypeScript, Express, Prisma ORM, and designed for deployment on platforms like Render, Heroku, Railway, or Vercel.

## 🚀 Features

- **Multi-tenant Architecture**: Isolated data per tenant with secure API key authentication
- **Automated Data Sync**: Scheduled synchronization with Shopify APIs every 30 minutes
- **Comprehensive Analytics**: Revenue trends, customer insights, and order analytics
- **RESTful API**: Well-documented endpoints with Swagger documentation
- **Production Ready**: Error handling, logging, validation, and security best practices
- **Prisma Accelerate Support**: Optimized database queries with connection pooling

## 📋 Prerequisites

- Node.js 18+ and npm 8+
- PostgreSQL database
- Prisma Accelerate connection string (recommended)
- Shopify store with API access
- Shopify access token (starts with `shpat_`)

## 🔑 Shopify Setup

To fetch real data from your Shopify store, you'll need:

1. **Shopify Access Token**: Create a private app in your Shopify admin
   - Go to Apps → App and sales channel settings → Develop apps
   - Create a new app and generate an access token
   - Grant permissions for: `read_customers`, `read_products`, `read_orders`

2. **Store URL**: Your Shopify store URL (e.g., `https://your-store.myshopify.com`)

3. **Environment Variables**: Set these in your `.env` file:
   ```bash
   SHOPIFY_SHOP_URL="https://your-store.myshopify.com"
   SHOPIFY_ACCESS_TOKEN="shpat_your_access_token_here"
   SHOPIFY_TENANT_NAME="My Shopify Store"  # Optional
   ```

## 🛠️ Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd shopify-data-ingestion-service
   npm install
   ```

2. **Environment setup:**
   ```bash
   # Option A: Use the interactive setup script (recommended)
   npm run setup
   
   # Option B: Manual setup
   cp .env.example .env
   # Edit .env with your Prisma Accelerate connection string and Shopify credentials
   ```

3. **Database setup:**
   ```bash
   # Generate Prisma client
   npm run prisma:generate
   
   # Run database migrations
   npm run prisma:migrate
   
   # Seed with real data from your Shopify store
   npm run prisma:seed
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | 3000 | No |
| `NODE_ENV` | Environment | development | No |
| `DATABASE_URL` | Prisma Accelerate connection string | - | Yes |
| `PRISMA_ACCELERATE` | Enable Prisma Accelerate | false | No |
| `ADMIN_API_KEY` | Admin key for tenant management | - | No |
| `SYNC_CRON_EXPRESSION` | Sync schedule | `*/30 * * * *` | No |
| `LOG_LEVEL` | Logging level | info | No |
| `CORS_ORIGIN` | CORS origin | * | No |

### Prisma Accelerate Setup

1. Sign up for [Prisma Accelerate](https://www.prisma.io/accelerate)
2. Create a new project and get your connection string
3. Set `DATABASE_URL` to your Prisma Accelerate connection string
4. Set `PRISMA_ACCELERATE=true` in your environment

## 📚 API Documentation

Once the server is running, visit:
- **Swagger UI**: `http://localhost:3000/docs`
- **Health Check**: `http://localhost:3000/healthz`

## 🔑 Authentication

The API uses API key authentication:

- **Tenant API Key**: Required for tenant-specific operations
- **Admin API Key**: Required for tenant management operations

### Headers

```bash
# For tenant operations
x-api-key: your-tenant-api-key

# For admin operations
x-admin-key: your-admin-api-key
```

## 📖 API Endpoints

### Tenant Management

```bash
# Create a new tenant
POST /api/tenants
{
  "name": "My Shopify Store",
  "shopUrl": "my-store.myshopify.com",
  "accessToken": "shpat_1234567890abcdef"
}

# Get all tenants
GET /api/tenants

# Get tenant by ID
GET /api/tenants/{tenantId}

# Update tenant
PUT /api/tenants/{tenantId}
{
  "name": "Updated Store Name"
}

# Delete tenant
DELETE /api/tenants/{tenantId}

# Test tenant connection
POST /api/tenants/{tenantId}/test-connection
```

### Data Ingestion

```bash
# Sync customers from Shopify
POST /api/ingest/{tenantId}/customers
Headers: x-api-key: your-tenant-api-key

# Sync products from Shopify
POST /api/ingest/{tenantId}/products
Headers: x-api-key: your-tenant-api-key

# Sync orders from Shopify
POST /api/ingest/{tenantId}/orders
Headers: x-api-key: your-tenant-api-key
```

### Data Retrieval

```bash
# Get customers
GET /api/customers/{tenantId}?page=1&limit=20&search=john
Headers: x-api-key: your-tenant-api-key

# Get products
GET /api/products/{tenantId}?page=1&limit=20&minPrice=10&maxPrice=100
Headers: x-api-key: your-tenant-api-key

# Get orders
GET /api/orders/{tenantId}?page=1&limit=20&from=2024-01-01&to=2024-01-31
Headers: x-api-key: your-tenant-api-key
```

### Analytics & Metrics

```bash
# Get tenant summary
GET /api/metrics/{tenantId}/summary
Headers: x-api-key: your-tenant-api-key

# Get top customers
GET /api/metrics/{tenantId}/top-customers?limit=5
Headers: x-api-key: your-tenant-api-key

# Get orders by date
GET /api/metrics/{tenantId}/orders-by-date?from=2024-01-01&to=2024-01-31
Headers: x-api-key: your-tenant-api-key

# Get revenue trends
GET /api/metrics/{tenantId}/revenue-trends?months=12
Headers: x-api-key: your-tenant-api-key
```

## 🚀 Deployment

### Render

1. Connect your GitHub repository to Render
2. Set environment variables in Render dashboard
3. Deploy automatically on push to main branch

### Heroku

1. Create a new Heroku app
2. Add PostgreSQL addon
3. Set environment variables
4. Deploy using Git

```bash
# Heroku deployment
heroku create your-app-name
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set DATABASE_URL="your-database-url"
git push heroku main
```

### Railway

1. Connect your GitHub repository to Railway
2. Set environment variables
3. Deploy automatically

### Vercel

1. Connect your GitHub repository to Vercel
2. Set environment variables
3. Deploy automatically

## 📊 Example Usage

### 1. Create a Tenant

```bash
curl -X POST http://localhost:3000/api/tenants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Shopify Store",
    "shopUrl": "my-store.myshopify.com",
    "accessToken": "shpat_1234567890abcdef"
  }'
```

### 2. Sync Data

```bash
# Sync customers
curl -X POST http://localhost:3000/api/ingest/{tenantId}/customers \
  -H "x-api-key: your-tenant-api-key"

# Sync products
curl -X POST http://localhost:3000/api/ingest/{tenantId}/products \
  -H "x-api-key: your-tenant-api-key"

# Sync orders
curl -X POST http://localhost:3000/api/ingest/{tenantId}/orders \
  -H "x-api-key: your-tenant-api-key"
```

### 3. Get Analytics

```bash
# Get summary metrics
curl -X GET http://localhost:3000/api/metrics/{tenantId}/summary \
  -H "x-api-key: your-tenant-api-key"

# Get top customers
curl -X GET http://localhost:3000/api/metrics/{tenantId}/top-customers?limit=5 \
  -H "x-api-key: your-tenant-api-key"
```

## 🔄 Automated Sync

The service includes a built-in scheduler that automatically syncs data every 30 minutes. You can also trigger manual syncs:

```bash
# Manual sync for specific tenant
curl -X POST http://localhost:3000/api/sync/{tenantId} \
  -H "x-admin-key: your-admin-api-key"

# Manual sync for all tenants
curl -X POST http://localhost:3000/api/sync \
  -H "x-admin-key: your-admin-api-key"
```

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm start              # Start production server

# Database
npm run prisma:generate # Generate Prisma client
npm run prisma:migrate  # Run migrations
npm run prisma:deploy   # Deploy migrations
npm run prisma:studio   # Open Prisma Studio
npm run prisma:seed     # Seed database
npm run prisma:reset    # Reset database

# Code Quality
npm run lint           # Run ESLint
npm run lint:fix       # Fix ESLint errors
npm run format         # Format code with Prettier
npm run format:check   # Check code formatting
```

### Project Structure

```
src/
├── config/           # Environment configuration
├── db/              # Database client
├── middleware/       # Express middleware
├── modules/         # Feature modules
│   ├── tenants/     # Tenant management
│   ├── customers/   # Customer operations
│   ├── products/    # Product operations
│   ├── orders/      # Order operations
│   └── metrics/     # Analytics & reporting
├── services/        # Business logic services
├── utils/           # Utility functions
├── docs/            # Swagger documentation
├── routes/          # API routes
└── server.ts        # Main server file
```

## 🔒 Security Features

- **API Key Authentication**: Secure tenant isolation
- **Input Validation**: Zod schema validation
- **SQL Injection Protection**: Prisma ORM
- **CORS Configuration**: Configurable origins
- **Helmet Security**: Security headers
- **Rate Limiting**: Configurable request limits
- **Error Handling**: Secure error responses

## 📈 Monitoring & Logging

- **Structured Logging**: Pino logger with JSON output
- **Request Logging**: Morgan HTTP request logger
- **Health Checks**: `/healthz` endpoint
- **Error Tracking**: Centralized error handling
- **Performance Monitoring**: Request timing and database queries

## 🚧 Known Limitations

- **Single Database Multi-tenant**: All tenants share the same database
- **Scheduler vs Webhooks**: Uses polling instead of real-time webhooks
- **Rate Limiting**: Basic rate limiting implementation
- **Authentication**: API key only (no OAuth/JWT)

## 📄 License

MIT License - see LICENSE file for details.

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation at `/docs`
- Review the health check at `/healthz`

---

**Built with ❤️ using TypeScript, Express, Prisma, and modern Node.js best practices.**
