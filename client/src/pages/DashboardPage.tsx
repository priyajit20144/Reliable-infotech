import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Sparkles, Layers } from 'lucide-react';
import { requestService } from '../services/requestService';
import { adminService } from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import { CustomRequest } from '../types';
import { websocketService } from '../services/websocketService';
import { WelcomeBanner } from '../components/dashboard/WelcomeBanner';
import { KpiCards } from '../components/dashboard/KpiCards';
import { RecentRequests } from '../components/dashboard/RecentRequests';
import { QuickActions } from '../components/dashboard/QuickActions';
import { AnalyticsChart } from '../components/dashboard/AnalyticsChart';
import { RecentNotifications } from '../components/dashboard/RecentNotifications';
import { DashboardSkeleton } from '../components/common/Skeleton';

export const DashboardPage: React.FC = () => {
  const { isTeamMember, user } = useAuth();
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [allClientRequests, setAllClientRequests] = useState<CustomRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const promises: Promise<any>[] = [requestService.getMyRequests()];
        if (isTeamMember) {
          promises.push(adminService.getAllRequests());
        }

        const [myRes, adminRes] = await Promise.all(promises);
        if (myRes && myRes.success && Array.isArray(myRes.data)) {
          const sorted = [...myRes.data].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setRequests(sorted);
        } else {
          setRequests([]);
        }
        if (adminRes && adminRes.success && adminRes.data) {
          setAllClientRequests(adminRes.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setRequests([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

    const unsubNew = websocketService.subscribe('NEW_CUSTOM_REQUEST', (created: any) => {
      if (!created?._id) return;
      setRequests((prev) => (prev.some((r) => r._id === created._id) ? prev : [created, ...prev]));
      if (isTeamMember) {
        setAllClientRequests((prev) =>
          prev.some((r) => r._id === created._id) ? prev : [created, ...prev]
        );
      }
    });

    const unsubUpd = websocketService.subscribe('REQUEST_UPDATED', (updated: any) => {
      if (!updated?._id) return;
      setRequests((prev) => prev.map((r) => (r._id === updated._id ? { ...r, ...updated } : r)));
      if (isTeamMember) {
        setAllClientRequests((prev) =>
          prev.map((r) => (r._id === updated._id ? { ...r, ...updated } : r))
        );
      }
    });

    const unsubDel = websocketService.subscribe('REQUEST_DELETED', (payload: any) => {
      if (!payload?._id) return;
      setRequests((prev) => prev.filter((r) => r._id !== payload._id));
      if (isTeamMember) {
        setAllClientRequests((prev) => prev.filter((r) => r._id !== payload._id));
      }
    });

    return () => {
      unsubNew();
      unsubUpd();
      unsubDel();
    };
  }, [isTeamMember, user?.name, user?.email]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  // Active metrics based on role
  const sourceRequests = isTeamMember && allClientRequests.length > 0 ? allClientRequests : requests;

  const activeProjectsCount = sourceRequests.filter((r) =>
    ['APPROVED', 'IN_DEVELOPMENT', 'TESTING'].includes(r.status)
  ).length;

  const pendingRequestsCount = sourceRequests.filter((r) =>
    ['NEW', 'UNDER_REVIEW', 'REQUIREMENTS', 'QUOTATION'].includes(r.status)
  ).length;

  const completedProjectsCount = sourceRequests.filter((r) =>
    ['COMPLETED', 'DELIVERED'].includes(r.status)
  ).length;

  const stats = {
    totalRequests: sourceRequests.length,
    activeProjects: activeProjectsCount,
    pendingRequests: pendingRequestsCount,
    completedProjects: completedProjectsCount,
  };

  const newAdminRequestsCount = allClientRequests.filter((r) => r.status === 'NEW').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full min-w-0">
      {/* Admin Command Quick Access Notice Banner */}
      {isTeamMember && (
        <div className="nf-frame relative">
          <span className="nf-c nf-c-tl" />
          <span className="nf-c nf-c-tr" />
          <span className="nf-c nf-c-bl" />
          <span className="nf-c nf-c-br" />
          <div className="p-4 rounded bg-[#121212] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-[#181818] text-[#EEEEEE] border border-[#262626] shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#4ADE80]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white text-sm">ADMIN ACCESS ACTIVE</span>
                  {newAdminRequestsCount > 0 && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#EEEEEE] text-[#0B0B0B] animate-pulse">
                      {newAdminRequestsCount} NEW CLIENT REQUEST{newAdminRequestsCount > 1 ? 'S' : ''}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#A1A1AA] mt-0.5 font-mono">
                  You have {allClientRequests.length} total client website requests in the database.
                </p>
              </div>
            </div>

            <Link
              to="/admin?tab=requests"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded text-xs font-mono font-semibold bg-[#EEEEEE] hover:bg-white text-[#0B0B0B] transition-colors shrink-0 cursor-pointer"
            >
              <span>OPEN ADMIN CONSOLE</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* 1. Welcome Hero Banner */}
      <WelcomeBanner
        activeProjectsCount={activeProjectsCount}
        pendingRequestsCount={pendingRequestsCount}
      />

      {/* 2. 4 KPI Metrics */}
      <KpiCards stats={stats} />

      {/* 3. Middle Grid: Recent Requests (2 cols desktop) + Quick Actions (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 min-w-0">
          <RecentRequests
            requests={requests}
            allClientRequests={allClientRequests}
            isAdmin={isTeamMember}
          />
        </div>
        <div className="min-w-0">
          <QuickActions />
        </div>
      </div>

      {/* 4. Bottom Grid: Velocity Area Chart (2 cols desktop) + Recent Notifications (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 min-w-0">
          <AnalyticsChart requests={sourceRequests} />
        </div>
        <div className="min-w-0">
          <RecentNotifications />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
