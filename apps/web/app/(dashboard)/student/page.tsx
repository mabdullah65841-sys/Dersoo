'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/auth';
import { coursesService } from '../../../modules/courses/services/courses.service';
import { analyticsService } from '../../../modules/analytics/services/analytics.service';
import {
  BookOpen,
  GraduationCap,
  CheckCircle,
  Award,
  Loader2,
  ArrowRight,
  Clock,
  Activity,
  Sparkles,
  Bot,
  Brain,
  Star,
  Compass,
  Zap,
  Flame,
  Calendar,
  TrendingUp,
  ChevronRight,
  PlayCircle,
  Target,
  BarChart3,
  Trophy,
  Bookmark,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import Badge from '../../../components/ui/Badge';
import PremiumCard from '../../../components/ui/PremiumCard';
import KpiCard from '../../../components/ui/KpiCard';

interface SavedTutor {
  id: string;
  name: string;
  avatar: string;
  skills: string[];
  hourlyRate: number;
  rating: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
}

interface AiRecommendation {
  focusSubject: string;
  tip: string;
  actionUrl: string;
  actionText: string;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-white border border-slate-200/80 rounded-2xl p-6 animate-pulse ${className}`}>
      <div className="h-4 bg-slate-100 rounded-lg w-1/3 mb-4" />
      <div className="space-y-3">
        <div className="h-3 bg-slate-100 rounded-lg w-full" />
        <div className="h-3 bg-slate-100 rounded-lg w-4/5" />
        <div className="h-3 bg-slate-100 rounded-lg w-2/3" />
      </div>
    </div>
  );
}

/* SVG Progress Ring */
function ProgressRing({ progress, size = 48, stroke = 4 }: { progress: number; size?: number; stroke?: number }) {
  const radius = (size - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;
  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#006c49"
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-1000"
      />
    </svg>
  );
}

export default function StudentDashboardPage() {
  const { user } = useAuthStore();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [studyStreak, setStudyStreak] = useState(6);

  const [savedTutors] = useState<SavedTutor[]>([
    {
      id: 't-1',
      name: 'Sarah Johnson',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100',
      skills: ['TypeScript', 'Next.js', 'NestJS'],
      hourlyRate: 45,
      rating: 4.9,
    },
    {
      id: 't-2',
      name: 'Ali Hassan',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100',
      skills: ['PostgreSQL', 'Prisma', 'Redis'],
      hourlyRate: 35,
      rating: 4.8,
    },
  ]);

  const [achievements] = useState<Achievement[]>([
    {
      id: 'ac-1',
      title: 'Speed Learner',
      description: 'Finished 5 lessons in a single day.',
      icon: '⚡',
      color: 'text-amber-700',
      bgColor: 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200/80',
    },
    {
      id: 'ac-2',
      title: 'SQL Guru',
      description: 'Scored 100% on relational database quiz.',
      icon: '💾',
      color: 'text-blue-700',
      bgColor: 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200/80',
    },
    {
      id: 'ac-3',
      title: 'Consistent Student',
      description: 'Maintained a 5-day learning streak.',
      icon: '🔥',
      color: 'text-orange-700',
      bgColor: 'bg-gradient-to-br from-orange-50 to-red-50 border-orange-200/80',
    },
  ]);

  const [aiRecommendation] = useState<AiRecommendation>({
    focusSubject: 'Relational Database Queries',
    tip: 'Your average quiz score on SQL module is 68%. Try taking the AI Quiz practice test on "Prisma Relations" to clear joins concepts.',
    actionUrl: '/student/ai-quiz',
    actionText: 'Start Prisma Quiz',
  });

  useEffect(() => {
    if (user) {
      loadStudentData();
    }
  }, [user]);

  const loadStudentData = async () => {
    try {
      setLoading(true);
      const [enrolledRes, certsRes, analyticsRes] = await Promise.all([
        coursesService.getMyEnrollments(),
        coursesService.getMyCertificates(),
        analyticsService.getStudentAnalytics(),
      ]);
      setEnrollments(Array.isArray(enrolledRes) ? enrolledRes : []);
      setCertificates(Array.isArray(certsRes) ? certsRes : []);
      setAnalytics(analyticsRes);
    } catch (e) {
      console.error('Failed to load student learn dashboard:', e);
      setEnrollments([]);
      setCertificates([]);
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="space-y-8 max-w-7xl mx-auto pb-16">
        <div className="h-52 bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 rounded-3xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white border border-slate-200/80 rounded-2xl p-6 animate-pulse h-28">
              <div className="h-3 bg-slate-100 rounded w-1/2 mb-4" />
              <div className="h-8 bg-slate-100 rounded w-1/3" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <SkeletonCard className="h-64" />
            <SkeletonCard className="h-52" />
          </div>
          <div className="space-y-6">
            <SkeletonCard className="h-40" />
            <SkeletonCard className="h-52" />
          </div>
        </div>
      </div>
    );
  }

  const safeEnrollments = Array.isArray(enrollments) ? enrollments : [];
  const safeCertificates = Array.isArray(certificates) ? certificates : [];

  const enrolledCourses = analytics?.overview?.enrolledCourses ?? safeEnrollments.length;
  const completedCourses = analytics?.overview?.completedCourses ?? safeEnrollments.filter((e) => e.completed).length;
  const averageProgress = analytics?.overview?.averageProgress ?? 0;
  const completedLessonsCount = analytics?.overview?.completedLessons ?? 0;
  const quizzesTakenCount = analytics?.overview?.quizzesTaken ?? 0;
  const averageQuizScore = analytics?.overview?.averageQuizScore ?? 0;

  const greeting = getTimeGreeting();

  // Weekly study data for the mini chart
  const weeklyData = [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 1.8 },
    { day: 'Wed', hours: 3.2 },
    { day: 'Thu', hours: 0.5 },
    { day: 'Fri', hours: 2.0 },
    { day: 'Sat', hours: 4.1 },
    { day: 'Sun', hours: 1.2 },
  ];
  const maxWeeklyHours = Math.max(...weeklyData.map((d) => d.hours));

  return (
    <div className="space-y-7 max-w-7xl mx-auto pb-16">

      {/* ════════════════════════════════════════════════════════
          HERO WELCOME BANNER
      ════════════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-emerald-950/80 to-slate-900 border border-slate-800/50 p-7 md:p-9 shadow-2xl">
        {/* Ambient orbs */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-emerald-500/15 blur-3xl animate-glow-pulse" />
        <div className="pointer-events-none absolute -bottom-20 left-8 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 left-1/3 w-96 h-32 bg-emerald-400/5 blur-2xl rounded-full" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left — Greeting + Quick Actions */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                Student Workspace
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-white leading-tight">
                {greeting}, {user.name?.split(' ')[0]}! 🎯
              </h1>
              <p className="text-sm text-slate-400 font-medium mt-1.5 leading-relaxed max-w-lg">
                Here&apos;s your learning overview for today. Keep up the great work!
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/student/ai-tutor"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/20 cursor-pointer hover:-translate-y-0.5"
              >
                <Bot className="w-3.5 h-3.5" />
                AI Tutor
              </Link>
              <Link
                href="/explore-courses"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 border border-white/20 text-white rounded-xl text-xs font-bold hover:bg-white/15 transition-all cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                Browse Courses
              </Link>
              <Link
                href="/student/bookings"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 text-white/90 rounded-xl text-xs font-semibold hover:bg-white/10 transition-all cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                Book a Session
              </Link>
            </div>
          </div>

          {/* Right — Study Streak */}
          <div
            onClick={() => setStudyStreak(studyStreak + 1)}
            title="Click to log today's study session!"
            className="cursor-pointer shrink-0 flex flex-col items-center justify-center gap-2 px-8 py-5 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm hover:bg-white/10 transition-all group select-none hover:-translate-y-0.5"
          >
            <div className="relative">
              <Flame className="w-10 h-10 text-orange-400 drop-shadow-[0_0_12px_rgba(251,146,60,0.7)] group-hover:scale-110 transition-transform" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-400 rounded-full animate-ping opacity-70" />
            </div>
            <div className="text-center">
              <span className="text-3xl font-bold text-white block leading-none">{studyStreak}</span>
              <span className="text-sm font-semibold text-orange-300 block mt-1">
                Day Streak
              </span>
            </div>
            {averageQuizScore > 75 && (
              <span className="mt-1 text-xs font-semibold text-amber-300 bg-amber-900/40 border border-amber-500/30 px-2 py-0.5 rounded-full">
                Elite Learner ⭐
              </span>
            )}
          </div>
        </div>

        {/* Streak calendar dots */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">This Week</span>
            <div className="flex items-center gap-3">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <span className="text-[9px] font-bold text-slate-500">{day}</span>
                  <div
                    className={`w-3 h-3 rounded-full transition-all ${
                      i < studyStreak % 7
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                        : 'bg-slate-700 border border-slate-600'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
          KPI STATS ROW
      ════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard
          title="Enrolled Courses"
          value={enrolledCourses}
          icon={<GraduationCap className="h-5 w-5" />}
          variant="indigo"
          trend={{ value: '+2 this month', positive: true }}
        />
        <KpiCard
          title="Lessons Mastered"
          value={completedLessonsCount}
          icon={<Activity className="h-5 w-5" />}
          variant="emerald"
          trend={{ value: '+8 this week', positive: true }}
        />
        <KpiCard
          title="Avg. Progress"
          value={`${averageProgress}%`}
          icon={<BookOpen className="h-5 w-5" />}
          variant="violet"
        />
        <KpiCard
          title="Avg. Quiz Score"
          value={quizzesTakenCount > 0 ? `${averageQuizScore}%` : '—'}
          icon={<Award className="h-5 w-5" />}
          variant="amber"
        />
      </div>

      {/* ════════════════════════════════════════════════════════
          MAIN GRID (8/4 split)
      ════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">

        {/* ── LEFT COLUMN (8 cols) ──────────────────────────── */}
        <div className="lg:col-span-8 space-y-7">

          {/* Continue Learning */}
          <PremiumCard variant="default">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <PlayCircle className="w-4.5 h-4.5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-heading text-slate-900 leading-tight">
                    Continue Learning
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {safeEnrollments.length} active course{safeEnrollments.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <Link
                href="/student/marketplace"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
              >
                Browse All
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {safeEnrollments.length > 0 ? (
              <div className="space-y-3">
                {safeEnrollments.map((enr) => {
                  const progress = enr.progress ?? 0;
                  return (
                    <div
                      key={enr.id}
                      className="group flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-gradient-to-r from-slate-50 to-white border border-slate-200/60 rounded-2xl hover:border-emerald-200 hover:shadow-md transition-all duration-300"
                    >
                      <div className="relative shrink-0">
                        <img
                          src={
                            enr.course?.imageUrl ||
                            'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=150&h=100'
                          }
                          alt={enr.course?.title}
                          className="w-20 h-14 rounded-xl object-cover border border-slate-200 shadow-sm"
                        />
                        <div className="absolute -bottom-1 -right-1">
                          <ProgressRing progress={progress} size={28} stroke={3} />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-emerald-700 transition-colors">
                          {enr.course?.title || 'Course Module'}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          {enr.course?.tutor?.user?.name || 'Sarah Johnson'} &bull;{' '}
                          {enr.course?.type || 'RECORDED'}
                        </p>
                        <div className="mt-2.5 flex items-center gap-3">
                          <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full rounded-full transition-all duration-700"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-600 shrink-0">{progress}%</span>
                        </div>
                      </div>
                      <Link
                        href={`/student/courses/${enr.courseId}`}
                        className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm hover:shadow-lg hover:shadow-emerald-500/20 hover:-translate-y-0.5"
                      >
                        Resume
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 px-6 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-4 bg-gradient-to-b from-slate-50/50 to-white">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200/50 flex items-center justify-center">
                  <BookOpen className="w-7 h-7 text-emerald-500" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 font-heading">Start Your Learning Journey</h4>
                  <p className="text-xs text-slate-500 font-medium mt-1.5 max-w-xs mx-auto leading-relaxed">
                    Explore thousands of premium courses, live cohorts, and 1-on-1 mentorships — built by world-class educators.
                  </p>
                </div>
                <Link
                  href="/explore-courses"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Explore Courses
                </Link>
              </div>
            )}
          </PremiumCard>

          {/* Weekly Study Chart */}
          <PremiumCard variant="default">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  <BarChart3 className="w-4.5 h-4.5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-heading text-slate-900 leading-tight">
                    Weekly Study Hours
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {weeklyData.reduce((sum, d) => sum + d.hours, 0).toFixed(1)}h total this week
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
                ↑ 12% vs last week
              </span>
            </div>

            <div className="h-40 flex items-end justify-between gap-3 px-2">
              {weeklyData.map((item, idx) => {
                const heightPct = Math.max(8, (item.hours / maxWeeklyHours) * 100);
                const isToday = idx === new Date().getDay() - 1;
                return (
                  <div key={idx} className="flex flex-col items-center gap-2 flex-1 group">
                    <div className="w-full flex items-end justify-center relative h-28">
                      <span className="absolute -top-6 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow-lg">
                        {item.hours}h
                      </span>
                      <div
                        className={`w-full max-w-[36px] rounded-t-xl transition-all duration-300 cursor-pointer animate-bar-grow ${
                          isToday
                            ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-lg shadow-emerald-500/20'
                            : 'bg-gradient-to-t from-slate-300 to-slate-200 hover:from-indigo-500 hover:to-indigo-400'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className={`text-[10px] font-bold ${isToday ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </PremiumCard>

          {/* Achievements Grid */}
          <PremiumCard variant="default">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/60 flex items-center justify-center">
                <Trophy className="w-4.5 h-4.5 text-amber-600" />
              </div>
              <div>
                <h3 className="text-base font-bold font-heading text-slate-900 leading-tight">
                  Achievements
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {achievements.length} badges earned
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {achievements.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 border rounded-2xl flex items-start gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 ${item.bgColor}`}
                >
                  <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-xl shadow-sm shrink-0 border border-white/80">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold leading-tight ${item.color}`}>{item.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </PremiumCard>
        </div>

        {/* ── RIGHT COLUMN (4 cols) ──────────────────────────── */}
        <div className="lg:col-span-4 space-y-6">

          {/* AI Insight Widget */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-emerald-950/60 to-slate-900 border border-emerald-500/10 p-5 shadow-xl">
            <div className="pointer-events-none absolute -top-8 -right-8 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl animate-glow-pulse" />
            <div className="relative z-10 space-y-3.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-emerald-400 animate-pulse" />
                </div>
                <span className="text-xs font-bold text-emerald-400">
                  AI Study Insight
                </span>
              </div>
              <h4 className="text-sm font-bold text-white leading-tight">{aiRecommendation.focusSubject}</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">{aiRecommendation.tip}</p>
              <Link
                href={aiRecommendation.actionUrl}
                className="inline-flex items-center gap-1.5 w-full justify-center py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5"
              >
                <Zap className="w-3.5 h-3.5" />
                {aiRecommendation.actionText}
              </Link>
            </div>
          </div>

          {/* Upcoming Sessions */}
          <PremiumCard variant="default">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                </div>
                <h3 className="text-sm font-bold font-heading text-slate-900">Upcoming Sessions</h3>
              </div>
              <Link
                href="/student/bookings"
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
              >
                View all
              </Link>
            </div>

            <div className="space-y-3">
              <div className="relative pl-5 before:absolute before:left-1.5 before:top-2 before:bottom-0 before:w-px before:bg-slate-200">
                <div className="absolute left-0 top-1.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white ring-2 ring-emerald-100" />
                <div className="p-3.5 bg-gradient-to-r from-slate-50 to-white border border-slate-200/60 rounded-2xl space-y-2.5 hover:border-emerald-200 transition-all duration-300">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">Database Index Optimizations</h4>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">with Sarah Johnson</p>
                    </div>
                    <span className="shrink-0 text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/50 px-2 py-0.5 rounded-md">
                      TOMORROW
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                      <Clock className="w-3 h-3 text-slate-400" />
                      May 20, 2026 · 4:00 PM
                    </span>
                    <Link
                      href="/student/bookings"
                      className="text-xs font-bold bg-slate-900 hover:bg-emerald-600 text-white px-3.5 py-1.5 rounded-lg transition-all cursor-pointer shadow-sm hover:shadow-lg hover:shadow-emerald-500/20"
                    >
                      Join →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </PremiumCard>

          {/* Preferred Tutors */}
          <PremiumCard variant="default">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center">
                  <Star className="w-4 h-4 text-amber-500" />
                </div>
                <h3 className="text-sm font-bold font-heading text-slate-900">Preferred Tutors</h3>
              </div>
              <Link
                href="/student/favorites"
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
              >
                Manage
              </Link>
            </div>

            <div className="space-y-2.5">
              {savedTutors.map((tutor) => (
                <div
                  key={tutor.id}
                  className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200/60 rounded-2xl hover:border-slate-300 hover:shadow-sm transition-all duration-300"
                >
                  <img
                    src={tutor.avatar}
                    alt={tutor.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm shrink-0 ring-2 ring-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 truncate">{tutor.name}</h4>
                    <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
                      {tutor.skills.slice(0, 2).join(', ')}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-slate-900 block">${tutor.hourlyRate}/hr</span>
                    <span className="text-[10px] text-amber-600 font-bold flex items-center justify-end gap-0.5">
                      ★ {tutor.rating}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/find-tutors"
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2.5 bg-slate-50 border border-slate-200 hover:bg-emerald-50 hover:border-emerald-200 text-slate-600 hover:text-emerald-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              Discover Tutors
            </Link>
          </PremiumCard>

          {/* Learning Milestones */}
          {analytics && analytics.milestones && analytics.milestones.length > 0 ? (
            <PremiumCard variant="default">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                </div>
                <h3 className="text-sm font-bold font-heading text-slate-900">Milestones</h3>
              </div>
              <div className="relative border-l-2 border-slate-200 ml-2 pl-5 space-y-4 py-1">
                {analytics.milestones.map((item: any) => (
                  <div key={item.id} className="relative">
                    <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-purple-500 border-2 border-white ring-2 ring-purple-100 shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">{item.title}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed mt-0.5 font-medium">
                        {item.description}
                      </p>
                      <span className="text-[10px] font-bold text-slate-400 block mt-0.5">
                        {new Date(item.date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </PremiumCard>
          ) : null}

          {/* Certificates */}
          <PremiumCard variant="default">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center">
                  <Award className="w-4 h-4 text-amber-600" />
                </div>
                <h3 className="text-sm font-bold font-heading text-slate-900">Certificates</h3>
              </div>
              <span className="text-xs font-bold text-amber-800 bg-amber-100 border border-amber-200/50 px-2 py-0.5 rounded-full">
                {safeCertificates.length}
              </span>
            </div>

            {safeCertificates.length > 0 ? (
              <div className="space-y-2.5">
                {safeCertificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-3 bg-gradient-to-r from-amber-50/50 to-white border border-amber-100 rounded-2xl flex items-start justify-between gap-3 hover:shadow-sm transition-all duration-300"
                  >
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                        {cert.course?.title || 'Graduation Award'}
                      </h4>
                      <span className="text-[10px] font-mono text-slate-400 font-bold mt-0.5 block">
                        {cert.credentialId}
                      </span>
                    </div>
                    <Link
                      href={`/student/certificates/verify/${cert.credentialId}`}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-800 transition-colors"
                    >
                      Verify
                      <ExternalLink className="w-2.5 h-2.5" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border-2 border-dashed border-amber-100 rounded-2xl p-5 text-center space-y-2 bg-gradient-to-b from-amber-50/30 to-white">
                <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center mx-auto">
                  <Award className="w-5 h-5 text-amber-400" />
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Complete a course to earn your first verified certificate!
                </p>
              </div>
            )}
          </PremiumCard>
        </div>
      </div>
    </div>
  );
}
