import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Activity, FileText, Upload, Key, User, Bell, Check, Clock, ShieldAlert } from 'lucide-react';
import api from '../api/axios';
import ThemeToggle from './ThemeToggle';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let interval: any;
    if (user) {
      fetchNotifications();
      interval = setInterval(fetchNotifications, 5000); // Auto-refresh every 5s
    }
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      // Fetch clinical/upload notifications
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  const markRead = async (id: number) => {
    try {
      await api.put(`/notifications/read/${id}`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isPublicPage = ['/', '/login', '/register', '/privacy', '/terms', '/verify-otp'].includes(location.pathname);
  const unreadCount = notifications.filter(n => n.is_read === 0).length;

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xl">
              <Activity className="h-8 w-8" />
              <span>HealthSync</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Public Links */}
            {(!user || isPublicPage) && (
              <div className="hidden md:flex items-center gap-6 mr-4">
                <Link to="/" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium text-sm transition-colors">Home</Link>
                <Link to="/privacy" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium text-sm transition-colors">Privacy</Link>
              </div>
            )}

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notification Bell */}
            {user && (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowNotifs(!showNotifs)}
                  className="p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 relative transition-colors"
                >
                  <Bell size={22} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white dark:border-gray-900">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden ring-1 ring-black ring-opacity-5 transition-all">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 font-bold text-gray-900 dark:text-white flex justify-between items-center">
                      <span>Notifications</span>
                      <span className="text-xs bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">{unreadCount} New</span>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-400 dark:text-gray-500">
                          <Bell size={32} className="mx-auto mb-2 opacity-20" />
                          <p className="text-sm">No notifications yet</p>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            className={`p-4 border-b border-gray-50 dark:border-gray-700/50 flex gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors ${notif.is_read === 0 ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}
                          >
                            <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${notif.is_read === 0 ? 'bg-blue-500' : 'bg-transparent'}`} />
                            <div className="flex-1">
                              <p className={`text-sm ${notif.is_read === 0 ? 'font-semibold text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                                {notif.message}
                              </p>
                              <div className="flex items-center gap-1.5 mt-2 text-[10px] text-gray-400 uppercase tracking-tighter font-bold">
                                <Clock size={10} />
                                {new Date(notif.created_at).toLocaleString()}
                              </div>
                            </div>
                            {notif.is_read === 0 && (
                              <button 
                                onClick={() => markRead(notif.id)}
                                title="Mark as read"
                                className="text-gray-300 hover:text-green-500 transition-colors"
                              >
                                <Check size={16} />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Auth Links */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/profile" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 p-2 rounded-lg font-medium transition-colors">
                  <User size={22} title="Profile" />
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-3 py-2 sm:px-4 rounded-xl text-sm font-bold hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 transition-all"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl transition-all"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
