import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { WaitRequest } from '../types';

export class WaitRequestRepository {
  private collection = db.collection(COLLECTIONS.WAIT_REQUESTS);

  public async findById(requestId: string): Promise<WaitRequest | null> {
    const doc = await this.collection.doc(requestId).get();
    if (!doc.exists) return null;
    return doc.data() as WaitRequest;
  }

  public async findActiveByStudentAndTrip(studentId: string, tripId: string): Promise<WaitRequest | null> {
    const snapshot = await this.collection
      .where('studentId', '==', studentId)
      .where('tripId', '==', tripId)
      .get();
    if (snapshot.empty) return null;
    const active = snapshot.docs
      .map((d: any) => d.data() as WaitRequest)
      .find((r) => r.status === 'PENDING' || r.status === 'WAITING');
    return active || null;
  }

  public async create(request: WaitRequest): Promise<WaitRequest> {
    await this.collection.doc(request.requestId).set(request);
    return request;
  }

  public async update(requestId: string, data: Partial<WaitRequest>): Promise<void> {
    await this.collection.doc(requestId).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  public async findByTrip(tripId: string): Promise<WaitRequest[]> {
    const snapshot = await this.collection.where('tripId', '==', tripId).get();
    return snapshot.docs.map((doc: any) => doc.data() as WaitRequest);
  }

  public async findByStudent(studentId: string): Promise<WaitRequest[]> {
    const snapshot = await this.collection.where('studentId', '==', studentId).get();
    return snapshot.docs.map((doc: any) => doc.data() as WaitRequest);
  }

  public async listAll(): Promise<WaitRequest[]> {
    const snapshot = await this.collection.get();
    if (snapshot.empty) return [];
    return snapshot.docs.map((doc: any) => doc.data() as WaitRequest);
  }
}
