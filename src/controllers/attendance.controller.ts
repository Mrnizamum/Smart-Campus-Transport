import { Request, Response, NextFunction } from 'express';
import { AttendanceService } from '../services/attendance.service';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';

const attendanceService = new AttendanceService();

export async function scanAttendance(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { qrPayload, tripId, scanLocation } = req.body;
    const attendance = await attendanceService.scanAndRecordAttendance({
      driverUserId: req.user!.uid,
      driverId: req.user!.driverId,
      tripId,
      qrPayload,
      scanLocation,
    });

    res.status(200).json({
      success: true,
      message: 'Attendance recorded successfully',
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAttendanceList(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tripId, studentId } = req.query;
    let data;

    if (tripId) {
      data = await attendanceService.getAttendanceByTrip(String(tripId));
    } else if (studentId) {
      data = await attendanceService.getAttendanceByStudent(String(studentId));
    } else {
      data = await attendanceService.getAllAttendance();
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAttendanceById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const attendance = await attendanceService.getAttendanceById(String(req.params.id));
    if (!attendance) {
      throw new AppError('Attendance record not found', 404, ERROR_CODES.RESOURCE_NOT_FOUND);
    }
    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
}
