import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

export interface ErrorResponse {
  success: boolean;
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
  errors?: any;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpExceptionFilter');

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal Server Error';
    let errors: any = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resContent: any = exception.getResponse();
      
      if (typeof resContent === 'object') {
        message = resContent.message || exception.message;
        errors = resContent.errors || resContent.message;
      } else {
        message = resContent || exception.message;
      }
    } else if (exception.code && exception.code.startsWith('P20')) {
      // Handle Prisma Database Exceptions
      status = HttpStatus.BAD_REQUEST;
      message = 'Database Operation Constraint Violation';
      errors = exception.meta || undefined;
      this.logger.error(`Database Exception: ${exception.message}`, exception.stack);
    } else {
      // General runtime errors
      message = exception.message || 'An unexpected runtime error occurred.';
      this.logger.error(`Unhandled Exception: ${exception.message}`, exception.stack);
    }

    const errorResponse: ErrorResponse = {
      success: false,
      message: Array.isArray(errors) ? errors[0] : message,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...(errors && { errors }),
    };

    response.status(status).json(errorResponse);
  }
}
