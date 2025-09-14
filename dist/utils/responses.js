"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendInternalError = exports.sendForbidden = exports.sendUnauthorized = exports.sendNotFound = exports.sendValidationError = exports.sendError = exports.sendSuccess = void 0;
const logger_1 = require("./logger");
const sendSuccess = (res, data, statusCode = 200, meta) => {
    const response = {
        success: true,
        data,
        meta: {
            timestamp: new Date().toISOString(),
            ...meta,
        },
    };
    res.status(statusCode).json(response);
};
exports.sendSuccess = sendSuccess;
const sendError = (res, message, statusCode = 500, code, details) => {
    const response = {
        success: false,
        error: {
            message,
            ...(code && { code }),
            ...(details && { details }),
        },
        meta: {
            timestamp: new Date().toISOString(),
        },
    };
    logger_1.logger.error('API Error:', {
        message,
        code,
        statusCode,
        details,
    });
    res.status(statusCode).json(response);
};
exports.sendError = sendError;
const sendValidationError = (res, message, details) => {
    (0, exports.sendError)(res, message, 400, 'VALIDATION_ERROR', details);
};
exports.sendValidationError = sendValidationError;
const sendNotFound = (res, message = 'Resource not found') => {
    (0, exports.sendError)(res, message, 404, 'NOT_FOUND');
};
exports.sendNotFound = sendNotFound;
const sendUnauthorized = (res, message = 'Unauthorized') => {
    (0, exports.sendError)(res, message, 401, 'UNAUTHORIZED');
};
exports.sendUnauthorized = sendUnauthorized;
const sendForbidden = (res, message = 'Forbidden') => {
    (0, exports.sendError)(res, message, 403, 'FORBIDDEN');
};
exports.sendForbidden = sendForbidden;
const sendInternalError = (res, message = 'Internal server error') => {
    (0, exports.sendError)(res, message, 500, 'INTERNAL_ERROR');
};
exports.sendInternalError = sendInternalError;
//# sourceMappingURL=responses.js.map