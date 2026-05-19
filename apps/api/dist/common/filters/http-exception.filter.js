"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let HttpExceptionFilter = class HttpExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger('HttpExceptionFilter');
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal Server Error';
        let errors = undefined;
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const resContent = exception.getResponse();
            if (typeof resContent === 'object') {
                message = resContent.message || exception.message;
                errors = resContent.errors || resContent.message;
            }
            else {
                message = resContent || exception.message;
            }
        }
        else if (exception.code && exception.code.startsWith('P20')) {
            status = common_1.HttpStatus.BAD_REQUEST;
            message = 'Database Operation Constraint Violation';
            errors = exception.meta || undefined;
            this.logger.error(`Database Exception: ${exception.message}`, exception.stack);
        }
        else {
            message = exception.message || 'An unexpected runtime error occurred.';
            this.logger.error(`Unhandled Exception: ${exception.message}`, exception.stack);
        }
        const errorResponse = {
            success: false,
            message: Array.isArray(errors) ? errors[0] : message,
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            ...(errors && { errors }),
        };
        response.status(status).json(errorResponse);
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = __decorate([
    (0, common_1.Catch)()
], HttpExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map