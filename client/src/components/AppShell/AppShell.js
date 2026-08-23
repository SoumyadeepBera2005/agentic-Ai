import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuthStore } from '../../store/authStore';
import { getSocket } from '../../services/socket';
import api from '../../services/api';
import {
  LayoutDashboard,
  GitBranch,
  PlayCircle,
  Puzzle,
  Settings,
  Bell,
  LogOut,
  Sparkles,
  Zap,
  Activity,
  CheckCircle2,
  AlertTriangle,
  X
} from 'lucide-react';

export default function AppShell({ children }) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();

    const socket = getSocket();
    if (socket && user) {
      socket.on(`notification_${user.id}`, (newNotif) => {
        setNotifications(prev => [newNotif, ...prev]);
        setUnreadCount(prev => prev + 1);
      });
    }

    return () => {
      if (socket && user) {
        socket.off(`notification_${user.id}`);
      }
    };
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
        const unread = (res.data.notifications || []).filter(n => !n.isRead).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.warn('Failed to fetch notifications');
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.warn('Failed to mark notification as read');
    }
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'AI Builder', icon: Sparkles, path: '/workflows/builder' },
    { label: 'Workflows', icon: GitBranch, path: '/workflows' },
    { label: 'Executions', icon: PlayCircle, path: '/executions' },
    { label: 'Integrations', icon: Puzzle, path: '/integrations' },
    { label: 'Settings', icon: Settings, path: '/settings' }
  ];

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-dark-card border-r border-dark-border flex flex-col flex-shrink-0">
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-dark-border space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none tracking-tight text-white">Agentflow<span className="text-indigo-400">_AI</span></h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Autonomous Ops</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = router.pathname === item.path || (item.path !== '/dashboard' && router.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 font-semibold'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-dark-hover'
                }`}
              >
                <Icon className={`w-4 h-4 mr-3 ${isActive ? 'text-indigo-400' : 'text-gray-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Info Footer */}
        <div className="p-4 border-t border-dark-border bg-dark-bg/50 flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
              {user?.name?.[0] || 'O'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-gray-200 truncate">{user?.name || 'Operator'}</p>
              <p className="text-[11px] text-gray-400 capitalize">{user?.role || 'operator'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-md transition"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-dark-card/80 backdrop-blur-md border-b border-dark-border px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-2 text-xs font-medium text-gray-400">
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Agentic Engine: <span className="text-emerald-400 font-semibold">Active</span></span>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notifications Button */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-dark-hover relative transition"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-indigo-500 rounded-full ring-2 ring-dark-card animate-ping"></span>
                )}
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-indigo-500 rounded-full"></span>
                )}
              </button>

              {/* Notifications Drawer */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-dark-card border border-dark-border rounded-xl shadow-2xl z-50 overflow-hidden glass-panel">
                  <div className="p-4 border-b border-dark-border flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white flex items-center">
                      <Bell className="w-4 h-4 mr-2 text-indigo-400" /> Notifications
                    </h3>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-gray-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-dark-border">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-gray-500">No notifications available</p>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n._id}
                          onClick={() => markAsRead(n._id)}
                          className={`p-3.5 text-xs cursor-pointer hover:bg-dark-hover transition ${!n.isRead ? 'bg-indigo-950/20' : ''}`}
                        >
                          <div className="flex items-start space-x-2.5">
                            {n.type === 'success' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                            )}
                            <div>
                              <p className="font-semibold text-gray-200">{n.title}</p>
                              <p className="text-gray-400 mt-0.5 leading-snug">{n.message}</p>
                              <span className="text-[10px] text-gray-500 mt-1 block">
                                {new Date(n.createdAt).toLocaleTimeString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="h-4 w-px bg-dark-border"></div>
            <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20">
              v1.0.0 Stable
            </span>
          </div>
        </header>

        {/* Page View Body */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
