import { QRUtils } from '../utils/qr';
import { StudentRepository } from '../repositories/student.repository';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { QRPayload } from '../types';

export class QRService {
  private studentRepo = new StudentRepository();

  public async generateStudentQR(userId: string) {
    const student = await this.studentRepo.findByUserId(userId);
    if (!student || !student.active) {
      throw new AppError('Student profile not found or inactive', 404, ERROR_CODES.STUDENT_NOT_FOUND);
    }

    return QRUtils.generateQRPayload(student.studentId);
  }

  public verifyQR(qrData: string | QRPayload): QRPayload {
    return QRUtils.verifyQRPayload(qrData);
  }
}
