import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';

export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Resource not found - ${req.originalUrl}`, 404, ERROR_CODES.RESOURCE_NOT_FOUND));
}
