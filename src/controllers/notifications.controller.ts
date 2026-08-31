import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service';

const notificationService = new NotificationService();

export async function getUserNotifications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const notifications = await notificationService.getUserNotifications(req.user!.uid);
    res.status(200).json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationAsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { notificationId } = req.body;
    await notificationService.markRead(notificationId);
    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
    });
  } catch (error) {
    next(error);
  }
}
