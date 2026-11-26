import { Request, Response } from 'express';
import { store } from '../seed/seedData.js';
import { NotificationModel } from '../models/Notification.js';
import { isConnectedToMongo } from '../config/db.js';
import { broadcastToUser } from '../services/websocketService.js';

const getMatchingUserIds = (user: NonNullable<Request['user']>): string[] => {
  const isAdmin = user.role === 'ADMIN' || user.role === 'TEAM_MEMBER';
  return isAdmin ? [user.id, 'ADMIN', 'usr_admin_1', 'all'] : [user.id, 'all'];
};

export const getNotifications = async (req: Request, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated.' });
    const matchIds = getMatchingUserIds(req.user);

    if (isConnectedToMongo) {
      try {
        const notifications = await NotificationModel.find({
          userId: { $in: matchIds },
        }).sort({ createdAt: -1 });
        const unreadCount = notifications.filter((n) => !n.isRead).length;
        return res.json({ success: true, count: notifications.length, unreadCount, data: notifications });
      } catch (e) {
        console.warn('[MongoDB find notifications failed, falling back to store]:', e);
      }
    }

    const notifications = [...store.notifications]
      .filter((n) => matchIds.includes(String(n.userId)))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return res.json({ success: true, count: notifications.length, unreadCount, data: notifications });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (isConnectedToMongo) {
      await NotificationModel.findByIdAndUpdate(id, { isRead: true });
      if (req.user?.id) {
        broadcastToUser(req.user.id, 'NOTIFICATIONS_READ', { id });
      }
      return res.json({ success: true, message: 'Notification marked as read.' });
    }

    const notif = store.notifications.find((n) => n._id === id);
    if (notif) notif.isRead = true;
    if (req.user?.id) {
      broadcastToUser(req.user.id, 'NOTIFICATIONS_READ', { id });
    }
    return res.json({ success: true, message: 'Notification marked as read.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated.' });
    const matchIds = getMatchingUserIds(req.user);

    if (isConnectedToMongo) {
      await NotificationModel.updateMany({ userId: { $in: matchIds } }, { isRead: true });
      broadcastToUser(req.user.id, 'NOTIFICATIONS_READ', { all: true });
      return res.json({ success: true, message: 'All notifications marked as read.' });
    }

    store.notifications
      .filter((n) => matchIds.includes(String(n.userId)))
      .forEach((n) => (n.isRead = true));

    broadcastToUser(req.user.id, 'NOTIFICATIONS_READ', { all: true });
    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
