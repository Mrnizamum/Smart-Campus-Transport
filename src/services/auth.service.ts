import { UserRepository } from '../repositories/user.repository';
import { StudentRepository } from '../repositories/student.repository';
import { DriverRepository } from '../repositories/driver.repository';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';

export class AuthService {
  private userRepo = new UserRepository();
  private studentRepo = new StudentRepository();
  private driverRepo = new DriverRepository();

  public async getAuthenticatedUserProfile(uid: string) {
    const user = await this.userRepo.findById(uid);
    if (!user) {
      throw new AppError('User profile not found in database', 404, ERROR_CODES.RESOURCE_NOT_FOUND);
    }

    let studentProfile = null;
    let driverProfile = null;

    if (user.role === 'STUDENT') {
      studentProfile = await this.studentRepo.findByUserId(uid);
    } else if (user.role === 'DRIVER') {
      driverProfile = await this.driverRepo.findByUserId(uid);
    }

    return {
      user,
      student: studentProfile,
      driver: driverProfile,
    };
  }
}
