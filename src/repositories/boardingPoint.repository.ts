import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { BoardingPoint } from '../types';

export class BoardingPointRepository {
  private collection = db.collection(COLLECTIONS.BOARDING_POINTS);

  public async findById(boardingPointId: string): Promise<BoardingPoint | null> {
    const doc = await this.collection.doc(boardingPointId).get();
    if (!doc.exists) return null;
    return doc.data() as BoardingPoint;
  }

  public async create(boardingPoint: BoardingPoint): Promise<BoardingPoint> {
    await this.collection.doc(boardingPoint.boardingPointId).set(boardingPoint);
    return boardingPoint;
  }

  public async update(boardingPointId: string, data: Partial<BoardingPoint>): Promise<void> {
    await this.collection.doc(boardingPointId).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  public async listAll(): Promise<BoardingPoint[]> {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc: any) => doc.data() as BoardingPoint);
  }

  public async findByIds(ids: string[]): Promise<BoardingPoint[]> {
    if (!ids || ids.length === 0) return [];
    const points: BoardingPoint[] = [];
    for (const id of ids) {
      const p = await this.findById(id);
      if (p) points.push(p);
    }
    return points;
  }
}
