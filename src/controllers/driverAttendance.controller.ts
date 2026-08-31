import { Request, Response, NextFunction } from 'express';
import { DriverAttendanceService } from '../services/driverAttendance.service';

const driverAttendanceService = new DriverAttendanceService();

export async function recordDriverAttendance(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { driverId, date, status, time, session, tripId, notes } = req.body;

    const record = await driverAttendanceService.recordDriverAttendance({
      userId: req.user!.uid,
      userRole: req.user!.role,
      driverId,
      date,
      status,
      time,
      session,
      tripId,
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Driver attendance recorded successfully',
      data: record,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDriverAttendanceList(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { driverId, date, status, session } = req.query;

    const records = await driverAttendanceService.getDriverAttendance({
      driverId: driverId ? String(driverId) : undefined,
      date: date ? String(date) : undefined,
      status: status ? String(status) : undefined,
      session: session ? String(session) : undefined,
    });

    res.status(200).json({
      success: true,
      data: records,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDriverAttendanceById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = String(req.params.id);
    const record = await driverAttendanceService.getById(id);

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    next(error);
  }
}
