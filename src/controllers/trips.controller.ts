import { Request, Response, NextFunction } from 'express';
import { TripService } from '../services/trip.service';

const tripService = new TripService();

export async function createTrip(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const trip = await tripService.createTrip(req.body);
    res.status(201).json({
      success: true,
      message: 'Trip created successfully',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
}

export async function startTrip(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const tripId = String(req.params.id);
    const trip = await tripService.startTrip(tripId, req.user!.uid);
    res.status(200).json({
      success: true,
      message: 'Trip started successfully',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
}

export async function endTrip(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const tripId = String(req.params.id);
    const trip = await tripService.endTrip(tripId, req.user!.uid);
    res.status(200).json({
      success: true,
      message: 'Trip ended successfully',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTripLocation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const tripId = String(req.params.id);
    const trip = await tripService.updateLocation(tripId, req.user!.uid, req.body);
    res.status(200).json({
      success: true,
      message: 'Location updated successfully',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTrips(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const trips = await tripService.getAllTrips();
    res.status(200).json({
      success: true,
      data: trips,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTripById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const tripId = String(req.params.id);
    const trip = await tripService.getTripById(tripId);
    res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
}
