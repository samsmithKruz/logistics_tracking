import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponseDto, ErrorDetailDto } from '../dto/api-response.dto';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    const exceptionResponse = exception.getResponse();
    const errorDetail = this.createErrorDetail(exceptionResponse, status);

    const errorResponse = new ApiResponseDto({
      message: this.extractMessage(exceptionResponse),
      data: null,
      statusCode: status,
      error: errorDetail,
    });

    response.status(status).json(errorResponse);
  }

  private createErrorDetail(exceptionResponse: any, status: number): ErrorDetailDto {
    const domain = this.getErrorDomain(status);
    const message = this.extractMessage(exceptionResponse);
    const reason = this.extractErrorCode(exceptionResponse);

    return {
      domain,
      message,
      reason,
    };
  }

  private getErrorDomain(status: number): string {
    const domains = {
      400: 'validation',
      401: 'auth',
      403: 'auth',
      404: 'resource',
      409: 'resource',
      422: 'validation',
      429: 'rate_limit',
      500: 'server',
      503: 'server',
    };

    return domains[status] || 'general';
  }

  private extractMessage(exceptionResponse: any): string {
    if (typeof exceptionResponse === 'string') {
      return exceptionResponse;
    }
    if (typeof exceptionResponse === 'object' && exceptionResponse.message) {
      return Array.isArray(exceptionResponse.message)
        ? exceptionResponse.message[0]
        : exceptionResponse.message;
    }
    return 'An error occurred';
  }

  private extractErrorCode(exceptionResponse: any): string {
    if (typeof exceptionResponse === 'object' && exceptionResponse.error) {
      return exceptionResponse.error;
    }
    return 'UNKNOWN_ERROR';
  }
}

// Global exception filter for unhandled errors
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = HttpStatus.INTERNAL_SERVER_ERROR;

    const errorResponse = new ApiResponseDto({
      message: 'Internal server error',
      data: null,
      statusCode: status,
      error: {
        domain: 'server',
        message: 'An unexpected error occurred',
        reason: 'INTERNAL_ERROR',
      },
    });

    response.status(status).json(errorResponse);
  }
}