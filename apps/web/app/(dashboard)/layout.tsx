'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../store/auth';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Sparkles, 
  LogOut, 
  Loader2, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  Compass, 
  MessageSquare, 
  Heart, 
  ShieldCheck, 
  CreditCard, 
  DollarSign, 
  Search, 
  Bell, 
  Settings, 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  Lock, 
  Sliders, 
  Globe, 
  Link2, 
  Eye, 
  EyeOff,
  Trash2, 
  Check, 
  Brain, 
  AlertCircle,
  HelpCircle,
  Phone,
  Bookmark
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '../../components/ui/Logo';
import AvatarUpload from '../../components/ui/AvatarUpload';

interface NotificationItem {
  id: string;
  type: 'booking' | 'message' | 'assignment' | 'payment' | 'ai_update';
  title: string;
  description: string;
  time: string;
  isRead: boolean;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, accessToken, isAuthenticated, isLoading, clearSession, setSession } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  // Sidebar collapsing / responsive states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Dropdowns & Modals states
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpCenterOpen, setHelpCenterOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState('basic');

  // References for clicking outside dropdowns
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Edit Profile Form state (loaded from user store)
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAvatar, setFormAvatar] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
  }>({});
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Mock Notifications list
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n1',
      type: 'booking',
      title: 'Session Booking Approved',
      description: 'Sarah Johnson approved your live tutoring session for tomorrow.',
      time: '2 hours ago',
      isRead: false,
    },
    {
      id: 'n2',
      type: 'message',
      title: 'New Message from Tutor',
      description: 'Ali Hassan: "Please review the SQL query optimizations we talked about."',
      time: '4 hours ago',
      isRead: false,
    },
    {
      id: 'n3',
      type: 'assignment',
      title: 'Assignment Reminder',
      description: 'The Next.js App Router practice quiz is due in 3 days.',
      time: '1 day ago',
      isRead: true,
    },
    {
      id: 'n4',
      type: 'payment',
      title: 'Payment Successful',
      description: 'Invoice INV-2026-004 has been generated for your course purchase.',
      time: '2 days ago',
      isRead: true,
    },
    {
      id: 'n5',
      type: 'ai_update',
      title: 'AI Learning Update',
      description: 'Cognitive Engine detected a 15% increase in your React concepts score.',
      time: '3 days ago',
      isRead: false,
    }
  ]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  // Load user data into edit profile form once loaded
  useEffect(() => {
    if (user) {
      setFormName(user.name || '');
      setFormEmail(user.email || '');
      setFormPhone(user.phone || '');
      setFormAvatar(
        user.avatar || (user.role === 'TUTOR'
          ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100'
          : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100')
      );
      setFormPassword('');
      setFormErrors({});
      setShowPassword(false);
    }
  }, [user]);

  // Click outside handlers
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isFormChanged = 
    !!user && (
      formName !== (user.name || '') ||
      formEmail !== (user.email || '') ||
      formPhone !== (user.phone || '') ||
      formAvatar !== (user.avatar || '') ||
      formPassword !== ''
    );

  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 10) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 1) return { score, label: 'Weak', color: 'bg-rose-500' };
    if (score <= 3) return { score, label: 'Medium', color: 'bg-amber-500' };
    return { score, label: 'Strong', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(formPassword);

  const handleLogout = () => {
    clearSession();
    router.push('/login');
  };

  const validateForm = () => {
    const errors: typeof formErrors = {};
    if (!formName.trim()) {
      errors.name = 'Full name is required';
    } else if (formName.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formEmail.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail)) {
      errors.email = 'Please enter a valid email address';
    }

    if (formPhone.trim() && formPhone.trim().length < 8) {
      errors.phone = 'Phone number is too short';
    }

    if (formPassword && formPassword.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !accessToken) return;
    
    if (!validateForm()) {
      return;
    }

    setIsSavingProfile(true);
    try {
      const payload: any = {
        name: formName,
        email: formEmail,
        avatar: formAvatar,
        phone: formPhone,
      };

      if (formPassword) {
        payload.password = formPassword;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/users/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      const resData = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          setFormErrors(prev => ({ ...prev, email: 'This email is already in use' }));
          throw new Error('Email address is already registered');
        }
        throw new Error(resData.message || 'Failed to synchronize profile updates');
      }

      const updatedUser = resData.success ? resData.data : resData;
      
      setSession(accessToken, {
        ...user,
        ...updatedUser,
      });

      showToast('Profile settings saved successfully!');
      setEditProfileOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Error saving profile adjustments.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, isRead: !n.isRead } : n)
    );
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    showToast('All notifications marked as read');
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500 mb-2" />
        <span className="text-xs font-bold text-slate-400  ">Initializing Session...</span>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  // Active unread notifications count
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getLinkClass = (href: string) => {
    const isActive = pathname === href || (href !== '/student' && pathname.startsWith(href));
    return `flex items-center ${sidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3.5'} py-2.5 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-115 ${
      isActive
        ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent'
    }`;
  };

  const getButtonClass = (isActive: boolean) => {
    return `w-full flex items-center ${sidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3.5'} py-2.5 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer text-left [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-115 ${
      isActive
        ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent'
    }`;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'booking': return <Calendar className="w-4 h-4 text-indigo-500" />;
      case 'message': return <MessageSquare className="w-4 h-4 text-emerald-500" />;
      case 'assignment': return <BookOpen className="w-4 h-4 text-amber-500" />;
      case 'payment': return <CreditCard className="w-4 h-4 text-rose-500" />;
      case 'ai_update': return <Sparkles className="w-4 h-4 text-purple-500" />;
      default: return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col antialiased font-sans">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-55 bg-slate-900 border border-slate-800 text-white text-xs px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 px-4 md:px-6 py-3 flex items-center justify-between shadow-xs">
        
        {/* Left Area: Hamburger and Brand */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop sliding sidebar toggle */}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden lg:flex p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            <Menu className="w-4.5 h-4.5" />
          </button>
          
          <Link href="/" className="flex items-center gap-2">
            <Logo showText={true} light={false} className="scale-95 origin-left" />
          </Link>
        </div>

        {/* Center Area: Search Bar */}
        <div className="hidden md:flex items-center justify-center flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search lessons, tutors, notes, quizzes..."
              className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-slate-800 transition-all bg-slate-50/50 hover:bg-slate-50 focus:bg-white"
            />
          </div>
        </div>

        {/* Right Area: Actions, Notifications, Profile Dropdown */}
        <div className="flex items-center gap-2.5 md:gap-4">
          
          {/* Notification System Dropdown */}
          <div className="relative" ref={notificationsRef}>
            <button 
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-emerald-500 text-slate-900 font-extrabold text-xs flex items-center justify-center rounded-full border-2 border-white ring-1 ring-emerald-400/30">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown Panel */}
            {notificationsOpen && (
              <div className="absolute right-0 mt-2.5 w-80 md:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-zoom-in">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-250/60 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-800  tracking-wider">Alerts & Logs</span>
                    {unreadCount > 0 && (
                      <span className="bg-emerald-100 text-emerald-800 font-extrabold text-[9.5px] px-1.5 py-0.5 rounded">
                        {unreadCount} NEW
                      </span>
                    )}
                  </div>
                  <button 
                    onClick={markAllRead}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800  tracking-wide cursor-pointer"
                  >
                    Mark read
                  </button>
                </div>

                <div className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 font-bold  tracking-wider">
                      No notifications logged.
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <div 
                        key={item.id} 
                        className={`p-3.5 flex gap-3 transition-colors ${item.isRead ? 'bg-white' : 'bg-indigo-50/15'}`}
                      >
                        <div className="p-2 bg-slate-105 rounded-xl shrink-0 h-fit border border-slate-200/40">
                          {getNotificationIcon(item.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-bold text-slate-900 leading-tight truncate">{item.title}</h4>
                            <span className="text-xs text-slate-400 font-bold whitespace-nowrap shrink-0">{item.time}</span>
                          </div>
                          <p className="text-[10.5px] text-slate-550 leading-relaxed mt-1 font-semibold line-clamp-2">
                            {item.description}
                          </p>
                          <div className="flex items-center gap-3 mt-2">
                            <button
                              onClick={() => toggleRead(item.id)}
                              className="text-[9.5px] font-bold text-slate-450 hover:text-slate-750 flex items-center gap-0.5 cursor-pointer"
                            >
                              <Check className={`w-3 h-3 ${item.isRead ? 'text-emerald-500' : 'text-slate-300'}`} />
                              {item.isRead ? 'Mark unread' : 'Mark read'}
                            </button>
                            <span className="text-slate-250 text-xs">•</span>
                            <button
                              onClick={() => deleteNotification(item.id)}
                              className="text-[9.5px] font-bold text-slate-450 hover:text-rose-600 flex items-center gap-0.5 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Dismiss
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Settings Trigger Icon */}
          <button 
            onClick={() => setSettingsOpen(true)}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
            title="System Settings"
          >
            <Settings className="h-4.5 w-4.5" />
          </button>

          <div className="h-4 w-px bg-slate-200 mx-1" />

          {/* Profile Dropdown Trigger */}
          <div className="relative" ref={profileDropdownRef}>
            <button 
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2.5 p-1 hover:bg-slate-100 rounded-xl transition-all border border-transparent hover:border-slate-200"
            >
              <img 
                className="w-8.5 h-8.5 rounded-full object-cover border border-slate-200/80 shadow-2xs" 
                src={formAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100'} 
                alt="Avatar" 
              />
              <div className="hidden lg:block text-left pr-1.5">
                <div className="text-xs font-semibold text-slate-900 leading-tight">{formName || user.name}</div>
                <div className="text-xs font-bold text-slate-400  tracking-wider mt-0.5">{user.role}</div>
              </div>
            </button>

            {/* Profile Dropdown Panel */}
            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2.5 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-zoom-in">
                <div className="p-4 bg-slate-50 border-b border-slate-200/60 flex items-center gap-3">
                  <img 
                    className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-xs" 
                    src={formAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100'} 
                    alt="Profile Avatar" 
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-slate-900 truncate leading-tight">{formName || user.name}</h4>
                    <p className="text-sm text-slate-500 font-semibold truncate mt-0.5">{formEmail || user.email}</p>
                    <span className="inline-block bg-emerald-100 text-emerald-800 font-extrabold text-[8px]   px-1.5 py-0.5 rounded-md mt-1.5">
                      {user.role}
                    </span>
                  </div>
                </div>

                <div className="p-2 space-y-1">
                  <button
                    onClick={() => { setProfileDropdownOpen(false); setEditProfileOpen(true); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-650 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-all text-left cursor-pointer"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    Edit Profile
                  </button>
                  <button
                    onClick={() => { setProfileDropdownOpen(false); setSettingsOpen(true); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-650 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-all text-left cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Account Settings
                  </button>
                  <button
                    onClick={() => { setProfileDropdownOpen(false); setSettingsOpen(true); setActiveSettingsTab('security'); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-650 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-all text-left cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-slate-400" />
                    Security Settings
                  </button>
                </div>

                <div className="border-t border-slate-100 p-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50 rounded-xl transition-all text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-red-400" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* 2. Main Workspace Layout */}
      <div className="flex-1 flex flex-col lg:flex-row relative">
        
        {/* Collapsible Left Sidebar Panel */}
        <aside 
          className={`shrink-0 bg-slate-950 text-slate-400 flex flex-col justify-between transition-all duration-300 z-35 relative ${
            sidebarCollapsed ? 'w-0 p-0 border-r-0 opacity-0 -translate-x-full pointer-events-none' : 'w-64 p-5 opacity-100 translate-x-0'
          } hidden lg:flex space-y-6 border-r border-slate-800/60 shadow-xl overflow-hidden`}
        >
          
          <div className="space-y-6">
            {/* Collapse toggle button */}
            <div className="flex justify-between items-center px-1">
              {!sidebarCollapsed && (
                <span className="text-xs font-medium text-slate-500 animate-fade-in">
                  Core Modules
                </span>
              )}
              <button 
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors mx-auto"
                title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              >
                {sidebarCollapsed ? <ChevronRight className="w-4.5 h-4.5" /> : <ChevronLeft className="w-4.5 h-4.5" />}
              </button>
            </div>

            <div className="space-y-1.5">
              {user.role === 'STUDENT' ? (
                <>
                  <Link href="/student" className={getLinkClass('/student')} title="Dashboard">
                    <GraduationCap className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Dashboard
                    </span>
                  </Link>
                  <Link href="/student/bookings" className={getLinkClass('/student/bookings')} title="Bookings">
                    <Calendar className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Bookings
                    </span>
                  </Link>
                  <Link href="/student/favorites" className={getLinkClass('/student/favorites')} title="Saved Tutors">
                    <Heart className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Saved Tutors
                    </span>
                  </Link>
                  <Link href="/student/courses" className={getLinkClass('/student/courses')} title="Explore Courses">
                    <BookOpen className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Explore Courses
                    </span>
                  </Link>
                  <Link href="/chat" className={getLinkClass('/chat')} title="Chats">
                    <MessageSquare className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Chats
                    </span>
                  </Link>

                  <div className={`h-px bg-slate-800/80 my-3 ${sidebarCollapsed ? 'mx-1' : 'mx-3'}`} />
                  
                  {!sidebarCollapsed && (
                    <span className="px-3 text-xs font-medium text-slate-500 block mb-2 animate-fade-in">
                      My Identity & Bills
                    </span>
                  )}

                  <Link href="/student/profile" className={getLinkClass('/student/profile')} title="Professional Profile">
                    <User className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Professional Profile
                    </span>
                  </Link>
                  <Link href="/student/payments" className={getLinkClass('/student/payments')} title="Payments">
                    <CreditCard className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Payments
                    </span>
                  </Link>

                  <div className={`h-px bg-slate-800/80 my-3 ${sidebarCollapsed ? 'mx-1' : 'mx-3'}`} />

                  {!sidebarCollapsed && (
                    <span className="px-3 text-xs font-medium text-slate-500 block mb-2 animate-fade-in">
                      Cognitive Tools
                    </span>
                  )}

                  <Link href="/student/ai-tutor" className={getLinkClass('/student/ai-tutor')} title="AI Tutor Chat">
                    <Brain className="h-4.5 w-4.5 shrink-0 text-indigo-400" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      AI Tutor Chat
                    </span>
                  </Link>
                  <Link href="/student/ai-quiz" className={getLinkClass('/student/ai-quiz')} title="AI Quiz Generator">
                    <Sparkles className="h-4.5 w-4.5 shrink-0 text-amber-400" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      AI Quiz Generator
                    </span>
                  </Link>
                  <Link href="/student/ai-summarizer" className={getLinkClass('/student/ai-summarizer')} title="AI Summarizer">
                    <BookOpen className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      AI Summarizer
                    </span>
                  </Link>
                </>
              ) : user.role === 'ADMIN' || user.role === 'MODERATOR' ? (
                <>
                  <Link href="/admin" className={getLinkClass('/admin')} title="Moderation Desk">
                    <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Moderation Desk
                    </span>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/tutor" className={getLinkClass('/tutor')} title="Dashboard">
                    <GraduationCap className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Dashboard
                    </span>
                  </Link>
                  <Link href="/tutor/bookings" className={getLinkClass('/tutor/bookings')} title="Bookings">
                    <Calendar className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Bookings
                    </span>
                  </Link>
                  <Link href="/tutor/billing" className={getLinkClass('/tutor/billing')} title="Earnings Panel">
                    <DollarSign className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Earnings Panel
                    </span>
                  </Link>
                  <Link href="/chat" className={getLinkClass('/chat')} title="Chats">
                    <MessageSquare className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Chats
                    </span>
                  </Link>

                  <div className={`h-px bg-slate-800/80 my-3 ${sidebarCollapsed ? 'mx-1' : 'mx-3'}`} />
                  
                  {!sidebarCollapsed && (
                    <span className="px-3 text-xs font-medium text-slate-500 block mb-2 animate-fade-in">
                      My Branding & Payouts
                    </span>
                  )}

                  <Link href="/tutor/profile" className={getLinkClass('/tutor/profile')} title="Professional Profile">
                    <User className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Professional Profile
                    </span>
                  </Link>
                  <Link href="/tutor/payments" className={getLinkClass('/tutor/payments')} title="Payments">
                    <CreditCard className="h-4.5 w-4.5 shrink-0" />
                    <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                      Payments
                    </span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Bottom section of sidebar */}
          <div className="space-y-1.5 pt-4 border-t border-slate-800/20">
            <button
              onClick={() => setSettingsOpen(true)}
              className={getButtonClass(settingsOpen)}
              title="Settings"
            >
              <Settings className="h-4.5 w-4.5 shrink-0 animate-spin-hover" />
              <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                Settings
              </span>
            </button>
            <button
              onClick={() => setHelpCenterOpen(true)}
              className={getButtonClass(helpCenterOpen)}
              title="Help Center"
            >
              <HelpCircle className="h-4.5 w-4.5 shrink-0" />
              <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                Help Center
              </span>
            </button>

            <div className={`h-px bg-slate-800/80 my-2 ${sidebarCollapsed ? 'mx-1' : 'mx-3'}`} />

            <button
              onClick={handleLogout}
              className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3.5'} py-2.5 rounded-xl text-xs font-bold transition-all duration-305 cursor-pointer text-left text-red-400 hover:text-red-300 hover:bg-red-500/10 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-115`}
              title="Sign Out"
            >
              <LogOut className="h-4.5 w-4.5 shrink-0" />
              <span className={`transition-all duration-305 ease-in-out overflow-hidden whitespace-nowrap ${sidebarCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[150px] opacity-100'}`}>
                Sign Out
              </span>
            </button>
          </div>
        </aside>

        {/* Mobile Slide-in Sidebar Panel */}
        {/* Mobile Slide-in Sidebar Panel */}
        <div 
          className={`fixed inset-0 z-50 flex lg:hidden bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300 ${
            mobileSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div 
            className={`w-64 bg-[#0B1424] text-slate-400 p-6 flex flex-col justify-between space-y-6 shadow-2xl relative transition-transform duration-300 ease-in-out ${
              mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-5 right-5 p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-6 pt-4 flex-1 flex flex-col min-h-0">
              <Logo showText={true} light={true} className="px-2" />
              
              <div className="h-px bg-slate-850" />

              <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
                <span className="px-3 py-1 text-[8px] font-semibold text-slate-500 block mb-2">
                  Core Console
                </span>

                {user.role === 'STUDENT' ? (
                  <>
                    <Link href="/student" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/student')}>
                      <GraduationCap className="h-4.5 w-4.5" />
                      Dashboard
                    </Link>
                    <Link href="/student/bookings" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/student/bookings')}>
                      <Calendar className="h-4.5 w-4.5" />
                      Bookings
                    </Link>
                    <Link href="/student/favorites" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/student/favorites')}>
                      <Heart className="h-4.5 w-4.5" />
                      Saved Tutors
                    </Link>
                    <Link href="/student/courses" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/student/courses')}>
                      <BookOpen className="h-4.5 w-4.5" />
                      Explore Courses
                    </Link>
                    <Link href="/chat" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/chat')}>
                      <MessageSquare className="h-4.5 w-4.5" />
                      Chats
                    </Link>

                    <div className="h-px bg-slate-800/80 my-3 mx-3" />
                    <span className="px-3 text-[8.5px] font-semibold text-slate-500 block mb-2">
                      My Identity & Bills
                    </span>

                    <Link href="/student/profile" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/student/profile')}>
                      <User className="h-4.5 w-4.5" />
                      Professional Profile
                    </Link>
                    <Link href="/student/payments" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/student/payments')}>
                      <CreditCard className="h-4.5 w-4.5" />
                      Payments
                    </Link>

                    <div className="h-px bg-slate-800/80 my-3 mx-3" />
                    <span className="px-3 text-[8.5px] font-semibold text-slate-500 block mb-2">
                      Cognitive Tools
                    </span>

                    <Link href="/student/ai-tutor" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/student/ai-tutor')}>
                      <Brain className="h-4.5 w-4.5 text-indigo-400" />
                      AI Tutor Chat
                    </Link>
                    <Link href="/student/ai-quiz" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/student/ai-quiz')}>
                      <Sparkles className="h-4.5 w-4.5 text-amber-400" />
                      AI Quiz Generator
                    </Link>
                    <Link href="/student/ai-summarizer" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/student/ai-summarizer')}>
                      <BookOpen className="h-4.5 w-4.5 text-emerald-400" />
                      AI Summarizer
                    </Link>
                  </>
                ) : user.role === 'ADMIN' || user.role === 'MODERATOR' ? (
                  <>
                    <Link href="/admin" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/admin')}>
                      <ShieldCheck className="h-4.5 w-4.5" />
                      Moderation Desk
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/tutor" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/tutor')}>
                      <GraduationCap className="h-4.5 w-4.5" />
                      Dashboard
                    </Link>
                    <Link href="/tutor/bookings" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/tutor/bookings')}>
                      <Calendar className="h-4.5 w-4.5" />
                      Bookings
                    </Link>
                    <Link href="/tutor/billing" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/tutor/billing')}>
                      <DollarSign className="h-4.5 w-4.5" />
                      Earnings Panel
                    </Link>
                    <Link href="/chat" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/chat')}>
                      <MessageSquare className="h-4.5 w-4.5" />
                      Chats
                    </Link>
                    
                    <div className="h-px bg-slate-800/80 my-3 mx-3" />
                    <span className="px-3 text-[8.5px] font-semibold text-slate-500 block mb-2">
                      My Branding & Payouts
                    </span>
                    
                    <Link href="/tutor/profile" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/tutor/profile')}>
                      <User className="h-4.5 w-4.5" />
                      Professional Profile
                    </Link>
                    <Link href="/tutor/payments" onClick={() => setMobileSidebarOpen(false)} className={getLinkClass('/tutor/payments')}>
                      <CreditCard className="h-4.5 w-4.5" />
                      Payments
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Mobile Sidebar Footer */}
            <div className="space-y-1.5 pt-4 border-t border-slate-800/20">
              <button
                onClick={() => { setMobileSidebarOpen(false); setSettingsOpen(true); }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:bg-[#6cf8bb]/10 hover:text-[#6cf8bb] text-left cursor-pointer transition-all duration-300 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-115"
              >
                <Settings className="h-4.5 w-4.5" />
                Settings
              </button>
              <button
                onClick={() => { setMobileSidebarOpen(false); setHelpCenterOpen(true); }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:bg-[#6cf8bb]/10 hover:text-[#6cf8bb] text-left cursor-pointer transition-all duration-300 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-115"
              >
                <HelpCircle className="h-4.5 w-4.5" />
                Help Center
              </button>
              
              <div className="h-px bg-slate-800/80 my-2 mx-3" />

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer text-left [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-115"
              >
                <LogOut className="h-4.5 w-4.5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* 3. Right Content Pane */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-[#F8FAFC] min-w-0">
          {children}
        </main>
      </div>

      {/* Edit Profile Modal */}
      {editProfileOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden relative animate-zoom-in">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-500" />
                <h3 className="font-heading text-sm font-semibold text-slate-900 tracking-wide">
                  Edit {user?.role === 'STUDENT' ? 'Student' : user?.role === 'TUTOR' ? 'Tutor' : 'Admin'} Profile Settings
                </h3>
              </div>
              <button 
                onClick={() => setEditProfileOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
              <div className="border-b border-slate-100 pb-4">
                <AvatarUpload
                  initialValue={formAvatar}
                  onUploadSuccess={(url) => setFormAvatar(url)}
                  onRemove={() => setFormAvatar('')}
                  label="Profile Picture Avatar"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Enter your name"
                    className={`w-full bg-slate-50/50 border ${formErrors.name ? 'border-rose-350 focus:border-rose-500' : 'border-slate-200 focus:border-indigo-500'} rounded-xl px-3 py-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-colors`}
                  />
                  {formErrors.name && (
                    <p className="text-sm font-bold text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {formErrors.name}
                    </p>
                  )}
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`w-full bg-slate-50/50 border ${formErrors.email ? 'border-rose-350 focus:border-rose-500' : 'border-slate-200 focus:border-indigo-500'} rounded-xl px-3 py-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-colors`}
                  />
                  {formErrors.email && (
                    <p className="text-sm font-bold text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {formErrors.email}
                    </p>
                  )}
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className={`w-full bg-slate-50/50 border ${formErrors.phone ? 'border-rose-350 focus:border-rose-500' : 'border-slate-200 focus:border-indigo-500'} rounded-xl px-3 py-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-colors`}
                  />
                  {formErrors.phone && (
                    <p className="text-sm font-bold text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {formErrors.phone}
                    </p>
                  )}
                </div>

                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Update Password <span className="text-slate-400 font-normal">(Leave blank to keep current)</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      placeholder="Enter new password"
                      className={`w-full bg-slate-50/50 border ${formErrors.password ? 'border-rose-350 focus:border-rose-500' : 'border-slate-200 focus:border-indigo-500'} rounded-xl pl-3 pr-10 py-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-colors`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 cursor-pointer focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {formPassword && (
                    <div className="mt-2 space-y-1.5">
                      <div className="flex items-center justify-between text-sm font-semibold text-slate-500">
                        <span>Password strength:</span>
                        <span className={
                          strength.label === 'Weak' ? 'text-rose-600' : 
                          strength.label === 'Medium' ? 'text-amber-600' : 'text-emerald-600'
                        }>{strength.label}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/50 flex">
                        <div className={`h-full transition-all duration-300 ${strength.color}`} style={{ width: `${(strength.score / 5) * 100}%` }} />
                      </div>
                    </div>
                  )}
                  {formErrors.password && (
                    <p className="text-sm font-bold text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {formErrors.password}
                    </p>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="w-full sm:w-auto px-4 py-2 border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 text-xs rounded-xl transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isFormChanged || isSavingProfile}
                  className={`w-full sm:w-auto px-5 py-2 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs ${
                    !isFormChanged || isSavingProfile
                      ? 'bg-slate-300 cursor-not-allowed text-slate-500 opacity-70'
                      : 'bg-indigo-650 hover:bg-indigo-750 hover:scale-102 active:scale-98'
                  }`}
                >
                  {isSavingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settings Dialog Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden relative animate-zoom-in h-[75vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-500 animate-spin-slow" />
                <h3 className="font-heading text-sm font-semibold text-slate-950  tracking-wide">DERSOO General Settings Console</h3>
              </div>
              <button 
                onClick={() => setSettingsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 flex overflow-hidden">
              
              {/* Settings Sidebar Tabs */}
              <div className="w-52 border-r border-slate-150 bg-slate-50/50 p-4 space-y-1 overflow-y-auto shrink-0">
                <button
                  onClick={() => setActiveSettingsTab('basic')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold rounded-xl transition-all text-left cursor-pointer ${
                    activeSettingsTab === 'basic' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <User className="w-4 h-4 shrink-0" />
                  Basic Information
                </button>
                <button
                  onClick={() => setActiveSettingsTab('security')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold rounded-xl transition-all text-left cursor-pointer ${
                    activeSettingsTab === 'security' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  Password & Security
                </button>
                <button
                  onClick={() => setActiveSettingsTab('notifications')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold rounded-xl transition-all text-left cursor-pointer ${
                    activeSettingsTab === 'notifications' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  Notification Prefs
                </button>
                <button
                  onClick={() => setActiveSettingsTab('learning')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold rounded-xl transition-all text-left cursor-pointer ${
                    activeSettingsTab === 'learning' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  Learning Preferences
                </button>
                <button
                  onClick={() => setActiveSettingsTab('accounts')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold rounded-xl transition-all text-left cursor-pointer ${
                    activeSettingsTab === 'accounts' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Link2 className="w-4 h-4 shrink-0" />
                  Connected Accounts
                </button>
                <button
                  onClick={() => setActiveSettingsTab('privacy')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold rounded-xl transition-all text-left cursor-pointer ${
                    activeSettingsTab === 'privacy' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Eye className="w-4 h-4 shrink-0" />
                  Privacy Settings
                </button>
              </div>

              {/* Settings Tab Content */}
              <div className="flex-1 p-6 overflow-y-auto space-y-6">
                
                {activeSettingsTab === 'basic' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 font-heading">Basic Information Configuration</h4>
                      <p className="text-sm text-slate-500 font-medium">Keep your DERSOO login credentials and student identities updated.</p>
                    </div>
                    
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <div>
                        <label className="text-xs font-semibold text-slate-450   block mb-1">Student ID Tag</label>
                        <input
                          type="text"
                          disabled
                          value={user.id}
                          className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-500 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-450   block mb-1">Name Registry</label>
                        <input
                          type="text"
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-450   block mb-1">Secure Email</label>
                        <input
                          type="email"
                          value={formEmail}
                          onChange={(e) => setFormEmail(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeSettingsTab === 'security' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 font-heading">Password & Account Security</h4>
                      <p className="text-sm text-slate-500 font-medium">Adjust authentication limits and multi-role guards safely.</p>
                    </div>

                    <div className="space-y-3.5 pt-3 border-t border-slate-100">
                      <div>
                        <label className="text-xs font-semibold text-slate-450   block mb-1">Current Password Verification</label>
                        <input
                          type="password"
                          placeholder="Enter current password"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:border-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-450   block mb-1">New Secure Password</label>
                        <input
                          type="password"
                          placeholder="Minimum 8 alpha-numeric characters"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:border-slate-800"
                        />
                      </div>
                      <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl flex items-start gap-2.5 text-sm text-amber-800 font-semibold leading-relaxed">
                        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>Security Audit Note: We strongly advise enabling 2-factor authentication keys on global educational profiles to secure tutor session wallet transfers.</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeSettingsTab === 'notifications' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 font-heading">Notification Routing Preferences</h4>
                      <p className="text-sm text-slate-500 font-medium">Toggle notification triggers for automated emails and socket pings.</p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/50 rounded-xl cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500 w-4 h-4" />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Tutoring Bookings Alerts</span>
                          <span className="text-sm text-slate-450 block">Receive instant emails when mentors approve or reschedule calls.</span>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/50 rounded-xl cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500 w-4 h-4" />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Direct Messages Alerts</span>
                          <span className="text-sm text-slate-450 block">Send a push badge when your tutor uploads study notes.</span>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/50 rounded-xl cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500 w-4 h-4" />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">AI Path Updates</span>
                          <span className="text-sm text-slate-450 block">Alert me when the DERSOO Cognitive engine designs recommended syllabus steps.</span>
                        </div>
                      </label>
                    </div>
                  </div>
                )}

                {activeSettingsTab === 'learning' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 font-heading">Student Learning Goals & preferences</h4>
                      <p className="text-sm text-slate-500 font-medium">Fine-tune target programming stacks to feed cognitive recommendations.</p>
                    </div>

                    <div className="space-y-4.5 pt-3 border-t border-slate-100">
                      <div>
                        <label className="text-xs font-semibold text-slate-450   block mb-1.5">Primary Skill Focus</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none">
                          <option>Full-Stack Web Engineering (React, NextJS, Node)</option>
                          <option>Artificial Intelligence & Data Analytics</option>
                          <option>Database Architectures & Distributed Systems</option>
                          <option>Mobile App Development (React Native, Swift)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-450   block mb-1.5">Daily Study Commitment Goal</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none">
                          <option>Casual (15 - 30 minutes daily)</option>
                          <option>Regular (30 - 60 minutes daily)</option>
                          <option>Strict Engineer Tier (1 - 3 hours daily)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {activeSettingsTab === 'accounts' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 font-heading">Connected Developer Accounts</h4>
                      <p className="text-sm text-slate-500 font-medium">Integrate third-party accounts to sync certifications and code histories.</p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Globe className="w-4.5 h-4.5 text-slate-800" />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">GitHub Integration</span>
                            <span className="text-sm text-slate-450 block">Connected as @student-dev</span>
                          </div>
                        </div>
                        <button className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 transition-all cursor-pointer">
                          Disconnect
                        </button>
                      </div>

                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Link2 className="w-4.5 h-4.5 text-blue-600" />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">LinkedIn Profiles</span>
                            <span className="text-sm text-slate-450 block">Authorize credentials sync automatically</span>
                          </div>
                        </div>
                        <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all cursor-pointer">
                          Authorize
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeSettingsTab === 'privacy' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 font-heading">Account Privacy & Public Visibility</h4>
                      <p className="text-sm text-slate-500 font-medium">Configure visibility permissions for certificates and stats badges.</p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/50 rounded-xl cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500 w-4 h-4" />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Public Learner Directory</span>
                          <span className="text-sm text-slate-450 block">Allow companies and recruiters to search my student profile.</span>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/50 rounded-xl cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500 w-4 h-4" />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Show Verified Certifications</span>
                          <span className="text-sm text-slate-450 block">Display my course completion credentials on the public marketplace.</span>
                        </div>
                      </label>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-250/60 shrink-0 flex justify-end">
              <button
                onClick={() => {
                  setSettingsOpen(false);
                  showToast('General settings saved successfully');
                }}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-all"
              >
                Apply & Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Help Center Modal */}
      {helpCenterOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden relative animate-zoom-in h-[70vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-emerald-500" />
                <h3 className="font-heading text-sm font-semibold text-slate-950 tracking-wide">DERSOO Help & Support Center</h3>
              </div>
              <button 
                onClick={() => setHelpCenterOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Search Box */}
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Search user manuals, FAQs, billing policies..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold focus:outline-none focus:bg-white focus:border-emerald-500 transition-all"
                />
              </div>

              {/* Quick Topics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-4 bg-slate-50 hover:bg-slate-100/70 border border-slate-150 rounded-xl transition-all cursor-pointer">
                  <span className="text-xs font-bold text-slate-800 block mb-1">Getting Started</span>
                  <span className="text-[11px] text-slate-500 font-semibold block leading-relaxed">Set up profiles, link GitHub, and schedule tutoring sessions.</span>
                </div>
                <div className="p-4 bg-slate-50 hover:bg-slate-100/70 border border-slate-150 rounded-xl transition-all cursor-pointer">
                  <span className="text-xs font-bold text-slate-800 block mb-1">Billing & Refund Policy</span>
                  <span className="text-[11px] text-slate-500 font-semibold block leading-relaxed">Track invoices, learn about payouts, and understand session refunds.</span>
                </div>
              </div>

              {/* FAQs Accordion */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-850 uppercase tracking-wider">Frequently Asked Questions</h4>
                
                <div className="border border-slate-150 rounded-xl divide-y divide-slate-100 overflow-hidden">
                  <details className="group p-3.5 text-slate-700 font-semibold text-xs [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex items-center justify-between cursor-pointer focus:outline-none">
                      <span className="font-bold text-slate-800">How do I reschedule a live tutoring session?</span>
                      <span className="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <p className="mt-2 text-xs text-slate-500 leading-relaxed font-semibold">
                      Go to the **Bookings** tab on your sidebar dashboard. Select the scheduled session card and click **Reschedule Session**. You can choose an alternative open slot from the tutor's live availability calendar.
                    </p>
                  </details>

                  <details className="group p-3.5 text-slate-700 font-semibold text-xs [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex items-center justify-between cursor-pointer focus:outline-none">
                      <span className="font-bold text-slate-800">How do course purchase platform commissions work?</span>
                      <span className="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <p className="mt-2 text-xs text-slate-500 leading-relaxed font-semibold">
                      DERSOO operates on a commission model. Tutors receive 80-90% of course purchase fees based on their subscriber tier. Platform commissions support host infrastructure, video delivery optimization, and cognitive AI services.
                    </p>
                  </details>

                  <details className="group p-3.5 text-slate-700 font-semibold text-xs [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex items-center justify-between cursor-pointer focus:outline-none">
                      <span className="font-bold text-slate-800">Is the AI Tutor assistant free to use?</span>
                      <span className="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <p className="mt-2 text-xs text-slate-500 leading-relaxed font-semibold">
                      Students on the standard plan receive 20 AI helper tokens monthly. Upgrading to the Pro tier grants unlimited access to cognitive summarization, mock coding challenges, and personalized course roadmaps.
                    </p>
                  </details>
                </div>
              </div>

              {/* Support Contact */}
              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-800 block mb-0.5">Need immediate assistance?</span>
                  <span className="text-[11px] text-emerald-600 font-semibold block leading-relaxed">Create a direct support ticket or email our engineering help desk.</span>
                </div>
                <button 
                  onClick={() => {
                    setHelpCenterOpen(false);
                    showToast('Support ticket created! We will email you shortly.');
                  }}
                  className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0"
                >
                  Contact Support
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-250/60 shrink-0 flex justify-end">
              <button
                onClick={() => setHelpCenterOpen(false)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-all"
              >
                Close Support Desk
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

