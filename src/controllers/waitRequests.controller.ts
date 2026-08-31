import { Request, Response, NextFunction } from 'express';
import { WaitRequestService } from '../services/waitRequest.service';

const waitService = new WaitRequestService();

export async function createWaitRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tripId, busId, boardingPointId, boardingPoint, requestedWaitMinutes } = req.body;
    const request = await waitService.createWaitRequest({
      studentUserId: req.user!.uid,
      tripId,
      busId,
      boardingPointId: boardingPointId || boardingPoint,
      requestedWaitMinutes,
    });

    res.status(201).json({
      success: true,
      message: 'Wait request created successfully',
      data: request,
    });
  } catch (error) {
    next(error);
  }
}

export async function acceptWaitRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const requestId = String(req.body.requestId || req.params.id);
    const updated = await waitService.acceptWaitRequest(requestId, req.user!.uid, req.user!.role);

    res.status(200).json({
      success: true,
      message: 'Wait request accepted successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function rejectWaitRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const requestId = String(req.body.requestId || req.params.id);
    const { reason } = req.body;
    const updated = await waitService.rejectWaitRequest(requestId, req.user!.uid, req.user!.role, reason);

    res.status(200).json({
      success: true,
      message: 'Wait request rejected',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function getWaitRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tripId, studentId } = req.query;
    let data;
    if (tripId) {
      data = await waitService.getWaitRequestsByTrip(String(tripId));
    } else if (studentId) {
      data = await waitService.getWaitRequestsByStudent(String(studentId));
    } else {
      data = await waitService.getAllWaitRequests();
    }
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function updateWaitRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const requestId = String(req.params.id);
    const { status } = req.body;
    const updated = await waitService.updateWaitRequestStatus(requestId, status);
    res.status(200).json({
      success: true,
      message: 'Wait request status updated',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}
