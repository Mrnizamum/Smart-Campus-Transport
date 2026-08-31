import { Request, Response, NextFunction } from 'express';
import { BoardingPointRepository } from '../repositories/boardingPoint.repository';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';

const bpRepo = new BoardingPointRepository();

export async function getBoardingPoints(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const points = await bpRepo.listAll();
    res.status(200).json({ success: true, data: points });
  } catch (error) {
    next(error);
  }
}

export async function getBoardingPointById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const pointId = String(req.params.id);
    const point = await bpRepo.findById(pointId);
    if (!point) throw new AppError('Boarding point not found', 404, ERROR_CODES.RESOURCE_NOT_FOUND);
    res.status(200).json({ success: true, data: point });
  } catch (error) {
    next(error);
  }
}

export async function createBoardingPoint(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const now = new Date().toISOString();
    const boardingPointId = req.body.boardingPointId || `bp_${Date.now()}`;
    const point = await bpRepo.create({
      ...req.body,
      boardingPointId,
      createdAt: now,
      updatedAt: now,
    });
    res.status(201).json({ success: true, message: 'Boarding point created successfully', data: point });
  } catch (error) {
    next(error);
  }
}

export async function updateBoardingPoint(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const pointId = String(req.params.id);
    await bpRepo.update(pointId, req.body);
    const updatedPoint = await bpRepo.findById(pointId);
    res.status(200).json({ success: true, message: 'Boarding point updated successfully', data: updatedPoint });
  } catch (error) {
    next(error);
  }
}
