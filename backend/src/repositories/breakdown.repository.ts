import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { Breakdown } from '../types';

export class BreakdownRepository {
  private collection = db.collection(COLLECTIONS.BREAKDOWNS);

  public async findById(breakdownId: string): Promise<Breakdown | null> {
    const doc = await this.collection.doc(breakdownId).get();
    if (!doc.exists) return null;
    return doc.data() as Breakdown;
  }

  public async create(breakdown: Breakdown): Promise<Breakdown> {
    await this.collection.doc(breakdown.breakdownId).set(breakdown);
    return breakdown;
  }

  public async update(breakdownId: string, data: Partial<Breakdown>): Promise<void> {
    await this.collection.doc(breakdownId).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  public async findByTrip(tripId: string): Promise<Breakdown[]> {
    const snapshot = await this.collection.where('tripId', '==', tripId).get();
    return snapshot.docs.map((doc: any) => doc.data() as Breakdown);
  }

  public async listAll(): Promise<Breakdown[]> {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc: any) => doc.data() as Breakdown);
  }
}
