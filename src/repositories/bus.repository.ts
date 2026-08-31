import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { Bus, LocationCoordinates } from '../types';

export class BusRepository {
  private collection = db.collection(COLLECTIONS.BUSES);

  public async findById(busId: string): Promise<Bus | null> {
    const doc = await this.collection.doc(busId).get();
    if (!doc.exists) return null;
    return doc.data() as Bus;
  }

  public async create(bus: Bus): Promise<Bus> {
    await this.collection.doc(bus.busId).set(bus);
    return bus;
  }

  public async update(busId: string, data: Partial<Bus>): Promise<void> {
    await this.collection.doc(busId).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  public async updateLocation(busId: string, location: LocationCoordinates): Promise<void> {
    const now = new Date().toISOString();
    await this.collection.doc(busId).update({
      currentLocation: location,
      lastLocationUpdate: now,
      updatedAt: now,
    });
  }

  public async listAll(): Promise<Bus[]> {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc: any) => doc.data() as Bus);
  }
}
