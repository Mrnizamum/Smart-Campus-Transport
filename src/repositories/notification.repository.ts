import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { Notification } from '../types';

export class NotificationRepository {
  private collection = db.collection(COLLECTIONS.NOTIFICATIONS);

  public async findById(notificationId: string): Promise<Notification | null> {
    const doc = await this.collection.doc(notificationId).get();
    if (!doc.exists) return null;
    return doc.data() as Notification;
  }

  public async create(notification: Notification): Promise<Notification> {
    await this.collection.doc(notification.notificationId).set(notification);
    return notification;
  }

  public async findByUser(userId: string): Promise<Notification[]> {
    const snapshot = await this.collection.where('userId', '==', userId).get();
    return snapshot.docs.map((doc: any) => doc.data() as Notification);
  }

  public async markAsRead(notificationId: string): Promise<void> {
    await this.collection.doc(notificationId).update({ read: true });
  }
}
