import { store } from '../seed/seedData.js';
import { UserModel } from '../models/User.js';
import { NotificationModel } from '../models/Notification.js';
import { isConnectedToMongo } from '../config/db.js';
import { notifyNewNotification } from '../services/websocketService.js';

interface NotificationInput {
  title: string;
  message: string;
  type: 'REQUEST_STATUS' | 'MESSAGE' | 'TEAM_ASSIGNED' | 'PROJECT_COMPLETED' | 'INQUIRY' | 'SYSTEM';
  referenceId?: string;
}

/**
 * Resolve all active admin/team user IDs so notifications always reach real accounts
 * instead of stale hardcoded placeholder IDs.
 */
export const getAdminRecipientIds = async (): Promise<string[]> => {
  if (isConnectedToMongo) {
    try {
      const admins = await UserModel.find({
        role: { $in: ['ADMIN', 'TEAM_MEMBER'] },
      })
        .select('_id')
        .lean();
      if (admins.length > 0) {
        return admins.map((a: any) => String(a._id));
      }
    } catch (err) {
      console.warn('[AdminNotifications] Failed querying admin users:', (err as Error).message);
    }
  }

  const memAdmins = store.users
    .filter((u) => u.role === 'ADMIN' || u.role === 'TEAM_MEMBER')
    .map((u) => String(u._id || u.id));

  return memAdmins.length > 0 ? memAdmins : ['usr_1791338343006'];
};

/**
 * Create persistent notifications for all admin & team accounts and push via WebSocket.
 */
export const dispatchAdminNotifications = async (input: NotificationInput) => {
  const adminIds = await getAdminRecipientIds();
  const baseTs = Date.now();
  const createdList: any[] = [];

  for (let i = 0; i < adminIds.length; i++) {
    const adminId = adminIds[i];
    const notifDoc = {
      _id: `notif_${baseTs}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      userId: adminId,
      title: input.title,
      message: input.message,
      type: input.type,
      referenceId: input.referenceId || '',
      isRead: false,
      createdAt: new Date(),
    };

    if (isConnectedToMongo) {
      try {
        const created = await NotificationModel.create(notifDoc);
        const plain = created.toObject ? created.toObject() : created;
        createdList.push(plain);
        notifyNewNotification(plain);
        continue;
      } catch (err) {
        console.warn('[AdminNotifications] MongoDB create failed, using store:', (err as Error).message);
      }
    }

    store.notifications.unshift(notifDoc);
    createdList.push(notifDoc);
    notifyNewNotification(notifDoc);
  }

  return createdList;
};

/**
 * Create a persistent notification for a specific user and push via WebSocket.
 */
export const dispatchUserNotification = async (userId: string, input: NotificationInput) => {
  if (!userId) return null;
  const notifDoc = {
    _id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: String(userId),
    title: input.title,
    message: input.message,
    type: input.type,
    referenceId: input.referenceId || '',
    isRead: false,
    createdAt: new Date(),
  };

  if (isConnectedToMongo) {
    try {
      const created = await NotificationModel.create(notifDoc);
      const plain = created.toObject ? created.toObject() : created;
      notifyNewNotification(plain);
      return plain;
    } catch (err) {
      console.warn('[UserNotification] MongoDB create failed, using store:', (err as Error).message);
    }
  }

  store.notifications.unshift(notifDoc);
  notifyNewNotification(notifDoc);
  return notifDoc;
};
