import { Request, Response, NextFunction } from 'express';
import { DriverRepository } from '../repositories/driver.repository';
import { TripService } from '../services/trip.service';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';

const driverRepo = new DriverRepository();
const tripService = new TripService();

export async function getDriverMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await driverRepo.findByUserId(req.user!.uid);
    if (!driver) throw new AppError('Driver profile not found', 404, ERROR_CODES.DRIVER_NOT_FOUND);

    res.status(200).json({
      success: true,
      data: driver,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDriverActiveTrip(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const trip = await tripService.getActiveTripForDriver(req.user!.uid);
    res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
}
