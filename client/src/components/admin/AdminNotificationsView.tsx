import React, { useState } from 'react';
import { Bell, CheckCheck, Shield, Layers, AlertTriangle, Mail, MessageSquare } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

export const AdminNotificationsView: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotifications();
  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'REQUESTS' | 'MESSAGES' | 'SYSTEM'>('ALL');

  const formatTimeAgo = (ts?: string) => {
    if (!ts) return 'Just now';
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const getCategory = (type: string) => {
    if (type === 'REQUEST_STATUS' || type === 'TEAM_ASSIGNED' || type === 'PROJECT_COMPLETED') {
      return 'REQUESTS';
    }
    if (type === 'MESSAGE') return 'MESSAGES';
    if (type === 'INQUIRY') return 'INQUIRY';
    return 'SYSTEM';
  };

  const filtered = notifications.filter((n) => {
    const cat = getCategory(n.type);
    if (filter === 'UNREAD') return !n.isRead;
    if (filter === 'REQUESTS') return cat === 'REQUESTS';
    if (filter === 'MESSAGES') return cat === 'MESSAGES' || cat === 'INQUIRY';
    if (filter === 'SYSTEM') return cat === 'SYSTEM';
    return true;
  });

  const readRate =
    notifications.length > 0
      ? Math.round(((notifications.length - unreadCount) / notifications.length) * 100)
      : 100;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-6 rounded-3xl bg-[#0D1527] border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Administrative Notification Center
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live WebSocket broadcast feed for custom requests, client messages, inquiries, and system events
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
            >
              <CheckCheck className="w-4 h-4 text-blue-400" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0D1527] border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400">Total Notifications</span>
          <p className="text-xl sm:text-2xl font-black text-white mt-1">{notifications.length}</p>
        </div>
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0D1527] border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400">Unread Live Alerts</span>
          <p className="text-xl sm:text-2xl font-black text-blue-400 mt-1">{unreadCount}</p>
        </div>
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0D1527] border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400">Acknowledged Rate</span>
          <p className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">{readRate}% Reviewed</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(['ALL', 'UNREAD', 'REQUESTS', 'MESSAGES', 'SYSTEM'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === cat
                ? 'bg-blue-600 text-white'
                : 'bg-[#0D1527] text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Notification Items List */}
      <div className="space-y-3">
        {loading && notifications.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-[#0D1527] border border-slate-800 text-xs text-slate-400">
            Loading notifications...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-[#0D1527] border border-slate-800">
            <Bell className="w-7 h-7 text-slate-500 mx-auto mb-2" />
            <p className="text-sm font-semibold text-white">No notifications match this filter</p>
            <p className="text-xs text-slate-400 mt-1">
              Real-time events from client requests, chats, and inquiries will stream here immediately.
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const cat = getCategory(item.type);
            const isUnread = !item.isRead;
            return (
              <div
                key={item._id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isUnread
                    ? 'bg-[#0E172F] border-blue-500/30 shadow-lg shadow-blue-950/20'
                    : 'bg-[#0D1527] border-slate-800/80 opacity-85'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      cat === 'MESSAGES'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : cat === 'INQUIRY'
                        ? 'bg-purple-500/20 text-purple-400'
                        : cat === 'SYSTEM'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-blue-500/20 text-blue-400'
                    }`}
                  >
                    {cat === 'MESSAGES' ? (
                      <MessageSquare className="w-4 h-4" />
                    ) : cat === 'INQUIRY' ? (
                      <Mail className="w-4 h-4" />
                    ) : cat === 'SYSTEM' ? (
                      <Shield className="w-4 h-4" />
                    ) : item.type === 'TEAM_ASSIGNED' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <Layers className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-bold text-white">{item.title}</h4>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-800 text-slate-300">
                        {item.type}
                      </span>
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                      )}
                    </div>

                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.message}</p>
                    <span className="text-[10px] text-slate-500 mt-1.5 block">
                      {formatTimeAgo(item.createdAt)}
                    </span>
                  </div>
                </div>

                {isUnread && (
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => markAsRead(item._id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors"
                    >
                      Mark Read
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
