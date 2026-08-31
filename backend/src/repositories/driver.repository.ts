import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { Driver } from '../types';

export class DriverRepository {
  private collection = db.collection(COLLECTIONS.DRIVERS);

  public async findById(driverId: string): Promise<Driver | null> {
    const doc = await this.collection.doc(driverId).get();
    if (!doc.exists) return null;
    return doc.data() as Driver;
  }

  public async findByUserId(userId: string): Promise<Driver | null> {
    const snapshot = await this.collection.where('userId', '==', userId).limit(1).get();
    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as Driver;
  }

  public async create(driver: Driver): Promise<Driver> {
    await this.collection.doc(driver.driverId).set(driver);
    return driver;
  }

  public async update(driverId: string, data: Partial<Driver>): Promise<void> {
    await this.collection.doc(driverId).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  public async listAll(): Promise<Driver[]> {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc: any) => doc.data() as Driver);
  }
}
