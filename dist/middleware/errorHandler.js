"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = exports.notFoundHandler = exports.errorHandler = exports.AppError = void 0;
const zod_1 = require("zod");
const logger_1 = require("../utils/logger");
const responses_1 = require("../utils/responses");
class AppError extends Error {
    statusCode;
    code;
    isOperational;
    constructor(message, statusCode = 500, code = 'APP_ERROR') {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
const errorHandler = (error, req, res, _next) => {
    logger_1.logger.error('Error occurred:', {
        error: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
    });
    if (error.constructor?.name === 'PrismaClientKnownRequestError') {
        handlePrismaError(error, res);
        return;
    }
    if (error.constructor?.name === 'PrismaClientValidationError') {
        (0, responses_1.sendValidationError)(res, 'Invalid data provided', error.message);
        return;
    }
    if (error instanceof zod_1.ZodError) {
        const details = error.issues.map(err => ({
            field: err.path.join('.'),
            message: err.message,
        }));
        (0, responses_1.sendValidationError)(res, 'Validation failed', details);
        return;
    }
    if (error instanceof AppError) {
        (0, responses_1.sendError)(res, error.message, error.statusCode, error.code);
        return;
    }
    (0, responses_1.sendInternalError)(res, error.message);
};
exports.errorHandler = errorHandler;
const handlePrismaError = (error, res) => {
    switch (error.code) {
        case 'P2002':
            (0, responses_1.sendError)(res, 'A record with this information already exists', 409, 'DUPLICATE_RECORD');
            break;
        case 'P2025':
            (0, responses_1.sendError)(res, 'Record not found', 404, 'NOT_FOUND');
            break;
        case 'P2003':
            (0, responses_1.sendError)(res, 'Foreign key constraint failed', 400, 'FOREIGN_KEY_CONSTRAINT');
            break;
        case 'P2014':
            (0, responses_1.sendError)(res, 'Invalid ID provided', 400, 'INVALID_ID');
            break;
        default:
            (0, responses_1.sendInternalError)(res, 'Database operation failed');
    }
};
const notFoundHandler = (req, res) => {
    (0, responses_1.sendError)(res, `Route ${req.originalUrl} not found`, 404, 'ROUTE_NOT_FOUND');
};
exports.notFoundHandler = notFoundHandler;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
//# sourceMappingURL=errorHandler.js.map