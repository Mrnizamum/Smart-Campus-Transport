import { ComplaintRepository } from '../repositories/complaint.repository';
import { StudentRepository } from '../repositories/student.repository';
import { BusRepository } from '../repositories/bus.repository';
import { NotificationService } from './notification.service';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { Complaint, ComplaintCategory, ComplaintStatus } from '../types';
import { Logger } from '../utils/logger';

export class ComplaintService {
  private complaintRepo = new ComplaintRepository();
  private studentRepo = new StudentRepository();
  private busRepo = new BusRepository();
  private notificationService = new NotificationService();

  public async createComplaint({
    studentUserId,
    busId,
    category,
    description,
    photoUrl,
  }: {
    studentUserId: string;
    busId: string;
    category: ComplaintCategory;
    description: string;
    photoUrl?: string;
  }): Promise<Complaint> {
    const student = await this.studentRepo.findByUserId(studentUserId);
    if (!student || !student.active) {
      throw new AppError('Student profile not found or inactive', 404, ERROR_CODES.STUDENT_NOT_FOUND);
    }

    const bus = await this.busRepo.findById(busId);
    if (!bus) {
      throw new AppError(`Bus ${busId} not found`, 404, ERROR_CODES.BUS_NOT_FOUND);
    }

    const complaintId = `cmp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const complaint: Complaint = {
      complaintId,
      studentId: student.studentId,
      busId,
      category,
      description,
      photoUrl,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };

    await this.complaintRepo.create(complaint);

    Logger.info('Complaint submitted successfully', {
      complaintId,
      studentId: student.studentId,
      busId,
      category,
    });

    return complaint;
  }

  public async getComplaints(filters?: {
    studentId?: string;
    busId?: string;
    category?: string;
    status?: string;
  }): Promise<Complaint[]> {
    const all = await this.complaintRepo.listAll();
    return all.filter((item) => {
      if (filters?.studentId && item.studentId !== filters.studentId) return false;
      if (filters?.busId && item.busId !== filters.busId) return false;
      if (filters?.category && item.category !== filters.category) return false;
      if (filters?.status && item.status !== filters.status) return false;
      return true;
    });
  }

  public async getComplaintById(complaintId: string): Promise<Complaint> {
    const complaint = await this.complaintRepo.findById(complaintId);
    if (!complaint) {
      throw new AppError('Complaint not found', 404, ERROR_CODES.COMPLAINT_NOT_FOUND);
    }
    return complaint;
  }

  public async updateComplaintStatus({
    complaintId,
    status,
    adminResponse,
  }: {
    complaintId: string;
    status: ComplaintStatus;
    adminResponse?: string;
  }): Promise<Complaint> {
    const complaint = await this.getComplaintById(complaintId);

    const now = new Date().toISOString();
    const updates: Partial<Complaint> = {
      status,
      updatedAt: now,
    };

    if (adminResponse !== undefined) {
      updates.adminResponse = adminResponse;
    }

    if (status === 'RESOLVED') {
      updates.resolvedAt = now;
    }

    await this.complaintRepo.update(complaintId, updates);

    // If resolved, notify student
    if (status === 'RESOLVED') {
      const student = await this.studentRepo.findById(complaint.studentId);
      if (student) {
        await this.notificationService.sendNotification({
          userId: student.userId,
          title: 'Complaint Resolved',
          body: `Your complaint (${complaint.category}) regarding Bus ${complaint.busId} has been resolved.${adminResponse ? ` Admin Response: "${adminResponse}"` : ''}`,
          type: 'COMPLAINT_RESOLVED',
          data: {
            complaintId,
            status,
            busId: complaint.busId,
          },
        });
      }
    }

    Logger.info('Complaint status updated', { complaintId, status });

    return {
      ...complaint,
      ...updates,
    };
  }
}
