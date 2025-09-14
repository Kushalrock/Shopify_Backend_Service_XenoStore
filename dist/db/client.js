"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeDatabase = exports.checkDatabaseHealth = exports.disconnectPrisma = exports.prisma = void 0;
const client_1 = require("@prisma/client");
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
exports.prisma = new client_1.PrismaClient({
    log: env_1.isDevelopment ? ['query', 'info', 'warn', 'error'] : ['error'],
    datasources: {
        db: {
            url: env_1.config.DATABASE_URL,
        },
    },
});
const disconnectPrisma = async () => {
    try {
        await exports.prisma.$disconnect();
        logger_1.logger.info('Prisma client disconnected successfully');
    }
    catch (error) {
        logger_1.logger.error('Error disconnecting Prisma client:', error);
    }
};
exports.disconnectPrisma = disconnectPrisma;
const checkDatabaseHealth = async () => {
    try {
        await exports.prisma.$queryRaw `SELECT 1`;
        return true;
    }
    catch (error) {
        logger_1.logger.error('Database health check failed:', error);
        return false;
    }
};
exports.checkDatabaseHealth = checkDatabaseHealth;
const initializeDatabase = async () => {
    try {
        await exports.prisma.$connect();
        logger_1.logger.info('Database connected successfully');
    }
    catch (error) {
        logger_1.logger.error('Failed to connect to database:', error);
        throw error;
    }
};
exports.initializeDatabase = initializeDatabase;
//# sourceMappingURL=client.js.map