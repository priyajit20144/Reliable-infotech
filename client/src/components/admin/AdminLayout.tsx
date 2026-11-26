import React, { useState, useEffect, useCallback } from 'react';
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AdminSidebar, AdminNavTab } from './AdminSidebar';
import { AdminNavbar } from './AdminNavbar';
import { adminService } from '../../services/adminService';
import { messageService } from '../../services/messageService';
import { websocketService } from '../../services/websocketService';
import { useNotifications } from '../../context/NotificationContext';

export const AdminLayout: React.FC = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { unreadCount: unreadNotifications } = useNotifications();

  const getActiveTab = (): AdminNavTab => {
    const tabParam = searchParams.get('tab') as AdminNavTab;
    if (tabParam) return tabParam;

    const path = location.pathname.replace('/admin', '').replace('/', '');
    if (path === 'projects') return 'projects';
    if (path === 'requests') return 'requests';
    if (path === 'users') return 'users';
    return 'dashboard';
  };

  const activeTab = getActiveTab();
  const [searchQuery, setSearchQuery] = useState('');
  const [counts, setCounts] = useState<{
    requests: number;
    inquiries: number;
    messages: number;
    contactMessages: number;
    notifications: number;
  }>({
    requests: 0,
    inquiries: 0,
    messages: 0,
    contactMessages: 0,
    notifications: unreadNotifications,
  });

  const refreshCounts = useCallback(async () => {
    try {
      const [reqRes, inqRes, convRes, contactRes] = await Promise.allSettled([
        adminService.getAllRequests(),
        adminService.getAllInquiries(),
        messageService.getConversations(),
        adminService.getAllContacts(),
      ]);

      setCounts((prev) => ({
        ...prev,
        requests:
          reqRes.status === 'fulfilled' && reqRes.value.success && Array.isArray(reqRes.value.data)
            ? reqRes.value.data.filter((r) => r.status === 'NEW').length
            : prev.requests,
        inquiries:
          inqRes.status === 'fulfilled' && inqRes.value.success && Array.isArray(inqRes.value.data)
            ? inqRes.value.data.filter((i) => i.status === 'NEW').length
            : prev.inquiries,
        messages:
          convRes.status === 'fulfilled' && convRes.value.success && Array.isArray(convRes.value.data)
            ? convRes.value.data.reduce((sum: number, c: any) => sum + (c.unreadCount || 0), 0)
            : prev.messages,
        contactMessages:
          contactRes.status === 'fulfilled' &&
          contactRes.value.success &&
          Array.isArray(contactRes.value.data)
            ? contactRes.value.data.filter((c) => c.status === 'UNREAD').length
            : prev.contactMessages,
      }));
    } catch {
      // Keep existing counts if transient error
    }
  }, []);

  useEffect(() => {
    setCounts((prev) => ({ ...prev, notifications: unreadNotifications }));
  }, [unreadNotifications]);

  useEffect(() => {
    refreshCounts();

    const unsubs = [
      websocketService.subscribe('NEW_CUSTOM_REQUEST', () => refreshCounts()),
      websocketService.subscribe('REQUEST_UPDATED', () => refreshCounts()),
      websocketService.subscribe('REQUEST_DELETED', () => refreshCounts()),
      websocketService.subscribe('NEW_PROJECT_INQUIRY', () => refreshCounts()),
      websocketService.subscribe('NEW_MESSAGE', () => refreshCounts()),
      websocketService.subscribe('CONVERSATION_READ', () => refreshCounts()),
      websocketService.subscribe('NEW_CONTACT_MESSAGE', () => refreshCounts()),
      websocketService.subscribe('CONTACT_UPDATED', () => refreshCounts()),
    ];

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, [refreshCounts]);

  const handleSelectTab = (tab: AdminNavTab) => {
    if (tab === 'dashboard') {
      navigate('/admin');
    } else {
      setSearchParams({ tab });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0B0B] text-[#EEEEEE]">
      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />

          <div className="relative w-72 max-w-[85vw] h-full bg-[#121212] border-r border-[#262626] z-10 shadow-2xl flex flex-col animate-in slide-in-from-left duration-200">
            <AdminSidebar
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              onCloseMobile={() => setMobileSidebarOpen(false)}
              counts={counts}
            />
          </div>
        </div>
      )}

      <div className="lg:grid lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[265px_minmax(0,1fr)] min-h-screen w-full">
        {/* Desktop Sidebar Column */}
        <div className="hidden lg:block h-screen sticky top-0 overflow-y-auto z-40 border-r border-[#262626] bg-[#121212]">
          <AdminSidebar activeTab={activeTab} onSelectTab={handleSelectTab} counts={counts} />
        </div>

        {/* Main Content Area */}
        <div className="flex flex-col min-w-0 w-full min-h-screen bg-[#0B0B0B]">
          <AdminNavbar
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <main className="flex-1 w-full min-w-0 p-3.5 sm:p-6 lg:p-7">
            <Outlet context={{ searchQuery, activeTab, onSelectTab: handleSelectTab }} />
          </main>
        </div>
      </div>
    </div>
  );
};
