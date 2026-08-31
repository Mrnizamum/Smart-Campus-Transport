import { db } from '../config/firebase';
import { COLLECTIONS, ERROR_CODES } from '../config/constants';
import { Attendance } from '../types';
import { AppError } from '../utils/errors';

export interface AttendanceFilterOptions {
  date?: string;
  tripId?: string;
  busId?: string;
  routeId?: string;
  studentId?: string;
  session?: string;
  status?: string;
}

export class AttendanceRepository {
  private collection = db.collection(COLLECTIONS.ATTENDANCE);

  public async findById(attendanceId: string): Promise<Attendance | null> {
    const doc = await this.collection.doc(attendanceId).get();
    if (!doc.exists) return null;
    return doc.data() as Attendance;
  }

  public async findByTripAndStudent(tripId: string, studentId: string): Promise<Attendance | null> {
    const attendanceId = `${tripId}_${studentId}`;
    return this.findById(attendanceId);
  }

  public async createAtomic(attendance: Attendance): Promise<Attendance> {
    const attendanceId = attendance.attendanceId || `${attendance.tripId}_${attendance.studentId}`;
    const docRef = this.collection.doc(attendanceId);

    await db.runTransaction(async (transaction: any) => {
      const doc = await transaction.get(docRef);
      if (doc.exists) {
        throw new AppError(
          `Attendance already recorded. Student ${attendance.studentId} has already boarded trip ${attendance.tripId}`,
          409,
          ERROR_CODES.DUPLICATE_ATTENDANCE
        );
      }
      transaction.set(docRef, { ...attendance, attendanceId });
    });

    return { ...attendance, attendanceId };
  }

  public async findByTrip(tripId: string): Promise<Attendance[]> {
    const snapshot = await this.collection.where('tripId', '==', tripId).get();
    return snapshot.docs.map((doc: any) => doc.data() as Attendance);
  }

  public async findByStudent(studentId: string): Promise<Attendance[]> {
    const snapshot = await this.collection.where('studentId', '==', studentId).get();
    return snapshot.docs.map((doc: any) => doc.data() as Attendance);
  }

  public async queryAttendance(filters: AttendanceFilterOptions): Promise<Attendance[]> {
    const all = await this.listAll();
    return all.filter((item) => {
      if (filters.date && item.date !== filters.date) return false;
      if (filters.tripId && item.tripId !== filters.tripId) return false;
      if (filters.busId && item.busId !== filters.busId) return false;
      if (filters.routeId && item.routeId !== filters.routeId) return false;
      if (filters.studentId && item.studentId !== filters.studentId) return false;
      if (filters.session && item.session !== filters.session) return false;
      if (filters.status && item.status !== filters.status) return false;
      return true;
    });
  }

  public async listAll(): Promise<Attendance[]> {
    const snapshot = await this.collection.get();
    if (snapshot.empty) return [];
    return snapshot.docs.map((doc: any) => doc.data() as Attendance);
  }
}
