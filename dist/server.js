"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const env_1 = require("./config/env");
const logger_1 = require("./utils/logger");
const client_1 = require("./db/client");
const errorHandler_1 = require("./middleware/errorHandler");
const routes_1 = require("./routes");
const swagger_1 = require("./docs/swagger");
const scheduler_1 = require("./services/scheduler");
const app = (0, express_1.default)();
app.use((0, helmet_1.default)({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", 'data:', 'https:'],
        },
    },
}));
app.use((0, cors_1.default)({
    origin: env_1.config.CORS_ORIGIN === '*' ? true : env_1.config.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'x-admin-key'],
}));
app.use((0, morgan_1.default)('combined', {
    stream: {
        write: (message) => logger_1.logger.info(message.trim()),
    },
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use('/docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Shopify Data Ingestion API Documentation',
}));
app.use(routes_1.apiRoutes);
app.get('/', (_req, res) => {
    res.json({
        success: true,
        message: 'Shopify Data Ingestion & Insights Service',
        version: '1.0.0',
        documentation: '/docs',
        health: '/healthz',
    });
});
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
const gracefulShutdown = async (signal) => {
    logger_1.logger.info(`Received ${signal}. Starting graceful shutdown...`);
    try {
        scheduler_1.schedulerService.stop();
        await (0, client_1.disconnectPrisma)();
        logger_1.logger.info('Graceful shutdown completed');
        process.exit(0);
    }
    catch (error) {
        logger_1.logger.error('Error during graceful shutdown:', error);
        process.exit(1);
    }
};
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
const startServer = async () => {
    try {
        await (0, client_1.initializeDatabase)();
        scheduler_1.schedulerService.start();
        const server = app.listen(env_1.config.PORT, () => {
            logger_1.logger.info(`Server running on port ${env_1.config.PORT}`);
            logger_1.logger.info(`Environment: ${env_1.config.NODE_ENV}`);
            logger_1.logger.info(`API Documentation: http://localhost:${env_1.config.PORT}/docs`);
            logger_1.logger.info(`Health Check: http://localhost:${env_1.config.PORT}/healthz`);
        });
        server.on('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                logger_1.logger.error(`Port ${env_1.config.PORT} is already in use`);
            }
            else {
                logger_1.logger.error('Server error:', error);
            }
            process.exit(1);
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
exports.default = app;
//# sourceMappingURL=server.js.map