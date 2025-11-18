import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponseDto } from '../dto/api-response.dto';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponseDto<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponseDto<T>> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse();

    return next.handle().pipe(
      map((data) => {
        const statusCode = response.statusCode;
        const message = this.getDefaultMessage(statusCode, request.method);

        // If it's already formatted with our structure, return as is
        if (data && typeof data === 'object' && 'statusCode' in data) {
          return data as ApiResponseDto<T>;
        }

        return new ApiResponseDto({
          message,
          data: data || null,
          statusCode,
          error: null,
        });
      }),
    );
  }

  private getDefaultMessage(statusCode: number, method: string): string {
    const messages = {
      200: method === 'GET' ? 'Success' : 'Operation completed successfully',
      201: 'Resource created successfully',
      204: 'Resource deleted successfully',
    };

    return messages[statusCode] || 'Request processed';
  }
}