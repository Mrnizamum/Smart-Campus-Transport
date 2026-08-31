import { Request, Response, NextFunction } from 'express';
import { RouteRepository } from '../repositories/route.repository';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';

const routeRepo = new RouteRepository();

export async function getRoutes(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const routes = await routeRepo.listAll();
    res.status(200).json({ success: true, data: routes });
  } catch (error) {
    next(error);
  }
}

export async function getRouteById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const routeId = String(req.params.id);
    const route = await routeRepo.findById(routeId);
    if (!route) throw new AppError('Route not found', 404, ERROR_CODES.ROUTE_NOT_FOUND);
    res.status(200).json({ success: true, data: route });
  } catch (error) {
    next(error);
  }
}

export async function createRoute(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const now = new Date().toISOString();
    const routeId = req.body.routeId || `route_${Date.now()}`;
    const route = await routeRepo.create({
      ...req.body,
      routeId,
      createdAt: now,
      updatedAt: now,
    });
    res.status(201).json({ success: true, message: 'Route created successfully', data: route });
  } catch (error) {
    next(error);
  }
}

export async function updateRoute(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const routeId = String(req.params.id);
    await routeRepo.update(routeId, req.body);
    const updatedRoute = await routeRepo.findById(routeId);
    res.status(200).json({ success: true, message: 'Route updated successfully', data: updatedRoute });
  } catch (error) {
    next(error);
  }
}
