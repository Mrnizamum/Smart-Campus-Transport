import { Request, Response, NextFunction } from 'express';
import { auth } from '../config/firebase';
import { UserRepository } from '../repositories/user.repository';
import { StudentRepository } from '../repositories/student.repository';
import { DriverRepository } from '../repositories/driver.repository';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { Logger } from '../utils/logger';

const userRepo = new UserRepository();
const studentRepo = new StudentRepository();
const driverRepo = new DriverRepository();

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authorization header missing or invalid format', 401, ERROR_CODES.UNAUTHORIZED);
    }

    const token = authHeader.split('Bearer ')[1].trim();

    let uid: string;
    let email: string | undefined;

    // Support Test Mode Token (e.g., Bearer TEST_TOKEN:uid)
    if (process.env.NODE_ENV === 'test' && token.startsWith('TEST_TOKEN:')) {
      const parts = token.split(':');
      uid = parts[1];
      email = `${uid.toLowerCase()}@example.com`;
    } else {
      try {
        const decodedToken = await auth.verifyIdToken(token);
        uid = decodedToken.uid;
        email = decodedToken.email;
      } catch (err: any) {
        Logger.warn('Firebase Token Verification Failed', { error: err.message });
        throw new AppError('Invalid or expired Firebase ID token', 401, ERROR_CODES.INVALID_TOKEN);
      }
    }

    const userProfile = await userRepo.findById(uid);
    if (!userProfile || !userProfile.active) {
      throw new AppError('User account not found or deactivated', 403, ERROR_CODES.FORBIDDEN);
    }

    let studentId: string | undefined;
    let driverId: string | undefined;

    if (userProfile.role === 'STUDENT') {
      const student = await studentRepo.findByUserId(uid);
      if (student) studentId = student.studentId;
    } else if (userProfile.role === 'DRIVER') {
      const driver = await driverRepo.findByUserId(uid);
      if (driver) driverId = driver.driverId;
    }

    req.user = {
      uid,
      email: email || userProfile.email,
      role: userProfile.role,
      studentId,
      driverId,
    };

    next();
  } catch (error) {
    next(error);
  }
}
