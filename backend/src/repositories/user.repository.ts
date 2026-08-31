import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { User } from '../types';

export class UserRepository {
  private collection = db.collection(COLLECTIONS.USERS);

  public async findById(uid: string): Promise<User | null> {
    const doc = await this.collection.doc(uid).get();
    if (!doc.exists) return null;
    return doc.data() as User;
  }

  public async create(user: User): Promise<User> {
    await this.collection.doc(user.uid).set(user);
    return user;
  }

  public async update(uid: string, data: Partial<User>): Promise<void> {
    await this.collection.doc(uid).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  public async listAll(): Promise<User[]> {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc: any) => doc.data() as User);
  }
}
