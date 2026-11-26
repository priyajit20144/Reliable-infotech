import React from 'react';
import {
  Activity,
  Mail,
  FileText,
  UserPlus,
  MessageSquare,
  Bell,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { CustomRequest, ProjectInquiry } from '../../types';

interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  icon: React.ElementType;
}

interface AdminRecentActivityProps {
  onViewAll?: () => void;
  requests?: CustomRequest[];
  inquiries?: ProjectInquiry[];
}

const formatRelative = (ts?: string) => {
  if (!ts) return 'Just now';
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

export const AdminRecentActivity: React.FC<AdminRecentActivityProps> = ({
  onViewAll,
  requests = [],
  inquiries = [],
}) => {
  const { notifications } = useNotifications();

  const notifActivities: Array<ActivityItem & { rawTime: number }> = notifications
    .slice(0, 6)
    .map((n) => ({
      id: `notif_${n._id}`,
      title: n.title,
      subtitle: n.message,
      time: formatRelative(n.createdAt),
      rawTime: new Date(n.createdAt).getTime(),
      icon:
        n.type === 'MESSAGE'
          ? MessageSquare
          : n.type === 'INQUIRY'
          ? Mail
          : n.type === 'REQUEST_STATUS'
          ? FileText
          : n.type === 'SYSTEM'
          ? UserPlus
          : Bell,
    }));

  const reqActivities: Array<ActivityItem & { rawTime: number }> = requests.slice(0, 3).map((r) => ({
    id: `req_${r._id}`,
    title: `Request: ${r.websiteType}`,
    subtitle: `${r.name} · ${r.status}`,
    time: formatRelative(r.updatedAt || r.createdAt),
    rawTime: new Date(r.updatedAt || r.createdAt).getTime(),
    icon: FileText,
  }));

  const inqActivities: Array<ActivityItem & { rawTime: number }> = inquiries.slice(0, 2).map((i) => ({
    id: `inq_${i._id}`,
    title: 'Project inquiry received',
    subtitle: `${i.name} (${i.email})`,
    time: formatRelative(i.createdAt),
    rawTime: new Date(i.createdAt).getTime(),
    icon: Mail,
  }));

  const activities = [...notifActivities, ...reqActivities, ...inqActivities]
    .sort((a, b) => b.rawTime - a.rawTime)
    .slice(0, 6);

  return (
    <div className="nf-frame relative h-full">
      <span className="nf-c nf-c-tl" />
      <span className="nf-c nf-c-tr" />
      <span className="nf-c nf-c-bl" />
      <span className="nf-c nf-c-br" />

      <div className="h-full rounded bg-[#121212] border border-[#262626] p-4 sm:p-5 flex flex-col justify-between">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-[#262626]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[#181818] text-[#EEEEEE] border border-[#262626] flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm sm:text-base text-white tracking-tight font-mono uppercase">
              Recent Activity
            </h3>
          </div>

          <button
            onClick={onViewAll}
            className="text-xs text-[#EEEEEE] hover:underline font-mono transition-colors cursor-pointer"
          >
            VIEW ALL
          </button>
        </div>

        {/* Activity Timeline List */}
        <div className="space-y-3 pt-3 flex-1 overflow-y-auto">
          {activities.length === 0 ? (
            <div className="py-10 text-center text-xs font-mono text-[#71717A]">
              No live activity events yet.
            </div>
          ) : activities.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex items-start gap-3 p-1.5 rounded hover:bg-[#181818] transition-colors group cursor-default"
              >
                {/* Icon pill */}
                <div
                  className="w-8 h-8 rounded bg-[#181818] flex items-center justify-center shrink-0 border border-[#262626] text-[#EEEEEE]"
                >
                  <Icon className="w-4 h-4" />
                </div>

                {/* Text */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-white truncate transition-colors">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA] truncate mt-0.5 font-mono">
                    {item.subtitle}
                  </p>
                </div>

                {/* Timestamp */}
                <span className="text-[10px] text-[#71717A] shrink-0 mt-0.5 font-mono">
                  {item.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
