import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('User authentication required', 401, ERROR_CODES.UNAUTHORIZED));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `User with role '${req.user.role}' is not authorized to access this resource`,
          403,
          ERROR_CODES.FORBIDDEN
        )
      );
    }

    next();
  };
}

export function authorize(allowedRoles: UserRole[]) {
  return requireRole(...allowedRoles);
}
