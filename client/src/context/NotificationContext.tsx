import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Notification } from '../types';
import { notificationService } from '../services/notificationService';
import { websocketService } from '../services/websocketService';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  refreshNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      setLoading(true);
      const res = await notificationService.getNotifications();
      if (res.success && Array.isArray(res.data)) {
        setNotifications(res.data);
        const computedUnread =
          typeof res.unreadCount === 'number'
            ? res.unreadCount
            : res.data.filter((n) => !n.isRead).length;
        setUnreadCount(computedUnread);
      }
    } catch {
      // Retain current state on transient poll failures
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      websocketService.resetIdentity();
      return;
    }

    refreshNotifications();
    websocketService.connect({ id: user.id, role: user.role });

    const unsubNew = websocketService.subscribe('NEW_NOTIFICATION', (newNotif: Notification) => {
      if (!newNotif) return;
      const incoming: Notification = {
        ...newNotif,
        _id: newNotif._id || `notif_${Date.now()}`,
        isRead: Boolean(newNotif.isRead),
        createdAt: newNotif.createdAt || new Date().toISOString(),
      };
      setNotifications((prev) => {
        if (prev.some((n) => n._id === incoming._id)) return prev;
        return [incoming, ...prev];
      });
      if (!incoming.isRead) {
        setUnreadCount((c) => c + 1);
      }
    });

    const unsubRead = websocketService.subscribe('NOTIFICATIONS_READ', (payload: any) => {
      if (payload?.all) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      } else if (payload?.id) {
        setNotifications((prev) => {
          const updated = prev.map((n) => (n._id === payload.id ? { ...n, isRead: true } : n));
          setUnreadCount(updated.filter((n) => !n.isRead).length);
          return updated;
        });
      }
    });

    const interval = setInterval(refreshNotifications, 60000);
    return () => {
      clearInterval(interval);
      unsubNew();
      unsubRead();
    };
  }, [refreshNotifications, user]);

  const markAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) => {
        const updated = prev.map((n) => (n._id === id ? { ...n, isRead: true } : n));
        setUnreadCount(updated.filter((n) => !n.isRead).length);
        return updated;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
