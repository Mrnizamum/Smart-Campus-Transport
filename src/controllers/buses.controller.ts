import { Request, Response, NextFunction } from 'express';
import { BusRepository } from '../repositories/bus.repository';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';

const busRepo = new BusRepository();

export async function getBuses(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const buses = await busRepo.listAll();
    res.status(200).json({ success: true, data: buses });
  } catch (error) {
    next(error);
  }
}

export async function getBusById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const busId = String(req.params.id);
    const bus = await busRepo.findById(busId);
    if (!bus) throw new AppError('Bus not found', 404, ERROR_CODES.BUS_NOT_FOUND);
    res.status(200).json({ success: true, data: bus });
  } catch (error) {
    next(error);
  }
}

export async function createBus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const now = new Date().toISOString();
    const busId = req.body.busId || `bus_${Date.now()}`;
    const bus = await busRepo.create({
      ...req.body,
      busId,
      createdAt: now,
      updatedAt: now,
    });
    res.status(201).json({ success: true, message: 'Bus created successfully', data: bus });
  } catch (error) {
    next(error);
  }
}

export async function updateBus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const busId = String(req.params.id);
    await busRepo.update(busId, req.body);
    const updatedBus = await busRepo.findById(busId);
    res.status(200).json({ success: true, message: 'Bus updated successfully', data: updatedBus });
  } catch (error) {
    next(error);
  }
}
