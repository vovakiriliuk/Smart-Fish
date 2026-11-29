import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = 'Internal server error';
    let details: unknown = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      code = HttpStatus[status] ?? 'ERROR';
      message = exception.message;

      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (isRecord(body)) {
        if (Array.isArray(body.message)) {
          message = 'Validation failed';
          details = body.message;
        } else if (typeof body.message === 'string') {
          message = body.message;
        }
        if (typeof body.code === 'string') code = body.code;
      }
    } else if (isRecord(exception) && exception.code === 11000) {
      status = HttpStatus.CONFLICT;
      code = 'DUPLICATE_KEY';
      message = 'Resource already exists';
      details = exception.keyValue ?? null;
    } else if (isRecord(exception) && exception.name === 'CastError') {
      status = HttpStatus.BAD_REQUEST;
      code = 'INVALID_ID';
      message = 'Invalid identifier';
    } else {
      this.logger.error(exception);
    }

    res
      .status(status)
      .json({ success: false, error: { code, message, details } });
  }
}
