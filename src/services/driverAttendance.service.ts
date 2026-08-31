import { DriverAttendanceRepository } from '../repositories/driverAttendance.repository';
import { DriverRepository } from '../repositories/driver.repository';
import { TripRepository } from '../repositories/trip.repository';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { DriverAttendance, DriverAttendanceStatus, TripDirection } from '../types';
import { Logger } from '../utils/logger';

export class DriverAttendanceService {
  private driverAttendanceRepo = new DriverAttendanceRepository();
  private driverRepo = new DriverRepository();
  private tripRepo = new TripRepository();

  public async recordDriverAttendance({
    userId,
    userRole,
    driverId,
    date,
    status,
    time,
    session,
    tripId,
    notes,
  }: {
    userId: string;
    userRole: string;
    driverId?: string;
    date?: string;
    status: DriverAttendanceStatus;
    time?: string;
    session?: TripDirection;
    tripId?: string;
    notes?: string;
  }): Promise<DriverAttendance> {
    let effectiveDriverId = driverId;

    if (userRole === 'DRIVER') {
      const driver = await this.driverRepo.findByUserId(userId);
      if (!driver) {
        throw new AppError('Driver profile not found for authenticated user', 404, ERROR_CODES.DRIVER_NOT_FOUND);
      }
      if (!driver.active) {
        throw new AppError('Driver account is inactive', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
      }
      effectiveDriverId = driver.driverId;
    } else if (userRole === 'ADMIN' || userRole === 'TRANSPORT_OFFICER') {
      if (!effectiveDriverId) {
        throw new AppError('driverId is required when recording as administrator', 400, ERROR_CODES.VALIDATION_ERROR);
      }
      const driver = await this.driverRepo.findById(effectiveDriverId);
      if (!driver) {
        throw new AppError(`Driver with ID ${effectiveDriverId} not found`, 404, ERROR_CODES.DRIVER_NOT_FOUND);
      }
    } else {
      throw new AppError('Unauthorized role for driver attendance recording', 403, ERROR_CODES.FORBIDDEN);
    }

    const now = new Date();
    const effectiveDate = date || now.toISOString().split('T')[0];
    const effectiveTime = time || now.toTimeString().split(' ')[0];

    // Check if attendance already recorded for this driver, date, and session
    const existing = await this.driverAttendanceRepo.findByDriverAndDate(
      effectiveDriverId!,
      effectiveDate,
      session
    );

    if (existing) {
      throw new AppError(
        `Driver attendance already recorded for driver ${effectiveDriverId} on ${effectiveDate}${session ? ` (${session})` : ''}`,
        409,
        ERROR_CODES.DUPLICATE_ATTENDANCE
      );
    }

    let effectiveTripId = tripId;
    if (!effectiveTripId && effectiveDriverId) {
      const activeTrip = await this.tripRepo.findActiveByDriver(effectiveDriverId);
      if (activeTrip) {
        effectiveTripId = activeTrip.tripId;
      }
    }

    const sessionSuffix = session ? `_${session}` : '';
    const driverAttendanceId = `dat_${effectiveDriverId}_${effectiveDate}${sessionSuffix}`;

    const record: DriverAttendance = {
      driverAttendanceId,
      driverId: effectiveDriverId!,
      date: effectiveDate,
      status,
      time: effectiveTime,
      recordedBy: userId,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      ...(session ? { session } : {}),
      ...(effectiveTripId ? { tripId: effectiveTripId } : {}),
      ...(notes ? { notes } : {}),
    };

    await this.driverAttendanceRepo.create(record);

    Logger.info('Driver attendance recorded', {
      driverAttendanceId,
      driverId: effectiveDriverId,
      status,
      date: effectiveDate,
    });

    return record;
  }

  public async getDriverAttendance(filters?: {
    driverId?: string;
    date?: string;
    status?: string;
    session?: string;
  }): Promise<DriverAttendance[]> {
    const all = await this.driverAttendanceRepo.listAll();
    return all.filter((item) => {
      if (filters?.driverId && item.driverId !== filters.driverId) return false;
      if (filters?.date && item.date !== filters.date) return false;
      if (filters?.status && item.status !== filters.status) return false;
      if (filters?.session && item.session !== filters.session) return false;
      return true;
    });
  }

  public async getById(id: string): Promise<DriverAttendance | null> {
    const doc = await this.driverAttendanceRepo.findById(id);
    if (!doc) throw new AppError('Driver attendance record not found', 404, ERROR_CODES.DRIVER_ATTENDANCE_NOT_FOUND);
    return doc;
  }
}
