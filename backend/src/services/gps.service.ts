import { GPSLocationRepository } from '../repositories/gpsLocation.repository';
import { BusRepository } from '../repositories/bus.repository';
import { TripRepository } from '../repositories/trip.repository';
import { RouteRepository } from '../repositories/route.repository';
import { BoardingPointRepository } from '../repositories/boardingPoint.repository';
import { StudentRepository } from '../repositories/student.repository';
import { NotificationService } from './notification.service';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { isValidCoordinates, calculateDistanceMeters } from '../utils/distance';
import { GPSLocation, GPSLocationSource, LocationCoordinates, Trip } from '../types';
import { Logger } from '../utils/logger';

export class GPSService {
  private gpsRepo = new GPSLocationRepository();
  private busRepo = new BusRepository();
  private tripRepo = new TripRepository();
  private routeRepo = new RouteRepository();
  private bpRepo = new BoardingPointRepository();
  private studentRepo = new StudentRepository();
  private notificationService = new NotificationService();

  public async updateLocation({
    busId,
    latitude,
    longitude,
    timestamp,
    tripId,
    accuracy,
    speed,
    heading,
    source = 'DRIVER_PHONE',
    recordedBy,
  }: {
    busId: string;
    latitude: number;
    longitude: number;
    timestamp?: string;
    tripId?: string;
    accuracy?: number;
    speed?: number;
    heading?: number;
    source?: GPSLocationSource;
    recordedBy?: string;
  }): Promise<GPSLocation> {
    if (!isValidCoordinates(latitude, longitude)) {
      throw new AppError('Invalid GPS latitude or longitude', 400, ERROR_CODES.INVALID_GPS);
    }

    const bus = await this.busRepo.findById(busId);
    if (!bus) {
      throw new AppError(`Bus ${busId} not found`, 404, ERROR_CODES.BUS_NOT_FOUND);
    }

    const now = new Date().toISOString();
    const effectiveTimestamp = timestamp || now;

    const locationCoordinates: LocationCoordinates = {
      latitude,
      longitude,
      accuracy,
      timestamp: effectiveTimestamp,
    };

    const locationId = `gps_${busId}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const gpsRecord: GPSLocation = {
      locationId,
      busId,
      tripId,
      latitude,
      longitude,
      accuracy,
      speed,
      heading,
      timestamp: effectiveTimestamp,
      source,
      recordedBy,
      createdAt: now,
    };

    // 1. Store in historical gpsLocations collection
    await this.gpsRepo.create(gpsRecord);

    // 2. Update Bus document
    await this.busRepo.updateLocation(busId, locationCoordinates);

    // 3. If tripId provided or active trip found, update trip document
    let activeTrip: Trip | null = null;
    if (tripId) {
      activeTrip = await this.tripRepo.findById(tripId);
      if (activeTrip && activeTrip.status === 'ACTIVE') {
        await this.tripRepo.updateLocation(tripId, locationCoordinates);
      }
    } else {
      activeTrip = await this.tripRepo.findActiveByBus(busId);
      if (activeTrip) {
        await this.tripRepo.updateLocation(activeTrip.tripId, locationCoordinates);
      }
    }

    // 4. If active trip exists, check approaching boarding points
    if (activeTrip && activeTrip.status === 'ACTIVE') {
      this.checkBusApproachingBoardingPoints(activeTrip, locationCoordinates).catch((err) => {
        Logger.warn('Error checking approaching boarding points:', err);
      });
    }

    Logger.info('GPS Location successfully updated', {
      locationId,
      busId,
      tripId: activeTrip?.tripId,
      source,
    });

    return gpsRecord;
  }

  public async getLatestLocation(busId: string): Promise<LocationCoordinates | null> {
    const bus = await this.busRepo.findById(busId);
    if (!bus) throw new AppError('Bus not found', 404, ERROR_CODES.BUS_NOT_FOUND);
    return bus.currentLocation || null;
  }

  public async getHistoricalLocationsByTrip(tripId: string): Promise<GPSLocation[]> {
    return this.gpsRepo.findByTrip(tripId);
  }

  public async getHistoricalLocationsByBus(busId: string): Promise<GPSLocation[]> {
    const all = await this.gpsRepo.listAll();
    return all.filter((l) => l.busId === busId);
  }

  private async checkBusApproachingBoardingPoints(
    trip: Trip,
    busLocation: LocationCoordinates
  ): Promise<void> {
    const route = await this.routeRepo.findById(trip.routeId);
    if (!route || !route.boardingPointIds?.length) return;

    for (const pointId of route.boardingPointIds) {
      const point = await this.bpRepo.findById(pointId);
      if (!point || !isValidCoordinates(point.latitude, point.longitude)) continue;

      const distance = calculateDistanceMeters(
        busLocation.latitude,
        busLocation.longitude,
        point.latitude,
        point.longitude
      );

      // Within 500 meters threshold -> trigger approaching notification
      if (distance <= 500) {
        const students = await this.studentRepo.listAll();
        const studentsAtStop = students.filter(
          (s) =>
            s.assignedRouteId === trip.routeId &&
            s.boardingPointId === point.boardingPointId &&
            s.active
        );

        for (const student of studentsAtStop) {
          await this.notificationService.sendNotification({
            userId: student.userId,
            title: 'Bus Approaching Your Stop',
            body: `Your bus is approximately ${Math.round(distance)}m away from ${point.name}.`,
            type: 'BUS_APPROACHING',
            data: {
              tripId: trip.tripId,
              busId: trip.busId,
              boardingPointId: point.boardingPointId,
              distanceMeters: String(Math.round(distance)),
            },
          });
        }
      }
    }
  }
}
