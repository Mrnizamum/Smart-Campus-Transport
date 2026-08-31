import { messaging } from '../config/firebase';
import { NotificationRepository } from '../repositories/notification.repository';
import { Notification, NotificationType } from '../types';
import { Logger } from '../utils/logger';

export class NotificationService {
  private notificationRepo = new NotificationRepository();

  public async sendNotification({
    userId,
    title,
    body,
    type,
    data,
    fcmToken,
  }: {
    userId: string;
    title: string;
    body: string;
    type: NotificationType;
    data?: Record<string, string>;
    fcmToken?: string;
  }): Promise<Notification> {
    const notification: Notification = {
      notificationId: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      title,
      body,
      type,
      data,
      read: false,
      createdAt: new Date().toISOString(),
    };

    // Store in Firestore
    await this.notificationRepo.create(notification);

    // Send via FCM if token is present
    if (fcmToken) {
      try {
        await messaging.send({
          token: fcmToken,
          notification: {
            title,
            body,
          },
          data: {
            type,
            notificationId: notification.notificationId,
            ...(data || {}),
          },
        });
        Logger.info('FCM Notification sent successfully', { userId, type });
      } catch (err: any) {
        Logger.warn('Failed to send FCM push notification', { userId, error: err.message });
      }
    }

    return notification;
  }

  public async getUserNotifications(userId: string): Promise<Notification[]> {
    return this.notificationRepo.findByUser(userId);
  }

  public async markRead(notificationId: string): Promise<void> {
    await this.notificationRepo.markAsRead(notificationId);
  }
}
