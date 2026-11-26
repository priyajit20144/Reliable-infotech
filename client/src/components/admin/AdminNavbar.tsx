import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  LogOut,
  ExternalLink,
  Settings,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate, Link } from 'react-router-dom';

interface AdminNavbarProps {
  onOpenMobileSidebar: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const AdminNavbar: React.FC<AdminNavbarProps> = ({
  onOpenMobileSidebar,
  searchQuery,
  onSearchChange,
}) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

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

  return (
    <header className="sticky top-0 z-30 h-16 w-full bg-[#121212]/95 backdrop-blur-md border-b border-[#262626] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0 max-w-xl">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 text-[#888888] hover:text-[#EEEEEE] hover:bg-[#181818] transition-colors shrink-0"
          aria-label="Open Admin Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-md min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777] pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search console..."
            className="w-full bg-[#0B0B0B] text-xs sm:text-sm text-[#EEEEEE] placeholder-[#666666] font-mono pl-8 sm:pl-9 pr-6 sm:pr-14 py-2 border border-[#262626] hover:border-[#383838] focus:outline-none focus:border-[#EEEEEE] transition-all truncate"
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:flex items-center">
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-[#888888] bg-[#181818] border border-[#262626] flex items-center gap-0.5">
              <span>⌘</span>
              <span>K</span>
            </kbd>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-[#AAAAAA] hover:text-[#EEEEEE] hover:bg-[#181818] transition-colors focus:outline-none"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[#EEEEEE] text-[#0B0B0B] text-[10px] font-mono font-bold flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="nf-frame fixed inset-x-3 top-16 sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 sm:w-96 bg-[#121212] border border-[#262626] shadow-2xl z-50">
              <span className="nf-c nf-c-tl" />
              <span className="nf-c nf-c-tr" />
              <span className="nf-c nf-c-bl" />
              <span className="nf-c nf-c-br" />

              <div className="p-3.5 border-b border-[#262626] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#EEEEEE] uppercase tracking-wider">
                    Live Notifications
                  </span>
                  <span className="px-1.5 py-0.5 text-[10px] font-mono bg-[#181818] text-[#AAAAAA] border border-[#262626]">
                    {unreadCount} New
                  </span>
                </div>
                {unreadCount > 0 ? (
                  <button
                    onClick={markAllAsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-[#AAAAAA] hover:text-[#EEEEEE] transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark read</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-[11px] font-mono text-[#888888] hover:text-[#EEEEEE] transition-colors"
                  >
                    Close
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#262626]">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs font-mono text-[#777777]">
                    No notifications recorded yet.
                  </div>
                ) : (
                  notifications.slice(0, 8).map((n) => (
                    <button
                      type="button"
                      key={n._id}
                      onClick={() => markAsRead(n._id)}
                      className={`w-full p-3 text-left transition-colors hover:bg-[#181818] flex items-start gap-3 ${
                        !n.isRead ? 'bg-[#181818]/60' : ''
                      }`}
                    >
                      <div
                        className={`w-2 h-2 mt-1.5 shrink-0 ${
                          !n.isRead ? 'bg-[#EEEEEE]' : 'bg-[#444444]'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#EEEEEE] truncate">{n.title}</p>
                        <p className="text-[11px] text-[#888888] mt-0.5 line-clamp-2">{n.message}</p>
                        <span className="text-[10px] font-mono text-[#666666] mt-1 block">
                          {formatTimeAgo(n.createdAt)}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="p-2.5 border-t border-[#262626] text-center bg-[#0F0F0F]">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    navigate('/admin?tab=notifications');
                  }}
                  className="text-[11px] font-mono text-[#CCCCCC] hover:text-white transition-colors"
                >
                  Open Notification Center →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Pill */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 p-1.5 sm:px-2.5 sm:py-1.5 border border-[#262626] bg-[#181818] hover:bg-[#222222] transition-colors text-left focus:outline-none group"
          >
            <div className="relative">
              <img
                src={
                  user?.avatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
                }
                alt="Admin"
                className="w-7 h-7 object-cover grayscale"
              />
              <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-400" />
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-xs font-mono font-bold text-[#EEEEEE] tracking-tight leading-none">
                {user?.name?.split(' ')[0] || 'Admin'}
              </p>
              <p className="text-[9px] font-mono text-[#777777] uppercase tracking-wider mt-1 leading-none">
                {user?.role === 'TEAM_MEMBER' ? 'Team Member' : 'Master Admin'}
              </p>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-[#888888] group-hover:text-white transition-transform duration-200" />
          </button>

          {showUserMenu && (
            <div className="nf-frame absolute right-0 mt-2 w-56 bg-[#121212] border border-[#262626] shadow-2xl py-1.5 z-50">
              <span className="nf-c nf-c-tl" />
              <span className="nf-c nf-c-tr" />
              <span className="nf-c nf-c-bl" />
              <span className="nf-c nf-c-br" />

              <div className="px-3.5 py-2 border-b border-[#262626]">
                <p className="text-xs font-bold text-[#EEEEEE]">{user?.name || 'Administrator'}</p>
                <p className="text-[10px] font-mono text-[#888888] truncate">
                  {user?.email || 'admin@reliableinfotech.io'}
                </p>
                <span className="inline-block mt-1 px-1.5 py-0.5 text-[9px] font-mono font-bold bg-[#181818] text-[#CCCCCC] border border-[#333333]">
                  {user?.role === 'TEAM_MEMBER' ? 'TEAM MEMBER' : 'SUPER ADMIN'}
                </span>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate('/admin?tab=settings');
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-mono text-[#AAAAAA] hover:text-white hover:bg-[#181818] transition-colors text-left"
                >
                  <Settings className="w-3.5 h-3.5 text-[#888888]" />
                  <span>Platform Settings</span>
                </button>

                <Link
                  to="/"
                  onClick={() => setShowUserMenu(false)}
                  className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-mono text-[#AAAAAA] hover:text-white hover:bg-[#181818] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <ExternalLink className="w-3.5 h-3.5 text-[#888888]" />
                    <span>View Live Website</span>
                  </div>
                </Link>
              </div>

              <div className="pt-1 border-t border-[#262626]">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-mono text-[#FF5555] hover:text-red-300 hover:bg-[#181818] transition-colors text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
