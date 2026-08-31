import { Request, Response, NextFunction } from 'express';
import { BreakdownService } from '../services/breakdown.service';

const breakdownService = new BreakdownService();

export async function createBreakdown(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tripId, busId, issueType, location, description, replacementBusId } = req.body;
    const breakdown = await breakdownService.reportBreakdown({
      driverUserId: req.user!.uid,
      tripId,
      busId,
      issueType,
      location,
      description,
      replacementBusId,
    });
    res.status(201).json({
      success: true,
      message: 'Breakdown reported successfully',
      data: breakdown,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBreakdowns(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const breakdowns = await breakdownService.getAllBreakdowns();
    res.status(200).json({ success: true, data: breakdowns });
  } catch (error) {
    next(error);
  }
}

export async function updateBreakdown(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const breakdownId = String(req.params.id);
    const { status, replacementBusId } = req.body;
    const updated = await breakdownService.updateBreakdownStatus(breakdownId, status, replacementBusId);
    res.status(200).json({
      success: true,
      message: 'Breakdown status updated',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}
