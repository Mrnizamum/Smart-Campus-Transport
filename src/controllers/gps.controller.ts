import { Request, Response, NextFunction } from 'express';
import { GPSService } from '../services/gps.service';

const gpsService = new GPSService();

export async function updateLocation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { busId, latitude, longitude, timestamp, tripId, accuracy, speed, heading, source } = req.body;

    const result = await gpsService.updateLocation({
      busId,
      latitude,
      longitude,
      timestamp,
      tripId,
      accuracy,
      speed,
      heading,
      source,
      recordedBy: req.user?.uid,
    });

    res.status(200).json({
      success: true,
      message: 'GPS location recorded successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getLatestBusLocation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const busId = String(req.params.busId);
    const location = await gpsService.getLatestLocation(busId);

    res.status(200).json({
      success: true,
      data: location,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTripGPSHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const tripId = String(req.params.tripId);
    const locations = await gpsService.getHistoricalLocationsByTrip(tripId);

    res.status(200).json({
      success: true,
      data: locations,
    });
  } catch (error) {
    next(error);
  }
}
