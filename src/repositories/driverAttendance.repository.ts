import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { DriverAttendance } from '../types';

export class DriverAttendanceRepository {
  private collection = db.collection(COLLECTIONS.DRIVER_ATTENDANCE);

  public async create(record: DriverAttendance): Promise<DriverAttendance> {
    const data = Object.fromEntries(
      Object.entries(record).filter(([_, v]) => v !== undefined)
    );
    await this.collection.doc(record.driverAttendanceId).set(data);
    return record;
  }

  public async findById(id: string): Promise<DriverAttendance | null> {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    return doc.data() as DriverAttendance;
  }

  public async findByDriver(driverId: string): Promise<DriverAttendance[]> {
    const snapshot = await this.collection
      .where('driverId', '==', driverId)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as DriverAttendance);
  }

  public async findByDate(date: string): Promise<DriverAttendance[]> {
    const snapshot = await this.collection
      .where('date', '==', date)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as DriverAttendance);
  }

  public async findByDriverAndDate(
    driverId: string,
    date: string,
    session?: string
  ): Promise<DriverAttendance | null> {
    let query = this.collection
      .where('driverId', '==', driverId)
      .where('date', '==', date);

    if (session) {
      query = query.where('session', '==', session);
    }

    const snapshot = await query.get();
    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as DriverAttendance;
  }

  public async listAll(): Promise<DriverAttendance[]> {
    const snapshot = await this.collection.get();
    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as DriverAttendance);
  }
}
