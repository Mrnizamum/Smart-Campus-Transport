import { Request, Response, NextFunction } from 'express';
import { ReportService } from '../services/report.service';

const reportService = new ReportService();

export async function getAttendanceReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { date, tripId, busId, routeId, studentId, session, status } = req.query;

    const report = await reportService.getAttendanceReport({
      date: date ? String(date) : undefined,
      tripId: tripId ? String(tripId) : undefined,
      busId: busId ? String(busId) : undefined,
      routeId: routeId ? String(routeId) : undefined,
      studentId: studentId ? String(studentId) : undefined,
      session: session ? String(session) : undefined,
      status: status ? String(status) : undefined,
    });

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

export async function getComplaintsReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { busId, category, status } = req.query;

    const report = await reportService.getComplaintsReport({
      busId: busId ? String(busId) : undefined,
      category: category ? String(category) : undefined,
      status: status ? String(status) : undefined,
    });

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDriverAttendanceReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { date, driverId, session } = req.query;

    const report = await reportService.getDriverAttendanceReport({
      date: date ? String(date) : undefined,
      driverId: driverId ? String(driverId) : undefined,
      session: session ? String(session) : undefined,
    });

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSystemSummaryReport(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const report = await reportService.getSystemSummary();

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}
