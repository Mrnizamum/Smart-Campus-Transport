import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { Complaint, ComplaintCategory, ComplaintStatus } from '../types';

export class ComplaintRepository {
  private collection = db.collection(COLLECTIONS.COMPLAINTS);

  public async create(complaint: Complaint): Promise<Complaint> {
    await this.collection.doc(complaint.complaintId).set(complaint);
    return complaint;
  }

  public async findById(complaintId: string): Promise<Complaint | null> {
    const doc = await this.collection.doc(complaintId).get();
    if (!doc.exists) return null;
    return doc.data() as Complaint;
  }

  public async update(complaintId: string, updates: Partial<Complaint>): Promise<void> {
    await this.collection.doc(complaintId).update({
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  }

  public async findByStudent(studentId: string): Promise<Complaint[]> {
    const snapshot = await this.collection
      .where('studentId', '==', studentId)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as Complaint);
  }

  public async findByBus(busId: string): Promise<Complaint[]> {
    const snapshot = await this.collection
      .where('busId', '==', busId)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as Complaint);
  }

  public async findByCategory(category: ComplaintCategory): Promise<Complaint[]> {
    const snapshot = await this.collection
      .where('category', '==', category)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as Complaint);
  }

  public async findByStatus(status: ComplaintStatus): Promise<Complaint[]> {
    const snapshot = await this.collection
      .where('status', '==', status)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as Complaint);
  }

  public async listAll(): Promise<Complaint[]> {
    const snapshot = await this.collection.get();
    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as Complaint);
  }
}
