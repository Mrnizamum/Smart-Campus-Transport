import { TripRepository } from '../repositories/trip.repository';
import { BusRepository } from '../repositories/bus.repository';
import { DriverRepository } from '../repositories/driver.repository';
import { RouteRepository } from '../repositories/route.repository';
import { BoardingPointRepository } from '../repositories/boardingPoint.repository';
import { StudentRepository } from '../repositories/student.repository';
import { NotificationService } from './notification.service';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { env } from '../config/env';
import { calculateDistanceMeters, isValidCoordinates } from '../utils/distance';
import { LocationCoordinates, Trip, TripDirection } from '../types';
import { Logger } from '../utils/logger';

export class TripService {
  private tripRepo = new TripRepository();
  private busRepo = new BusRepository();
  private driverRepo = new DriverRepository();
  private routeRepo = new RouteRepository();
  private boardingPointRepo = new BoardingPointRepository();
  private studentRepo = new StudentRepository();
  private notificationService = new NotificationService();

  // Deduplication cache for bus approach notifications: key `${tripId}_${boardingPointId}` -> timestamp
  private notificationCooldowns = new Map<string, number>();

  public async createTrip({
    tripId,
    busId,
    routeId,
    driverId,
    direction,
  }: {
    tripId?: string;
    busId: string;
    routeId: string;
    driverId: string;
    direction: TripDirection;
  }): Promise<Trip> {
    const bus = await this.busRepo.findById(busId);
    if (!bus) throw new AppError('Bus not found', 404, ERROR_CODES.BUS_NOT_FOUND);

    const driver = await this.driverRepo.findById(driverId);
    if (!driver) throw new AppError('Driver not found', 404, ERROR_CODES.DRIVER_NOT_FOUND);

    const route = await this.routeRepo.findById(routeId);
    if (!route) throw new AppError('Route not found', 404, ERROR_CODES.ROUTE_NOT_FOUND);

    const id = tripId || `TRIP_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const trip: Trip = {
      tripId: id,
      busId,
      routeId,
      driverId,
      direction,
      status: 'SCHEDULED',
      createdAt: now,
      updatedAt: now,
    };

    return this.tripRepo.create(trip);
  }

  public async startTrip(tripId: string, driverUserId: string): Promise<Trip> {
    const trip = await this.tripRepo.findById(tripId);
    if (!trip) throw new AppError('Trip not found', 404, ERROR_CODES.TRIP_NOT_FOUND);

    const driver = await this.driverRepo.findByUserId(driverUserId);
    if (!driver || driver.driverId !== trip.driverId) {
      throw new AppError('Driver not authorized for this trip', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
    }

    if (trip.status === 'ACTIVE') return trip;

    const now = new Date().toISOString();
    await this.tripRepo.update(tripId, {
      status: 'ACTIVE',
      startTime: now,
    });

    await this.busRepo.update(trip.busId, {
      status: 'RUNNING',
    });

    return { ...trip, status: 'ACTIVE', startTime: now };
  }

  public async endTrip(tripId: string, driverUserId: string): Promise<Trip> {
    const trip = await this.tripRepo.findById(tripId);
    if (!trip) throw new AppError('Trip not found', 404, ERROR_CODES.TRIP_NOT_FOUND);

    const driver = await this.driverRepo.findByUserId(driverUserId);
    if (!driver || driver.driverId !== trip.driverId) {
      throw new AppError('Driver not authorized for this trip', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
    }

    const now = new Date().toISOString();
    await this.tripRepo.update(tripId, {
      status: 'COMPLETED',
      endTime: now,
    });

    await this.busRepo.update(trip.busId, {
      status: 'AVAILABLE',
    });

    return { ...trip, status: 'COMPLETED', endTime: now };
  }

  public async updateLocation(
    tripId: string,
    driverUserId: string,
    location: LocationCoordinates
  ): Promise<Trip> {
    if (!isValidCoordinates(location.latitude, location.longitude)) {
      throw new AppError('Invalid GPS coordinates', 400, ERROR_CODES.INVALID_GPS);
    }

    const trip = await this.tripRepo.findById(tripId);
    if (!trip) throw new AppError('Trip not found', 404, ERROR_CODES.TRIP_NOT_FOUND);

    const driver = await this.driverRepo.findByUserId(driverUserId);
    if (!driver || driver.driverId !== trip.driverId) {
      throw new AppError('Driver not authorized for this trip', 403, ERROR_CODES.DRIVER_NOT_AUTHORIZED);
    }

    if (trip.status !== 'ACTIVE') {
      throw new AppError('Cannot update location for inactive trip', 400, ERROR_CODES.TRIP_NOT_ACTIVE);
    }

    const locationWithTime: LocationCoordinates = {
      ...location,
      timestamp: new Date().toISOString(),
    };

    await this.tripRepo.updateLocation(tripId, locationWithTime);
    await this.busRepo.updateLocation(trip.busId, locationWithTime);

    // Check bus approaching notifications asynchronously
    this.checkBusApproachingBoardingPoints(trip, locationWithTime).catch((err) => {
      Logger.warn('Error checking bus approaching notifications', { error: err.message });
    });

    return {
      ...trip,
      currentLocation: locationWithTime,
      lastLocationUpdate: locationWithTime.timestamp,
    };
  }

  private async checkBusApproachingBoardingPoints(trip: Trip, busLocation: LocationCoordinates): Promise<void> {
    const route = await this.routeRepo.findById(trip.routeId);
    if (!route || !route.boardingPointIds) return;

    const points = await this.boardingPointRepo.findByIds(route.boardingPointIds);
    const students = await this.studentRepo.listAll();

    for (const point of points) {
      const dist = calculateDistanceMeters(
        busLocation.latitude,
        busLocation.longitude,
        point.latitude,
        point.longitude
      );

      if (dist <= env.BUS_APPROACH_RADIUS_METERS) {
        const cooldownKey = `${trip.tripId}_${point.boardingPointId}`;
        const lastNotified = this.notificationCooldowns.get(cooldownKey) || 0;
        const now = Date.now();

        // 10 minutes notification cooldown per boarding point per trip
        if (now - lastNotified > 10 * 60 * 1000) {
          this.notificationCooldowns.set(cooldownKey, now);

          const affectedStudents = students.filter(
            (s) => s.assignedRouteId === trip.routeId && s.boardingPointId === point.boardingPointId
          );

          for (const student of affectedStudents) {
            await this.notificationService.sendNotification({
              userId: student.userId,
              title: 'Bus Approaching!',
              body: `Bus ${trip.busId} is approaching your boarding point (${point.name}). Distance: ${dist}m`,
              type: 'BUS_APPROACHING',
              data: {
                tripId: trip.tripId,
                boardingPointId: point.boardingPointId,
                distance: dist.toString(),
              },
            });
          }
        }
      }
    }
  }

  public async getTripById(tripId: string): Promise<Trip | null> {
    return this.tripRepo.findById(tripId);
  }

  public async getActiveTripForDriver(driverUserId: string): Promise<Trip | null> {
    const driver = await this.driverRepo.findByUserId(driverUserId);
    if (!driver) throw new AppError('Driver profile not found', 404, ERROR_CODES.DRIVER_NOT_FOUND);
    return this.tripRepo.findActiveByDriver(driver.driverId);
  }

  public async getAllTrips(): Promise<Trip[]> {
    return this.tripRepo.listAll();
  }
}
