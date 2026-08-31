import { DriverRepository } from '../repositories/driver.repository';
import { TripRepository } from '../repositories/trip.repository';
import { BusRepository } from '../repositories/bus.repository';
import { StudentRepository } from '../repositories/student.repository';
import { AttendanceRepository } from '../repositories/attendance.repository';
import { BoardingPointRepository } from '../repositories/boardingPoint.repository';
import { QRUtils } from '../utils/qr';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { env } from '../config/env';
import { calculateDistanceMeters, isValidCoordinates } from '../utils/distance';
import { Attendance, LocationCoordinates, QRPayload } from '../types';
import { Logger } from '../utils/logger';

export class AttendanceService {
  private driverRepo = new DriverRepository();
  private tripRepo = new TripRepository();
  private busRepo = new BusRepository();
  private studentRepo = new StudentRepository();
  private attendanceRepo = new AttendanceRepository();
  private boardingPointRepo = new BoardingPointRepository();

  public async scanAndRecordAttendance({
    driverUserId,
    driverId,
    tripId,
    qrPayload,
    scanLocation,
  }: {
    driverUserId: string;
    driverId?: string;
    tripId: string;
    qrPayload: string | QRPayload;
    scanLocation?: LocationCoordinates;
  }): Promise<Attendance> {
    // CHECK 1 & 2: Is driver authenticated, registered, and active?
    const driver = driverId
      ? await this.driverRepo.findById(driverId)
      : await this.driverRepo.findByUserId(driverUserId);

    if (!driver || !driver.active) {
      throw new AppError('Driver not found or inactive', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
    }

    // CHECK 4 & 5: Does trip exist and is it ACTIVE?
    const trip = await this.tripRepo.findById(tripId);
    if (!trip) {
      throw new AppError('Trip does not exist', 404, ERROR_CODES.TRIP_NOT_FOUND);
    }

    if (trip.status !== 'ACTIVE') {
      throw new AppError(`Trip is not active (current status: ${trip.status})`, 400, ERROR_CODES.TRIP_NOT_ACTIVE);
    }

    // CHECK 3: Is driver assigned and authorized for this trip?
    if (trip.driverId !== driver.driverId) {
      throw new AppError('Driver is not assigned to this trip', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
    }

    // CHECK 6 & 7: Does bus exist and match trip assignment?
    const bus = await this.busRepo.findById(trip.busId);
    if (!bus || !bus.active) {
      throw new AppError('Bus associated with trip not found or inactive', 404, ERROR_CODES.BUS_NOT_FOUND);
    }

    if (bus.busId !== driver.assignedBusId && bus.busId !== trip.busId) {
      throw new AppError('Bus assignment mismatch for active trip', 400, ERROR_CODES.WRONG_BUS);
    }

    // CHECK 8 & 9: Cryptographic 10-minute dynamic QR verification & timestamp expiry
    const verifiedQR = QRUtils.verifyQRPayload(qrPayload);

    // CHECK 10 & 11: Extract student identity & verify student account is active
    const student = await this.studentRepo.findById(verifiedQR.studentId);
    if (!student) {
      throw new AppError(`Student identity ${verifiedQR.studentId} not found`, 404, ERROR_CODES.STUDENT_NOT_FOUND);
    }

    if (!student.active) {
      throw new AppError('Student profile is inactive', 403, ERROR_CODES.STUDENT_NOT_ASSIGNED);
    }

    // CHECK 12: Is student assigned to trip route?
    if (student.assignedRouteId !== trip.routeId) {
      throw new AppError(
        `Student is assigned to route ${student.assignedRouteId}, but trip is on route ${trip.routeId}`,
        400,
        ERROR_CODES.WRONG_ROUTE
      );
    }

    // CHECK 13: Is student assigned to current bus?
    if (student.assignedBusId !== trip.busId) {
      throw new AppError(
        `Student is assigned to bus ${student.assignedBusId}, but trip bus is ${trip.busId}`,
        400,
        ERROR_CODES.WRONG_BUS
      );
    }

    // CHECK 14 & 15: Trip session direction validation
    if (trip.direction !== 'MORNING' && trip.direction !== 'EVENING') {
      throw new AppError('Invalid trip direction state', 400, ERROR_CODES.INVALID_TRIP);
    }

    // CHECK 17: GPS Distance Radius Proximity Verification (if scanLocation provided)
    if (scanLocation && isValidCoordinates(scanLocation.latitude, scanLocation.longitude)) {
      let targetLat = trip.currentLocation?.latitude;
      let targetLon = trip.currentLocation?.longitude;

      if (!isValidCoordinates(targetLat, targetLon)) {
        const bp = await this.boardingPointRepo.findById(student.boardingPointId);
        if (bp) {
          targetLat = bp.latitude;
          targetLon = bp.longitude;
        }
      }

      if (isValidCoordinates(targetLat, targetLon)) {
        const distance = calculateDistanceMeters(
          scanLocation.latitude,
          scanLocation.longitude,
          targetLat!,
          targetLon!
        );

        if (distance > env.ATTENDANCE_GPS_RADIUS_METERS) {
          Logger.warn('GPS Verification Failed: Student too far from bus/boarding point', {
            distance,
            maxRadius: env.ATTENDANCE_GPS_RADIUS_METERS,
            studentId: student.studentId,
          });
          throw new AppError(
            `GPS verification failed: distance ${distance}m exceeds allowed radius of ${env.ATTENDANCE_GPS_RADIUS_METERS}m`,
            400,
            ERROR_CODES.GPS_TOO_FAR
          );
        }
      }
    }

    const now = new Date();
    const isoString = now.toISOString();
    const date = isoString.split('T')[0];
    const time = now.toTimeString().split(' ')[0];

    // CHECK 16 & 18: Atomic Record Attendance via Firestore Transaction (prevents race-condition duplicates)
    const attendanceRecord: Attendance = {
      attendanceId: `${trip.tripId}_${student.studentId}`,
      studentId: student.studentId,
      tripId: trip.tripId,
      busId: trip.busId,
      routeId: trip.routeId,
      driverId: driver.driverId,
      date,
      session: trip.direction,
      time,
      status: 'BOARDED',
      attendanceStatus: 'BOARDED',
      boardingTime: isoString,
      boardingPointId: student.boardingPointId,
      location: scanLocation,
      scanLocation,
      qrPayloadNonce: verifiedQR.nonce,
      createdAt: isoString,
    };

    const savedAttendance = await this.attendanceRepo.createAtomic(attendanceRecord);

    Logger.info('Attendance Successfully Accepted', {
      attendanceId: savedAttendance.attendanceId,
      studentId: student.studentId,
      tripId: trip.tripId,
    });

    return savedAttendance;
  }

  public async getAttendanceByTrip(tripId: string): Promise<Attendance[]> {
    return this.attendanceRepo.findByTrip(tripId);
  }

  public async getAttendanceByStudent(studentId: string): Promise<Attendance[]> {
    return this.attendanceRepo.findByStudent(studentId);
  }

  public async getAllAttendance(): Promise<Attendance[]> {
    return this.attendanceRepo.listAll();
  }

  public async getAttendanceById(id: string): Promise<Attendance | null> {
    return this.attendanceRepo.findById(id);
  }
}
