import { Request, Response, NextFunction } from 'express';
import { StudentRepository } from '../repositories/student.repository';
import { BusRepository } from '../repositories/bus.repository';
import { RouteRepository } from '../repositories/route.repository';
import { BoardingPointRepository } from '../repositories/boardingPoint.repository';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../config/constants';
import { StudentDailyStatus, TripDirection } from '../types';

const studentRepo = new StudentRepository();
const busRepo = new BusRepository();
const routeRepo = new RouteRepository();
const bpRepo = new BoardingPointRepository();

const MORNING_STATUSES = new Set(['WAITING', 'NOT_COMING', 'BOARDED', 'COMING', 'WAITING_FOR_BUS']);
const EVENING_STATUSES = new Set(['PLEASE_WAIT', 'NOT_RETURNING', 'BOARDED', 'RETURNED']);

export async function getStudentMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const student = await studentRepo.findByUserId(req.user!.uid);
    if (!student) throw new AppError('Student profile not found', 404, ERROR_CODES.STUDENT_NOT_FOUND);

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

export async function getStudentTransportInfo(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const student = await studentRepo.findByUserId(req.user!.uid);
    if (!student) throw new AppError('Student profile not found', 404, ERROR_CODES.STUDENT_NOT_FOUND);

    const bus = await busRepo.findById(student.assignedBusId);
    const route = await routeRepo.findById(student.assignedRouteId);
    const boardingPoint = await bpRepo.findById(student.boardingPointId);

    res.status(200).json({
      success: true,
      data: {
        student,
        bus,
        route,
        boardingPoint,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateStudentDailyStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const student = await studentRepo.findByUserId(req.user!.uid);
    if (!student) throw new AppError('Student profile not found', 404, ERROR_CODES.STUDENT_NOT_FOUND);

    const { dailyStatus, session } = req.body as { dailyStatus: StudentDailyStatus; session?: TripDirection };

    // Validate Morning vs Evening session constraints
    if (session === 'MORNING' && !MORNING_STATUSES.has(dailyStatus)) {
      throw new AppError(
        `Status '${dailyStatus}' is not valid for MORNING session. Allowed statuses: WAITING, NOT_COMING, BOARDED, COMING`,
        400,
        ERROR_CODES.INVALID_SESSION_STATUS
      );
    }

    if (session === 'EVENING' && !EVENING_STATUSES.has(dailyStatus)) {
      throw new AppError(
        `Status '${dailyStatus}' is not valid for EVENING session. Allowed statuses: PLEASE_WAIT, NOT_RETURNING, BOARDED, RETURNED`,
        400,
        ERROR_CODES.INVALID_SESSION_STATUS
      );
    }

    await studentRepo.update(student.studentId, { dailyStatus });

    res.status(200).json({
      success: true,
      message: 'Daily travel status updated successfully',
      data: { ...student, dailyStatus },
    });
  } catch (error) {
    next(error);
  }
}

export async function getStudentById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const studentId = String(req.params.id);
    const student = await studentRepo.findById(studentId);
    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
}
