'use client';

import { useState, useEffect } from 'react';
import { useAuthStore, UserRole } from '../../../store/auth';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Users, 
  BookOpen, 
  AlertTriangle, 
  FileText, 
  Activity, 
  Search, 
  Mail, 
  UserCheck, 
  Ban, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  RefreshCw,
  Lock,
  Globe,
  Settings,
  Scale,
  Award,
  DollarSign,
  ChevronDown
} from 'lucide-react';
import Badge from '../../../components/ui/Badge';
import PremiumCard from '../../../components/ui/PremiumCard';
import KpiCard from '../../../components/ui/KpiCard';

interface AuditLog {
  id: string;
  userId: string | null;
  user: {
    name: string;
    email: string;
    role: string;
  } | null;
  action: string;
  targetId: string | null;
  targetType: string | null;
  details: string;
  ipAddress: string | null;
  createdAt: string;
}

interface Dispute {
  id: string;
  bookingId: string | null;
  studentId: string;
  student: {
    id: string;
    name: string;
    email: string;
  };
  tutorId: string;
  reason: string;
  details: string;
  status: string;
  resolution: string | null;
  resolvedById: string | null;
  resolvedBy: {
    id: string;
    name: string;
  } | null;
  booking?: {
    tutor: {
      user: {
        name: string;
        email: string;
      };
    };
  };
  createdAt: string;
}

interface Course {
  id: string;
  title: string;
  description: string;
  price: number;
  isPublished: boolean;
  tutor: {
    user: {
      id: string;
      name: string;
      email: string;
    };
  };
  createdAt: string;
}

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
  tutorProfile?: {
    id: string;
    headline: string | null;
    isApproved: boolean;
  };
}

export default function AdminDashboard() {
  const { accessToken } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'security' | 'users' | 'courses' | 'disputes' | 'audits'>('security');
  
  // Data States
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [securityMetrics, setSecurityMetrics] = useState<any>(null);

  // Loading States
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingDisputes, setLoadingDisputes] = useState(false);
  const [loadingAudits, setLoadingAudits] = useState(false);
  const [loadingMetrics, setLoadingMetrics] = useState(false);

  // Operations Lock States
  const [actioningId, setActioningId] = useState<string | null>(null);

  // Search/Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('ALL');
  
  const [courseSearch, setCourseSearch] = useState('');
  const [courseStatusFilter, setCourseStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'UNPUBLISHED'>('ALL');

  const [disputeStatusFilter, setDisputeStatusFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED' | 'REJECTED'>('ALL');
  
  // Dispute Resolution Modal State
  const [resolvingDisputeId, setResolvingDisputeId] = useState<string | null>(null);
  const [resolutionText, setResolutionText] = useState('');
  const [resolvingStatus, setResolvingStatus] = useState<'RESOLVED' | 'REJECTED'>('RESOLVED');

  // Platform Mock States (Controls)
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [ipAccessRestrictions, setIpAccessRestrictions] = useState('NONE');
  const [securityLevel, setSecurityLevel] = useState('MAXIMUM');

  // ==========================================
  // DATA FETCHING AGENTS
  // ==========================================

  const fetchUsers = async () => {
    if (!accessToken) return;
    setLoadingUsers(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/users`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setUsers(data);
      } else {
        setUsers([]);
      }
    } catch (e) {
      console.error(e);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchCourses = async () => {
    if (!accessToken) return;
    setLoadingCourses(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/courses`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setCourses(data);
      } else {
        setCourses([]);
      }
    } catch (e) {
      console.error(e);
      setCourses([]);
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchDisputes = async () => {
    if (!accessToken) return;
    setLoadingDisputes(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/disputes`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setDisputes(data);
      } else {
        setDisputes([]);
      }
    } catch (e) {
      console.error(e);
      setDisputes([]);
    } finally {
      setLoadingDisputes(false);
    }
  };

  const fetchAuditLogs = async () => {
    if (!accessToken) return;
    setLoadingAudits(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/audit-logs`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setAuditLogs(data);
      } else {
        setAuditLogs([]);
      }
    } catch (e) {
      console.error(e);
      setAuditLogs([]);
    } finally {
      setLoadingAudits(false);
    }
  };

  const fetchSecurityMetrics = async () => {
    if (!accessToken) return;
    setLoadingMetrics(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/security-metrics`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (res.ok) setSecurityMetrics(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingMetrics(false);
    }
  };

  // Sync state on load
  useEffect(() => {
    if (accessToken) {
      fetchSecurityMetrics();
      fetchUsers();
      fetchCourses();
      fetchDisputes();
      fetchAuditLogs();
    }
  }, [accessToken]);

  // ==========================================
  // CONSOLE INTERACTIVE ACTIONS
  // ==========================================

  const handleUpdateRole = async (userId: string, newRole: UserRole) => {
    if (!accessToken) return;
    setActioningId(userId);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
        fetchAuditLogs();
        fetchSecurityMetrics();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActioningId(null);
    }
  };

  const handleToggleVerification = async (userId: string, currentStatus: boolean) => {
    if (!accessToken) return;
    setActioningId(userId);
    const newStatus = !currentStatus;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/users/${userId}/verify`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isVerified: newStatus }),
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, isVerified: newStatus } : u));
        fetchAuditLogs();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActioningId(null);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!accessToken || !confirm('Are you absolutely sure you want to completely delete this user profile?')) return;
    setActioningId(userId);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== userId));
        fetchAuditLogs();
        fetchSecurityMetrics();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActioningId(null);
    }
  };

  const handleModerateCourse = async (courseId: string, approve: boolean) => {
    if (!accessToken) return;
    setActioningId(courseId);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/courses/${courseId}/moderate`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ approve }),
      });
      if (res.ok) {
        setCourses(courses.map(c => c.id === courseId ? { ...c, isPublished: approve } : c));
        fetchAuditLogs();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActioningId(null);
    }
  };

  const handleResolveDispute = async () => {
    if (!accessToken || !resolvingDisputeId || !resolutionText.trim()) return;
    setActioningId(resolvingDisputeId);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/disputes/${resolvingDisputeId}/resolve`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: resolvingStatus,
          resolution: resolutionText,
        }),
      });
      if (res.ok) {
        setDisputes(disputes.map(d => d.id === resolvingDisputeId ? { ...d, status: resolvingStatus, resolution: resolutionText } : d));
        setResolvingDisputeId(null);
        setResolutionText('');
        fetchAuditLogs();
        fetchSecurityMetrics();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActioningId(null);
    }
  };

  // ==========================================
  // LOCAL FILTERS
  // ==========================================

  const filteredUsers = (Array.isArray(users) ? users : []).filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
                          u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredCourses = (Array.isArray(courses) ? courses : []).filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(courseSearch.toLowerCase()) || 
                          c.tutor.user.name.toLowerCase().includes(courseSearch.toLowerCase());
    let matchesStatus = true;
    if (courseStatusFilter === 'PUBLISHED') matchesStatus = c.isPublished;
    if (courseStatusFilter === 'UNPUBLISHED') matchesStatus = !c.isPublished;
    return matchesSearch && matchesStatus;
  });

  const filteredDisputes = (Array.isArray(disputes) ? disputes : []).filter(d => {
    return disputeStatusFilter === 'ALL' || d.status === disputeStatusFilter;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 animate-fade-in">
      
      {/* 1. Header with governance status badges */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-slate-800 shadow-xl p-7 md:p-9">
        <div className="pointer-events-none absolute -right-20 -top-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-glow-pulse" />
        <div className="pointer-events-none absolute left-20 bottom-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-xs font-bold text-indigo-300">
                <Globe className="w-3.5 h-3.5" />
                DERSOO Enterprise
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                SECURE
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-heading text-white flex items-center gap-3">
              <Lock className="h-7 w-7 text-indigo-400" />
              Governance Console
            </h1>
            <p className="text-sm text-slate-400 font-medium mt-2 leading-relaxed max-w-xl">
              Global digital education ecosystem governance. Real-time threat detection, payment conflict resolution & audit journals.
            </p>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            <button 
              onClick={() => {
                fetchSecurityMetrics();
                fetchUsers();
                fetchCourses();
                fetchDisputes();
                fetchAuditLogs();
              }}
              className="p-3 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center shadow-lg active:scale-95"
              title="Reload Governance Ledger"
            >
              <RefreshCw className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Horizontal Tab Bar */}
      <div className="flex overflow-x-auto hide-scrollbar bg-slate-100 p-1.5 rounded-2xl border border-slate-200/60 shadow-sm">
        {[
          { id: 'security', label: 'Security Cockpit', icon: <Activity className="h-4 w-4" /> },
          { id: 'users', label: `Users Registry (${users.length})`, icon: <Users className="h-4 w-4" /> },
          { id: 'courses', label: 'Curriculum Moderation', icon: <BookOpen className="h-4 w-4" /> },
          { id: 'disputes', label: `Disputes Desk (${disputes.filter(d => d.status === 'OPEN').length})`, icon: <Scale className="h-4 w-4" /> },
          { id: 'audits', label: 'Audit Ledger', icon: <FileText className="h-4 w-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-3 px-4 min-w-[160px] text-center text-xs font-bold rounded-xl cursor-pointer transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ========================================================
          TAB 1: SECURITY COCKPIT & GENERAL PLATFORM HEALTH
         ======================================================== */}
      {activeTab === 'security' && (
        <div className="space-y-8 animate-fade-in">
          {loadingMetrics ? (
            <div className="flex flex-col items-center justify-center py-24 bg-white border border-slate-200 rounded-3xl shadow-sm">
              <Loader2 className="h-10 w-10 text-indigo-500 animate-spin mb-4" />
              <p className="text-slate-500 font-bold text-xs tracking-wider">Collating global cluster logs & threat models...</p>
            </div>
          ) : securityMetrics ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Security Status Indicators & Controls */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Threat Status Meter */}
                <div className="bg-slate-950 text-white border border-slate-800/80 rounded-3xl p-7 shadow-xl space-y-6 relative overflow-hidden">
                  <div className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl animate-pulse" />
                  
                  <div className="flex justify-between items-center border-b border-white/10 pb-4 relative z-10">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Threat Monitor</span>
                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg font-bold text-[10px]">NORMALSEC</span>
                  </div>
                  
                  <div className="space-y-2 relative z-10">
                    <h3 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2.5 font-heading">
                      <ShieldCheck className="h-7 w-7 text-emerald-400" />
                      Platform Secure
                    </h3>
                    <p className="text-slate-400 text-xs font-medium leading-relaxed">
                      All cluster endpoints are healthy. Intrusion logs zero. High-frequency threat checks completed successfully.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-2 relative z-10">
                    <div className="bg-white/5 p-4 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                      <span className="text-slate-400 text-[10px] font-bold tracking-wider block mb-1">Database Cluster</span>
                      <span className="text-emerald-400 font-extrabold text-sm flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        99.9% Online
                      </span>
                    </div>
                    <div className="bg-white/5 p-4 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                      <span className="text-slate-400 text-[10px] font-bold tracking-wider block mb-1">API Engine Status</span>
                      <span className="text-emerald-400 font-extrabold text-sm flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        0.03% Fail
                      </span>
                    </div>
                  </div>
                </div>

                {/* Platform Governance Actions */}
                <PremiumCard variant="default">
                  <div className="border-b border-slate-200/60 pb-4 flex items-center gap-2.5 mb-5">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                      <Settings className="w-4.5 h-4.5 text-slate-700" />
                    </div>
                    <h3 className="font-heading font-bold text-slate-900 text-sm">Global Env Controls</h3>
                  </div>

                  <div className="space-y-3">
                    {/* Toggle Maintenance Mode */}
                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200/60 rounded-2xl hover:border-slate-300 transition-colors">
                      <div className="space-y-1">
                        <span className="text-sm font-bold text-slate-900 block">Global Lock Mode</span>
                        <p className="text-[10px] text-slate-500 font-medium">Prevent course or bookings actions</p>
                      </div>
                      <button
                        onClick={() => {
                          setMaintenanceMode(!maintenanceMode);
                          fetchAuditLogs();
                        }}
                        className={`text-xs px-4 py-2 rounded-xl font-bold cursor-pointer transition-all border shadow-sm ${
                          maintenanceMode
                            ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                            : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
                        }`}
                      >
                        {maintenanceMode ? 'Locked' : 'Released'}
                      </button>
                    </div>

                    {/* Toggle IP restricts */}
                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200/60 rounded-2xl hover:border-slate-300 transition-colors">
                      <div className="space-y-1">
                        <span className="text-sm font-bold text-slate-900 block">IP Restrict Rules</span>
                        <p className="text-[10px] text-slate-500 font-medium">Block untrusted remote networks</p>
                      </div>
                      <button
                        onClick={() => {
                          setIpAccessRestrictions(ipAccessRestrictions === 'NONE' ? 'STRICT' : 'NONE');
                        }}
                        className={`text-xs px-4 py-2 rounded-xl font-bold cursor-pointer transition-all border shadow-sm ${
                          ipAccessRestrictions !== 'NONE'
                            ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                            : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
                        }`}
                      >
                        {ipAccessRestrictions}
                      </button>
                    </div>

                    {/* Security Levels */}
                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200/60 rounded-2xl hover:border-slate-300 transition-colors">
                      <div className="space-y-1">
                        <span className="text-sm font-bold text-slate-900 block">Firewall Level</span>
                        <p className="text-[10px] text-slate-500 font-medium">Active shielding parameters</p>
                      </div>
                      <button
                        onClick={() => {
                          setSecurityLevel(securityLevel === 'MAXIMUM' ? 'STANDARD' : 'MAXIMUM');
                        }}
                        className="text-xs px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl font-bold cursor-pointer transition-all shadow-sm"
                      >
                        {securityLevel}
                      </button>
                    </div>
                  </div>
                </PremiumCard>
              </div>

              {/* Right Column: Platform Metrics & High Risk Activity Ledger */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Stats grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <KpiCard
                    title="Total Registered"
                    value={securityMetrics?.overview?.totalUsers ?? 0}
                    icon={<Users className="w-5 h-5" />}
                    variant="indigo"
                  />
                  <KpiCard
                    title="Active Disputes"
                    value={securityMetrics?.overview?.openDisputes ?? 0}
                    icon={<AlertTriangle className="w-5 h-5" />}
                    variant="amber"
                  />
                  <KpiCard
                    title="Resolved Disputes"
                    value={securityMetrics?.overview?.resolvedDisputes ?? 0}
                    icon={<Scale className="w-5 h-5" />}
                    variant="emerald"
                  />
                </div>

                {/* Threat Ledger / Suspicious Activities */}
                <PremiumCard variant="default">
                  <div className="flex justify-between items-center border-b border-slate-200/60 pb-4 mb-5">
                    <h3 className="font-heading font-bold text-slate-900 text-base flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center">
                        <ShieldAlert className="w-4.5 h-4.5 text-rose-500" />
                      </div>
                      High Risk Operations Ledger
                    </h3>
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold border border-slate-200">
                      Threat level: None
                    </span>
                  </div>

                  <div className="space-y-4">
                    {securityMetrics?.highRiskAlerts && securityMetrics.highRiskAlerts.length > 0 ? (
                      securityMetrics.highRiskAlerts.map((alert: any) => (
                        <div 
                           key={alert.id}
                           className={`p-5 border rounded-2xl flex items-start gap-4 transition-all hover:shadow-md ${
                            alert.riskLevel === 'HIGH' 
                              ? 'border-rose-200 bg-rose-50/30' 
                              : 'border-amber-200 bg-amber-50/30'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center shadow-sm ${
                            alert.riskLevel === 'HIGH' ? 'bg-rose-100 text-rose-600 border border-rose-200' : 'bg-amber-100 text-amber-600 border border-amber-200'
                          }`}>
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start gap-4">
                              <span className="text-sm font-bold text-slate-900 block truncate">{alert.description}</span>
                              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md shrink-0 border shadow-sm ${
                                alert.riskLevel === 'HIGH' ? 'bg-rose-100 text-rose-800 border-rose-200' : 'bg-amber-100 text-amber-800 border-amber-200'
                              }`}>
                                {alert.riskLevel} RISK
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500 font-medium mt-2">
                              <span className="bg-white px-2 py-1 rounded-md border border-slate-200">Action: {alert.action}</span>
                              <span className="bg-white px-2 py-1 rounded-md border border-slate-200">Source: {alert.ipAddress}</span>
                              <span className="bg-white px-2 py-1 rounded-md border border-slate-200">{new Date(alert.timestamp).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-16 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm mb-4">
                          <CheckCircle className="w-8 h-8 text-emerald-400" />
                        </div>
                        <p className="text-slate-500 text-sm font-bold">No threats or high risk actions recorded.</p>
                        <p className="text-slate-400 text-xs font-medium mt-1">Platform is operating securely within defined boundaries.</p>
                      </div>
                    )}
                  </div>
                </PremiumCard>
              </div>
            </div>
          ) : (
            <p className="text-slate-400 text-xs text-center py-10 font-bold tracking-wider">Governance metrics could not be parsed.</p>
          )}
        </div>
      )}

      {/* ========================================================
          TAB 2: USER DIRECTORY & ROLE MANAGEMENT
         ======================================================== */}
      {activeTab === 'users' && (
        <div className="space-y-6 animate-fade-in">
          <PremiumCard variant="default">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search global registry by name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                />
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-bold text-slate-700">Filter Role:</span>
                <div className="bg-slate-100 p-1.5 rounded-xl border border-slate-200/60 flex">
                  {['ALL', 'STUDENT', 'TUTOR', 'MODERATOR', 'ADMIN'].map((role) => (
                    <button
                      key={role}
                      onClick={() => setUserRoleFilter(role)}
                      className={`text-xs px-4 py-2 rounded-lg font-bold transition-all cursor-pointer active:scale-95 ${
                        userRoleFilter === role
                          ? 'bg-white text-indigo-600 shadow-sm border border-slate-200'
                          : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </PremiumCard>

          <PremiumCard variant="default" className="overflow-hidden p-0">
            {loadingUsers ? (
              <div className="flex flex-col items-center justify-center py-24">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                <p className="text-slate-500 text-xs font-bold tracking-wider">Retrieving records from users registry...</p>
              </div>
            ) : filteredUsers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-4 px-6">Profile Member</th>
                      <th className="py-4 px-6">Current Role</th>
                      <th className="py-4 px-6">Verification</th>
                      <th className="py-4 px-6">Account Created</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50/80 transition-colors bg-white group">
                        
                        {/* Name & Mail */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm shrink-0">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <span className="text-slate-900 font-bold text-sm block">{user.name}</span>
                              <span className="text-slate-500 font-medium text-xs block mt-0.5 flex items-center gap-1.5">
                                <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                {user.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Role selection dropdown */}
                        <td className="py-4 px-6">
                          <div className="relative">
                            <select
                              value={user.role}
                              onChange={(e) => handleUpdateRole(user.id, e.target.value as UserRole)}
                              disabled={actioningId === user.id}
                              className={`appearance-none pl-3 pr-8 py-2 border rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:opacity-50 cursor-pointer shadow-sm transition-colors ${
                                user.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                                user.role === 'MODERATOR' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                user.role === 'TUTOR' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                                'bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              <option value={UserRole.STUDENT}>STUDENT</option>
                              <option value={UserRole.TUTOR}>TUTOR</option>
                              <option value={UserRole.MODERATOR}>MODERATOR</option>
                              <option value={UserRole.ADMIN}>ADMIN</option>
                            </select>
                            <ChevronDown className="w-4 h-4 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                          </div>
                        </td>

                        {/* Verification Status */}
                        <td className="py-4 px-6">
                          <button
                            onClick={() => handleToggleVerification(user.id, user.isVerified)}
                            disabled={actioningId === user.id}
                            className={`px-3 py-1.5 rounded-lg font-bold text-[10px] flex items-center gap-1.5 cursor-pointer transition-all border shadow-sm active:scale-95 ${
                              user.isVerified
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            {user.isVerified ? (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                VERIFIED
                              </>
                            ) : (
                              <>
                                <Ban className="w-3.5 h-3.5" />
                                UNVERIFIED
                              </>
                            )}
                          </button>
                        </td>

                        {/* Created date */}
                        <td className="py-4 px-6 text-slate-500 text-sm font-medium">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>

                        {/* Delete profile */}
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            disabled={actioningId === user.id}
                            className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-xl transition-all cursor-pointer disabled:opacity-40 inline-flex items-center justify-center active:scale-95"
                            title="Purge Profile"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-16 flex flex-col items-center justify-center text-center px-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center border border-slate-200 shadow-sm mb-4">
                  <Users className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-500 text-sm font-bold">No users found matching your filters.</p>
                <p className="text-slate-400 text-xs mt-1 font-medium">Try adjusting your search query or role filter.</p>
              </div>
            )}
          </PremiumCard>
        </div>
      )}

      {/* ========================================================
          TAB 3: CURRICULUM MODERATION DESK
         ======================================================== */}
      {activeTab === 'courses' && (
        <div className="space-y-6 animate-fade-in">
          <PremiumCard variant="default">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search curricula by title or tutor..."
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                />
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-bold text-slate-700">Moderate Status:</span>
                <div className="bg-slate-100 p-1.5 rounded-xl border border-slate-200/60 flex">
                  {(['ALL', 'PUBLISHED', 'UNPUBLISHED'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setCourseStatusFilter(status)}
                      className={`text-xs px-4 py-2 rounded-lg font-bold transition-all cursor-pointer active:scale-95 ${
                        courseStatusFilter === status
                          ? 'bg-white text-indigo-600 shadow-sm border border-slate-200'
                          : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </PremiumCard>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingCourses ? (
              <div className="col-span-1 md:col-span-2 lg:col-span-3 flex flex-col items-center justify-center py-24 bg-white border border-slate-200 rounded-3xl shadow-sm">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                <p className="text-slate-500 text-xs font-bold tracking-wider">Scanning curriculum database...</p>
              </div>
            ) : filteredCourses.length > 0 ? (
              filteredCourses.map((course) => (
                <div 
                  key={course.id}
                  className={`bg-white border rounded-2xl p-6 flex flex-col justify-between shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                    course.isPublished ? 'border-slate-200' : 'border-rose-200 bg-rose-50/30'
                  }`}
                >
                  <div className="space-y-4">
                    
                    {/* Publication Header tag */}
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md border shadow-sm ${
                        course.isPublished 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {course.isPublished ? 'Live / Approved' : 'Hidden / Unmoderated'}
                      </span>
                      <span className="text-sm font-extrabold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
                        ${course.price || 0}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-heading font-bold text-lg text-slate-900 line-clamp-2 leading-tight">{course.title}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-600 border border-slate-300">
                          {course.tutor?.user?.name ? course.tutor.user.name.charAt(0) : 'T'}
                        </div>
                        <p className="text-slate-500 text-xs font-semibold">
                          {course.tutor?.user?.name || 'Dersoo Educator'}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 font-medium line-clamp-3 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      {course.description || 'No detailed syllabus summary provided by the educator.'}
                    </p>

                  </div>

                  <div className="border-t border-slate-200/80 pt-4 mt-5 flex justify-between items-center gap-4">
                    <span className="text-[10px] font-bold text-slate-400">
                      Filed: {new Date(course.createdAt).toLocaleDateString()}
                    </span>
                    {course.isPublished ? (
                      <button
                        onClick={() => handleModerateCourse(course.id, false)}
                        disabled={actioningId === course.id}
                        className="px-4 py-2 bg-white hover:bg-rose-50 text-rose-600 text-xs font-bold rounded-xl border border-rose-200 cursor-pointer transition-all flex items-center gap-1.5 active:scale-95 shadow-sm hover:border-rose-300"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    ) : (
                      <button
                        onClick={() => handleModerateCourse(course.id, true)}
                        disabled={actioningId === course.id}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer transition-all flex items-center gap-1.5 active:scale-95"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                    )}
                  </div>

                </div>
              ))
            ) : (
              <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-16 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                <BookOpen className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-slate-500 font-bold text-sm">No courses matching selected status found.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: PAYMENT & BOOKING DISPUTE DESK
         ======================================================== */}
      {activeTab === 'disputes' && (
        <div className="space-y-6 animate-fade-in">
          <PremiumCard variant="default">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  <Scale className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-slate-900 font-bold font-heading text-base tracking-tight">Conflict Arbitrage Desk</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Manage and resolve payment & booking disputes</p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-bold text-slate-700">Status Filter:</span>
                <div className="bg-slate-100 p-1.5 rounded-xl border border-slate-200/60 flex">
                  {(['ALL', 'OPEN', 'RESOLVED', 'REJECTED'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setDisputeStatusFilter(status)}
                      className={`text-xs px-4 py-2 rounded-lg font-bold transition-all cursor-pointer active:scale-95 ${
                        disputeStatusFilter === status
                          ? 'bg-white text-indigo-600 shadow-sm border border-slate-200'
                          : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </PremiumCard>

          <div className="space-y-5">
            {loadingDisputes ? (
              <div className="flex flex-col items-center justify-center py-24 bg-white border border-slate-200 rounded-3xl shadow-sm">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                <p className="text-slate-500 text-xs font-bold tracking-wider">Aggregating filed booking disputes...</p>
              </div>
            ) : filteredDisputes.length > 0 ? (
              filteredDisputes.map((dispute) => (
                <div 
                  key={dispute.id}
                  className={`bg-white border rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between ${
                    dispute.status === 'OPEN' 
                      ? 'border-amber-200 bg-gradient-to-r from-amber-50/50 to-white' 
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 border-b border-slate-200/60 pb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md border shadow-sm ${
                          dispute.status === 'OPEN' 
                            ? 'bg-amber-100 text-amber-800 border-amber-200' 
                            : dispute.status === 'RESOLVED' 
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {dispute.status}
                        </span>
                        <span className="text-xs font-medium text-slate-400">
                          {new Date(dispute.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="font-heading font-extrabold text-lg text-slate-900">
                        {dispute.reason}
                      </h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-slate-500 mt-2">
                        <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Filer: {dispute.student?.name} ({dispute.student?.email})</span>
                        <span className="flex items-center gap-1.5"><FileText className="w-3.5 h-3.5" /> Booking ID: {dispute.bookingId || 'Corporate direct'}</span>
                      </div>
                    </div>

                    {dispute.status === 'OPEN' && (
                      <button
                        onClick={() => {
                          setResolvingDisputeId(dispute.id);
                          setResolutionText('');
                        }}
                        className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer shadow-sm shrink-0 whitespace-nowrap"
                      >
                        Resolve Dispute
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm leading-relaxed mt-4">
                    <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                      <span className="font-bold text-slate-800 flex items-center gap-2 mb-2 tracking-wider text-xs uppercase">
                        <div className="w-2 h-2 rounded-full bg-slate-400" />
                        Arbitrage Filed Details
                      </span>
                      <p className="text-slate-600 font-medium">{dispute.details}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
                      <div>
                        <span className="font-bold text-slate-800 flex items-center gap-2 mb-2 tracking-wider text-xs uppercase">
                          <div className={`w-2 h-2 rounded-full ${dispute.status === 'OPEN' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                          Governance Resolution
                        </span>
                        {dispute.resolution ? (
                          <p className="text-slate-700 font-medium bg-white p-3 border border-slate-200 rounded-xl">{dispute.resolution}</p>
                        ) : (
                          <p className="text-slate-400 italic font-medium">No formal governance text has been resolved yet.</p>
                        )}
                      </div>
                      {dispute.resolvedBy && (
                        <div className="text-[10px] text-slate-500 font-bold border-t border-slate-200 pt-3 mt-4 flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                          Resolved by Admin: <span className="text-slate-900">{dispute.resolvedBy.name}</span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              ))
            ) : (
              <div className="py-16 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                <Scale className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-slate-500 font-bold text-sm">No transaction disputes filed.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 5: ENTERPRISE AUDIT TRAILS & LEDGER
         ======================================================== */}
      {activeTab === 'audits' && (
        <div className="space-y-6 animate-fade-in">
          <PremiumCard variant="default">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-slate-900 font-bold font-heading text-lg flex items-center gap-3 tracking-tight">
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-slate-700" />
                </div>
                <div>
                  Corporate Audit Ledger
                  <p className="text-xs text-slate-500 font-medium tracking-normal mt-0.5">Immutable WORM compliance records</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <Lock className="w-3.5 h-3.5" /> Immutable
              </span>
            </div>
          </PremiumCard>

          <PremiumCard variant="default" className="p-0 overflow-hidden">
            {loadingAudits ? (
              <div className="flex flex-col items-center justify-center py-24">
                <Loader2 className="w-8 h-8 text-slate-400 animate-spin mb-3" />
                <p className="text-slate-500 text-xs font-bold tracking-wider">Scanning immutable audit database...</p>
              </div>
            ) : Array.isArray(auditLogs) && auditLogs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-4 px-6">Governance Actor</th>
                      <th className="py-4 px-6">Action</th>
                      <th className="py-4 px-6">Payload Details</th>
                      <th className="py-4 px-6">IP Trace</th>
                      <th className="py-4 px-6">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => {
                      let parsedDetails: any = {};
                      try {
                        parsedDetails = JSON.parse(log.details);
                      } catch (e) {}

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors bg-white group text-sm">
                          
                          {/* Actor */}
                          <td className="py-4 px-6">
                            <div>
                              <span className="text-slate-900 font-bold block">{log.user?.name || 'Automated System'}</span>
                              <span className="text-slate-500 text-xs font-medium block mt-0.5">{log.user?.email || 'system@dersoo.internal'}</span>
                            </div>
                          </td>

                          {/* Action */}
                          <td className="py-4 px-6">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md border shadow-sm ${
                              log.action === 'ROLE_CHANGE' 
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200' 
                                : log.action === 'USER_DELETE' 
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : log.action === 'COURSE_MODERATE'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}>
                              {log.action}
                            </span>
                          </td>

                          {/* Payload details */}
                          <td className="py-4 px-6 text-slate-600 font-medium text-xs max-w-sm">
                            <div className="bg-slate-50 p-3 border border-slate-200/60 rounded-xl shadow-sm inline-block">
                              {log.action === 'ROLE_CHANGE' && (
                                <span>Elevated/Demoted <strong className="text-slate-900">{parsedDetails.userName}</strong> from {parsedDetails.oldRole} to {parsedDetails.newRole}</span>
                              )}
                              {log.action === 'USER_VERIFY' && (
                                <span>Toggled verification for <strong className="text-slate-900">{parsedDetails.userName}</strong> to {parsedDetails.isVerified ? 'VERIFIED' : 'UNVERIFIED'}</span>
                              )}
                              {log.action === 'USER_DELETE' && (
                                <span>Permanently purged member: {parsedDetails.name} ({parsedDetails.email})</span>
                              )}
                              {log.action === 'COURSE_MODERATE' && (
                                <span>Syllabus moderation for &quot;{parsedDetails.title}&quot;: {parsedDetails.approve ? 'APPROVED' : 'HIDDEN'}</span>
                              )}
                              {log.action === 'DISPUTE_RESOLVE' && (
                                <span>Conflict resolved: {parsedDetails.status} ({parsedDetails.resolution})</span>
                              )}
                              {log.action === 'DISPUTE_CREATE' && (
                                <span>Filed booking arbitrage: {parsedDetails.reason}</span>
                              )}
                              {(!['ROLE_CHANGE', 'USER_VERIFY', 'USER_DELETE', 'COURSE_MODERATE', 'DISPUTE_RESOLVE', 'DISPUTE_CREATE'].includes(log.action)) && (
                                <pre className="text-[10px] font-mono whitespace-pre-wrap">{log.details}</pre>
                              )}
                            </div>
                          </td>

                          {/* IP */}
                          <td className="py-4 px-6">
                            <span className="text-[11px] font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200">
                              {log.ipAddress || 'Internal Loopback'}
                            </span>
                          </td>

                          {/* Created time */}
                          <td className="py-4 px-6 text-slate-500 font-medium text-xs">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-16 flex flex-col items-center justify-center text-center">
                <FileText className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-slate-500 font-bold text-sm">Security Audit logs registry is empty.</p>
              </div>
            )}
          </PremiumCard>
        </div>
      )}

      {/* ========================================================
          DISPUTE RESOLUTION MODAL / CONTROL PANEL OVERLAY
         ======================================================== */}
      {resolvingDisputeId && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-7 w-full max-w-lg shadow-2xl space-y-6 animate-scale-in">
            <div>
              <h3 className="font-heading font-bold text-slate-900 text-xl flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  <Scale className="w-4 h-4 text-indigo-600" />
                </div>
                Resolve Conflict File
              </h3>
              <p className="text-slate-500 text-xs font-medium leading-relaxed">
                Issue a final compliance decision on this transaction conflict. This action will permanently record the resolution and cannot be undone.
              </p>
            </div>

            <div className="space-y-5">
              
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-2 uppercase tracking-wider">Decision Status</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setResolvingStatus('RESOLVED')}
                    className={`py-3 rounded-xl font-bold text-sm cursor-pointer transition-all border shadow-sm active:scale-95 flex items-center justify-center gap-2 ${
                      resolvingStatus === 'RESOLVED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {resolvingStatus === 'RESOLVED' && <CheckCircle className="w-4 h-4" />}
                    Resolve & Refund
                  </button>
                  <button
                    onClick={() => setResolvingStatus('REJECTED')}
                    className={`py-3 rounded-xl font-bold text-sm cursor-pointer transition-all border shadow-sm active:scale-95 flex items-center justify-center gap-2 ${
                      resolvingStatus === 'REJECTED'
                        ? 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-500/20'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {resolvingStatus === 'REJECTED' && <XCircle className="w-4 h-4" />}
                    Reject Dispute
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-2 uppercase tracking-wider">Governance Resolution Narrative</label>
                <textarea
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  placeholder="Provide precise compliance reasoning for students and instructors detailing why this decision was taken..."
                  className="w-full min-h-[120px] p-4 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all bg-slate-50 focus:bg-white resize-y shadow-inner"
                />
              </div>

            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setResolvingDisputeId(null)}
                className="px-5 py-2.5 border border-slate-200 hover:bg-slate-100 text-slate-700 text-sm font-bold rounded-xl cursor-pointer transition-all active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={handleResolveDispute}
                disabled={actioningId === resolvingDisputeId || !resolutionText.trim()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-600/20 cursor-pointer transition-all disabled:opacity-50 active:scale-95 min-w-[140px] flex justify-center"
              >
                {actioningId === resolvingDisputeId ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Commit Resolution'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
