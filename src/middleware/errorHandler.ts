import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { Logger } from '../utils/logger';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err instanceof AppError ? err.statusCode : err.status || 500;
  const errorCode = err instanceof AppError ? err.errorCode : ERROR_CODES.INTERNAL_SERVER_ERROR;
  const message = err.message || 'An unexpected error occurred';
  const details = err instanceof AppError ? err.details : undefined;

  if (statusCode >= 500) {
    Logger.error('Unhandled System Error', {
      error: message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  } else {
    Logger.warn('Operational API Error', {
      statusCode,
      errorCode,
      message,
    });
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
      ...(details ? { details } : {}),
    },
  });
}
