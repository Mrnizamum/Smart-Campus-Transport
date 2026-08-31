import { BreakdownRepository } from '../repositories/breakdown.repository';
import { TripRepository } from '../repositories/trip.repository';
import { BusRepository } from '../repositories/bus.repository';
import { DriverRepository } from '../repositories/driver.repository';
import { StudentRepository } from '../repositories/student.repository';
import { UserRepository } from '../repositories/user.repository';
import { NotificationService } from './notification.service';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { Breakdown, BreakdownIssueType, BreakdownStatus, LocationCoordinates } from '../types';
import { Logger } from '../utils/logger';

export class BreakdownService {
  private breakdownRepo = new BreakdownRepository();
  private tripRepo = new TripRepository();
  private busRepo = new BusRepository();
  private driverRepo = new DriverRepository();
  private studentRepo = new StudentRepository();
  private userRepo = new UserRepository();
  private notificationService = new NotificationService();

  public async reportBreakdown({
    driverUserId,
    tripId,
    busId,
    issueType = 'OTHER',
    location,
    description,
    replacementBusId,
  }: {
    driverUserId: string;
    tripId?: string;
    busId: string;
    issueType?: BreakdownIssueType;
    location: LocationCoordinates;
    description: string;
    replacementBusId?: string;
  }): Promise<Breakdown> {
    const driver = await this.driverRepo.findByUserId(driverUserId);
    if (!driver) throw new AppError('Driver profile not found', 404, ERROR_CODES.DRIVER_NOT_FOUND);

    let effectiveTripId = tripId;
    if (!effectiveTripId) {
      const activeTrip = await this.tripRepo.findActiveByBus(busId);
      if (activeTrip) {
        effectiveTripId = activeTrip.tripId;
      }
    }

    if (effectiveTripId) {
      const trip = await this.tripRepo.findById(effectiveTripId);
      if (trip && trip.driverId !== driver.driverId) {
        throw new AppError('Driver not authorized for this trip', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
      }
    }

    const bus = await this.busRepo.findById(busId);
    if (!bus) throw new AppError('Bus not found', 404, ERROR_CODES.BUS_NOT_FOUND);

    const breakdownId = `bkd_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const breakdown: Breakdown = {
      breakdownId,
      tripId: effectiveTripId,
      busId,
      driverId: driver.driverId,
      issueType,
      location,
      description,
      replacementBusId,
      status: 'REPORTED',
      createdAt: now,
      updatedAt: now,
    };

    // Save breakdown
    await this.breakdownRepo.create(breakdown);

    // Update bus status to BREAKDOWN
    await this.busRepo.update(busId, { status: 'BREAKDOWN' });

    // 1. Notify Admins
    const allUsers = await this.userRepo.listAll();
    const adminUsers = allUsers.filter((u) => u.role === 'ADMIN' || u.role === 'TRANSPORT_OFFICER');
    for (const admin of adminUsers) {
      await this.notificationService.sendNotification({
        userId: admin.uid,
        title: 'Emergency: Bus Breakdown Alert',
        body: `Bus ${bus.busNumber} (${bus.busId}) reported a breakdown. Issue: ${issueType}. Location: (${location.latitude}, ${location.longitude}).`,
        type: 'BUS_BREAKDOWN',
        data: {
          breakdownId,
          busId,
          issueType,
        },
      });
    }

    // 2. Notify affected students on this bus / route
    const students = await this.studentRepo.listAll();
    const affectedStudents = students.filter(
      (s) => s.assignedBusId === busId || (bus.assignedRouteId && s.assignedRouteId === bus.assignedRouteId)
    );

    for (const student of affectedStudents) {
      await this.notificationService.sendNotification({
        userId: student.userId,
        title: 'Emergency: Bus Breakdown Alert',
        body: `Bus ${bus.busNumber} has reported a breakdown. Transport team is dispatching assistance.`,
        type: 'BUS_BREAKDOWN',
        data: {
          breakdownId,
          tripId: effectiveTripId || '',
          busId,
        },
      });
    }

    Logger.info('Breakdown reported successfully', { breakdownId, tripId: effectiveTripId, busId, issueType });

    return breakdown;
  }

  public async updateBreakdownStatus(
    breakdownId: string,
    status: BreakdownStatus,
    replacementBusId?: string
  ): Promise<Breakdown> {
    const breakdown = await this.breakdownRepo.findById(breakdownId);
    if (!breakdown) throw new AppError('Breakdown record not found', 404, ERROR_CODES.RESOURCE_NOT_FOUND);

    await this.breakdownRepo.update(breakdownId, {
      status,
      ...(replacementBusId ? { replacementBusId } : {}),
    });

    if (status === 'RESOLVED') {
      await this.busRepo.update(breakdown.busId, { status: 'AVAILABLE' });
    }

    return {
      ...breakdown,
      status,
      ...(replacementBusId ? { replacementBusId } : {}),
      updatedAt: new Date().toISOString(),
    };
  }

  public async getAllBreakdowns(): Promise<Breakdown[]> {
    return this.breakdownRepo.listAll();
  }

  public async getBreakdownById(breakdownId: string): Promise<Breakdown | null> {
    return this.breakdownRepo.findById(breakdownId);
  }
}
