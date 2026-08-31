import { WaitRequestRepository } from '../repositories/waitRequest.repository';
import { StudentRepository } from '../repositories/student.repository';
import { TripRepository } from '../repositories/trip.repository';
import { BusRepository } from '../repositories/bus.repository';
import { BoardingPointRepository } from '../repositories/boardingPoint.repository';
import { DriverRepository } from '../repositories/driver.repository';
import { NotificationService } from './notification.service';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { WaitRequest, WaitStatus } from '../types';
import { Logger } from '../utils/logger';

export class WaitRequestService {
  private waitRepo = new WaitRequestRepository();
  private studentRepo = new StudentRepository();
  private tripRepo = new TripRepository();
  private busRepo = new BusRepository();
  private boardingPointRepo = new BoardingPointRepository();
  private driverRepo = new DriverRepository();
  private notificationService = new NotificationService();

  public async createWaitRequest({
    studentUserId,
    tripId,
    busId,
    boardingPointId,
    requestedWaitMinutes = 5,
  }: {
    studentUserId: string;
    tripId?: string;
    busId?: string;
    boardingPointId?: string;
    requestedWaitMinutes?: number;
  }): Promise<WaitRequest> {
    const student = await this.studentRepo.findByUserId(studentUserId);
    if (!student || !student.active) {
      throw new AppError('Student profile not found or inactive', 404, ERROR_CODES.STUDENT_NOT_FOUND);
    }

    const effectiveBusId: string = busId || student.assignedBusId || '';
    let effectiveTripId: string = tripId || '';

    if (!effectiveTripId) {
      const activeTrip = await this.tripRepo.findActiveByBus(effectiveBusId);
      if (activeTrip) {
        effectiveTripId = activeTrip.tripId;
      } else {
        effectiveTripId = `trip_auto_${effectiveBusId}`;
      }
    }

    const effectiveBpId: string = boardingPointId || student.boardingPointId || 'BP_DEFAULT';
    const bp = await this.boardingPointRepo.findById(effectiveBpId);

    // Check for duplicate pending wait request
    const existing = await this.waitRepo.findActiveByStudentAndTrip(student.studentId, effectiveTripId);
    if (existing) {
      return existing; // Idempotent return
    }

    const requestId = `wait_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const request: WaitRequest = {
      requestId,
      studentId: student.studentId,
      tripId: effectiveTripId,
      busId: effectiveBusId,
      boardingPointId: effectiveBpId,
      boardingPoint: bp?.name || effectiveBpId,
      requestedWaitMinutes,
      requestedWaitTime: `${requestedWaitMinutes} minutes`,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };

    await this.waitRepo.create(request);

    // Notify assigned driver
    let targetDriverId: string | undefined;

    if (effectiveBusId) {
      const bus = await this.busRepo.findById(effectiveBusId);
      if (bus?.driverId) {
        targetDriverId = bus.driverId;
      }
    }

    if (!targetDriverId && effectiveTripId) {
      const trip = await this.tripRepo.findById(effectiveTripId);
      if (trip?.driverId) {
        targetDriverId = trip.driverId;
      }
    }

    if (targetDriverId) {
      const driver = await this.driverRepo.findById(targetDriverId);
      if (driver) {
        await this.notificationService.sendNotification({
          userId: driver.userId,
          title: 'Student Wait Request',
          body: `Student ${student.name} requested a wait of ${requestedWaitMinutes} mins at ${bp?.name || 'boarding point'}.`,
          type: 'WAITING_STUDENT',
          data: {
            requestId,
            studentId: student.studentId,
            boardingPointId: effectiveBpId,
            requestedWaitMinutes: String(requestedWaitMinutes),
          },
        });
      } else {
        Logger.warn('Wait request notification skipped: Driver record not found for driverId', {
          targetDriverId,
          requestId,
        });
      }
    } else {
      Logger.warn('Wait request notification skipped: Could not resolve driver from bus or trip', {
        effectiveBusId,
        effectiveTripId,
        requestId,
      });
    }

    Logger.info('Wait request created', { requestId, studentId: student.studentId, requestedWaitMinutes });

    return request;
  }

  public async acceptWaitRequest(requestId: string, driverUserId: string, userRole: string): Promise<WaitRequest> {
    const request = await this.waitRepo.findById(requestId);
    if (!request) throw new AppError('Wait request not found', 404, ERROR_CODES.WAIT_REQUEST_NOT_FOUND);

    // Validate driver authorization if caller is driver
    if (userRole === 'DRIVER') {
      const driver = await this.driverRepo.findByUserId(driverUserId);
      if (!driver || !driver.active) {
        throw new AppError('Driver not authorized', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
      }
      if (request.busId && driver.assignedBusId !== request.busId) {
        throw new AppError('Driver not assigned to the requested bus', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
      }
    }

    const now = new Date().toISOString();
    const updates: Partial<WaitRequest> = {
      status: 'ACCEPTED',
      respondedBy: driverUserId,
      respondedAt: now,
      updatedAt: now,
    };

    await this.waitRepo.update(requestId, updates);

    // Notify student
    const student = await this.studentRepo.findById(request.studentId);
    if (student) {
      await this.notificationService.sendNotification({
        userId: student.userId,
        title: 'Wait Request Accepted',
        body: `Driver has accepted your request to wait ${request.requestedWaitMinutes || 5} minutes. Please board promptly!`,
        type: 'WAIT_ACCEPTED',
        data: {
          requestId,
          status: 'ACCEPTED',
        },
      });
    }

    Logger.info('Wait request accepted', { requestId, studentId: request.studentId });

    return { ...request, ...updates };
  }

  public async rejectWaitRequest(requestId: string, driverUserId: string, userRole: string, reason?: string): Promise<WaitRequest> {
    const request = await this.waitRepo.findById(requestId);
    if (!request) throw new AppError('Wait request not found', 404, ERROR_CODES.WAIT_REQUEST_NOT_FOUND);

    // Validate driver authorization if caller is driver
    if (userRole === 'DRIVER') {
      const driver = await this.driverRepo.findByUserId(driverUserId);
      if (!driver || !driver.active) {
        throw new AppError('Driver not authorized', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
      }
      if (request.busId && driver.assignedBusId !== request.busId) {
        throw new AppError('Driver not assigned to the requested bus', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
      }
    }

    const now = new Date().toISOString();
    const updates: Partial<WaitRequest> = {
      status: 'REJECTED',
      respondedBy: driverUserId,
      respondedAt: now,
      updatedAt: now,
    };

    await this.waitRepo.update(requestId, updates);

    // Notify student
    const student = await this.studentRepo.findById(request.studentId);
    if (student) {
      await this.notificationService.sendNotification({
        userId: student.userId,
        title: 'Wait Request Declined',
        body: `Driver is unable to hold the bus.${reason ? ` Reason: ${reason}` : ''}`,
        type: 'WAIT_REJECTED',
        data: {
          requestId,
          status: 'REJECTED',
          reason: reason || '',
        },
      });
    }

    Logger.info('Wait request rejected', { requestId, studentId: request.studentId });

    return { ...request, ...updates };
  }

  public async updateWaitRequestStatus(requestId: string, status: WaitStatus): Promise<WaitRequest> {
    const request = await this.waitRepo.findById(requestId);
    if (!request) throw new AppError('Wait request not found', 404, ERROR_CODES.WAIT_REQUEST_NOT_FOUND);

    const now = new Date().toISOString();
    await this.waitRepo.update(requestId, { status, updatedAt: now });

    if (status === 'MISSED') {
      const student = await this.studentRepo.findById(request.studentId);
      if (student) {
        await this.notificationService.sendNotification({
          userId: student.userId,
          title: 'Missed Transport Alert',
          body: `Notice: You were recorded as MISSED for trip ${request.tripId}. Contact Transport office if assistance is required.`,
          type: 'MISSED_STUDENT',
          data: {
            tripId: request.tripId,
            studentId: request.studentId,
          },
        });
      }
    }

    return { ...request, status, updatedAt: now };
  }

  public async getWaitRequestsByTrip(tripId: string): Promise<WaitRequest[]> {
    return this.waitRepo.findByTrip(tripId);
  }

  public async getWaitRequestsByStudent(studentId: string): Promise<WaitRequest[]> {
    return this.waitRepo.findByStudent(studentId);
  }

  public async getAllWaitRequests(): Promise<WaitRequest[]> {
    return this.waitRepo.listAll();
  }
}
