'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/auth';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Globe, 
  Star, 
  Users, 
  Briefcase,
  Zap,
  BookOpen,
  ArrowUpRight,
  TrendingUp,
  Award,
  Brain,
  MessageSquare,
  Sparkle,
  Calendar,
  Lock,
  Play,
  ArrowRightLeft,
  CreditCard,
  LayoutDashboard
} from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { Footer } from '../components/ui/Footer';

// Typewriter component for the AI study assistant floating widget
function TypewriterInput() {
  const prompts = [
    "Explain neural networks simply...",
    "Design a custom roadmap for web3...",
    "Match me with a Python & AI mentor...",
    "Summarize this 2-hour lecture..."
  ];
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [text, setText] = useState('');

  useEffect(() => {
    if (subIndex === prompts[index].length + 1 && !isDeleting) {
      const timeout = setTimeout(() => setIsDeleting(true), 2500);
      return () => clearTimeout(timeout);
    }

    if (subIndex === 0 && isDeleting) {
      setIsDeleting(false);
      setIndex((prev) => (prev + 1) % prompts.length);
      return;
    }

    const timeout = setTimeout(() => {
      setText(prompts[index].substring(0, subIndex + (isDeleting ? -1 : 1)));
      setSubIndex((prev) => prev + (isDeleting ? -1 : 1));
    }, isDeleting ? 30 : 60);

    return () => clearTimeout(timeout);
  }, [subIndex, isDeleting, index]);

  return (
    <span className="text-slate-700 font-medium">
      {text}
      <span className="w-1.5 h-4 bg-indigo-650 inline-block animate-pulse ml-0.5" />
    </span>
  );
}

export default function Home() {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const { user, isAuthenticated } = useAuthStore();
  const [roleContext, setRoleContext] = useState<'STUDENT' | 'TUTOR' | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlRole = params.get('role')?.toUpperCase();
      if (urlRole === 'STUDENT' || urlRole === 'TUTOR') {
        setRoleContext(urlRole as 'STUDENT' | 'TUTOR');
      } else if (isAuthenticated && user?.role) {
        setRoleContext(user.role.toUpperCase() as 'STUDENT' | 'TUTOR');
      }
    }
  }, [isAuthenticated, user]);

  // Stagger variants for content columns
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring" as const, stiffness: 100, damping: 15 } 
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 selection:bg-indigo-500/10 antialiased font-sans overflow-x-hidden">
      
      {/* 1. Navbar Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-slate-200 px-6 py-4 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/">
            <Logo showText={true} />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
            <Link href="/find-tutors" className="hover:text-slate-950 transition-colors">
              Find Tutors
            </Link>
            <Link href="/explore-courses" className="hover:text-slate-950 transition-colors">
              Explore Courses
            </Link>
            <Link href="/pricing" className="hover:text-slate-950 transition-colors">
              Pricing
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4 text-sm font-semibold">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-4">
              <span className="hidden md:inline-block text-slate-700">
                Signed in as <strong className="text-slate-950 font-bold">{user.name}</strong>
              </span>
              <Link
                href={user.role === 'TUTOR' ? '/tutor' : '/student'}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-sm active:scale-[0.98]"
              >
                {user.role === 'TUTOR' ? 'Tutor Console' : 'Student Workspace'}
              </Link>
            </div>
          ) : (
            <>
              <Link
                href="/register?role=TUTOR"
                className="hidden sm:inline-block text-slate-700 hover:text-slate-950 transition-colors"
              >
                Join as Creator
              </Link>
              
              <Link
                href="/login"
                className="px-4 py-2.5 text-slate-700 hover:bg-slate-100 hover:text-slate-950 rounded-xl transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2.5 bg-slate-900 text-white hover:bg-slate-950 rounded-xl transition-colors shadow-sm active:scale-[0.98]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">
        
        {/* 2. Premium SaaS Hero Section */}
        <section className="relative px-6 py-20 lg:px-12 lg:py-32 max-w-7xl mx-auto overflow-visible">
          {/* Radial Grid & Mesh Backdrops */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35 -z-10" />
          
          <div className="absolute top-10 left-1/4 -translate-x-1/2 -z-20 w-[400px] h-[400px] bg-indigo-300/20 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute top-20 right-1/4 -z-20 w-[500px] h-[500px] bg-emerald-200/20 blur-[120px] rounded-full pointer-events-none animate-pulse" style={{ animationDuration: '8s' }} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            
            {/* Left Content Column */}
            <motion.div 
              className="lg:col-span-7 space-y-8 text-left"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {roleContext === 'STUDENT' ? (
                <>
                  {/* Premium Student Badge */}
                  <motion.div 
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-semibold text-indigo-700"
                    variants={itemVariants}
                  >
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>Welcome Back, {user?.name || 'Student'}</span>
                  </motion.div>

                  {/* Student Title Header */}
                  <motion.h1 
                    className="text-4xl sm:text-5xl font-black tracking-tight text-slate-955 leading-tight"
                    variants={itemVariants}
                  >
                    Accelerate Your <br />
                    Learning Path with{' '}
                    <span className="text-indigo-750 font-extrabold bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
                      AI Integration
                    </span>
                  </motion.h1>

                  {/* Student Supporting Description */}
                  <motion.p 
                    className="text-slate-700 text-lg font-medium leading-relaxed max-w-xl"
                    variants={itemVariants}
                  >
                    Your student session is active. Easily access your personalized study dashboard, connect in real-time with verified subject-matter experts, or explore our massive course catalog.
                  </motion.p>

                  {/* Student Action Buttons */}
                  <motion.div 
                    className="flex flex-wrap items-center gap-4"
                    variants={itemVariants}
                  >
                    <Link
                      href="/student"
                      className="px-6 py-3 bg-slate-950 hover:bg-slate-900 text-white text-sm font-semibold rounded-xl transition-all flex items-center gap-2 active:scale-[0.98] shadow-sm"
                    >
                      Back to Dashboard
                      <ArrowRight className="h-4.5 w-4.5" />
                    </Link>
                    
                    <Link
                      href="/student/courses"
                      className="px-6 py-3 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-sm font-semibold rounded-xl transition-all flex items-center gap-2 shadow-2xs"
                    >
                      Explore Courses Marketplace
                    </Link>
                  </motion.div>
                </>
              ) : roleContext === 'TUTOR' ? (
                <>
                  {/* Premium Tutor Badge */}
                  <motion.div 
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full text-xs font-bold text-emerald-800"
                    variants={itemVariants}
                  >
                    <Briefcase className="w-4 h-4 text-emerald-600" />
                    <span>Instructor Workspace Active</span>
                  </motion.div>

                  {/* Tutor Title Header */}
                  <motion.h1 
                    className="text-4xl sm:text-5xl font-black tracking-tight text-slate-955 leading-tight"
                    variants={itemVariants}
                  >
                    Empower Your <br />
                    Global Teaching{' '}
                    <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                      Brand & Courses
                    </span>
                  </motion.h1>

                  {/* Tutor Supporting Description */}
                  <motion.p 
                    className="text-slate-700 text-lg font-medium leading-relaxed max-w-xl"
                    variants={itemVariants}
                  >
                    Your instructor workspace is active. Manage your scheduled tutoring classrooms, review and grade assignments, update lesson curriculum, or analyze monthly revenue streams.
                  </motion.p>

                  {/* Tutor Action Buttons */}
                  <motion.div 
                    className="flex flex-wrap items-center gap-4"
                    variants={itemVariants}
                  >
                    <Link
                      href="/tutor"
                      className="px-6 py-3 bg-slate-955 hover:bg-slate-900 text-white text-sm font-semibold rounded-xl transition-all flex items-center gap-2 active:scale-[0.98] shadow-sm"
                    >
                      Go to Tutor Console
                      <ArrowRight className="h-4.5 w-4.5" />
                    </Link>
                    
                    <Link
                      href="/tutor/profile"
                      className="px-6 py-3 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-sm font-semibold rounded-xl transition-all flex items-center gap-2 shadow-2xs"
                    >
                      Update Profile Branding
                    </Link>
                  </motion.div>
                </>
              ) : (
                <>
                  {/* Premium Default Badge */}
                  <motion.div 
                    className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-indigo-50 border border-indigo-150 rounded-full text-xs font-bold text-indigo-850"
                    variants={itemVariants}
                  >
                    <Globe className="w-4 h-4 text-indigo-700" />
                    <span>Autonomous AI Study Partner & Marketplace</span>
                  </motion.div>

                  {/* Default Title Header */}
                  <motion.h1 
                    className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-955 leading-tight"
                    variants={itemVariants}
                  >
                    The Intelligent <br />
                    Ecosystem for{' '}
                    <span className="text-indigo-750 font-extrabold bg-indigo-50/80 px-2 py-0.5 rounded-2xl border border-indigo-100">
                      Global Learning
                    </span>
                  </motion.h1>

                  {/* Default Supporting Description */}
                  <motion.p 
                    className="text-slate-700 text-lg font-medium leading-relaxed max-w-xl"
                    variants={itemVariants}
                  >
                    Unifying the structured depth of an enterprise LMS, the calibration of live tutoring, and specialized creator tools into one premium digital campus.
                  </motion.p>

                  {/* Default Action Buttons */}
                  <motion.div 
                    className="flex flex-wrap items-center gap-4"
                    variants={itemVariants}
                  >
                    <Link
                      href="/register"
                      className="px-6 py-3 bg-indigo-650 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-all flex items-center gap-2 active:scale-[0.98] shadow-md shadow-indigo-500/10"
                    >
                      Start Learning Free 
                      <ArrowRight className="h-4.5 w-4.5" />
                    </Link>
                    
                    <button
                      onClick={() => setIsVideoModalOpen(true)}
                      className="px-6 py-3 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-sm font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
                    >
                      <Play className="h-4.5 w-4.5 text-slate-650 fill-slate-600" />
                      Watch Ecosystem Demo
                    </button>
                  </motion.div>
                </>
              )}

              {/* Trust Indicators */}
              <motion.div 
                className="flex flex-col sm:flex-row sm:items-center gap-5 pt-8 border-t border-slate-200"
                variants={itemVariants}
              >
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-3">
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-sm" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100" alt="Student avatar Sarah" />
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-sm" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100" alt="Tutor avatar Marcus" />
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-sm" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100" alt="Student avatar Elena" />
                  </div>
                  <div>
                    <div className="flex items-center text-amber-500 gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-xs text-slate-700 font-bold mt-0.5">Top Rated Mentors</p>
                  </div>
                </div>
                <div className="hidden sm:block h-10 w-px bg-slate-200" />
                <div>
                  <span className="text-sm text-slate-800 font-medium">
                    Trusted by <strong className="text-slate-950 font-extrabold">40,000+</strong> learners globally.
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Multi-Layer Visual Graphic Column */}
            <div className="lg:col-span-5 relative mt-12 lg:mt-0 select-none hidden lg:block">
              <div className="relative w-full aspect-square max-w-[480px] mx-auto flex items-center justify-center">
                
                {/* Visual Canvas */}
                <motion.div
                  className="relative w-[90%] h-[85%] bg-surface-container rounded-2xl border border-outline-variant/30 shadow-2xl overflow-hidden flex flex-col"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8 }}
                >
                  <img 
                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"
                    alt="Dersoo Learning Experience"
                    className="w-full h-full object-cover filter brightness-95 contrast-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-container via-transparent to-transparent opacity-60" />
                  
                  {/* Floating badge 1: Live Tutoring */}
                  <motion.div 
                    className="absolute top-8 left-6 bg-secondary-container text-on-secondary-container border border-outline-variant/20 px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-lg"
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                  >
                    <Calendar className="w-4 h-4 text-secondary" />
                    <span className="text-[11px] font-extrabold uppercase tracking-wide">Live Tutoring</span>
                  </motion.div>

                  {/* Floating badge 2: AI Career Path */}
                  <motion.div 
                    className="absolute bottom-8 right-6 bg-primary-container text-white border border-outline-variant/10 px-4 py-2.5 rounded-xl flex flex-col shadow-lg"
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.6 }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Brain className="w-4 h-4 text-secondary-fixed" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-350">AI Career Path</span>
                    </div>
                    <span className="text-[11px] font-bold text-white">Full Stack Web Dev Blueprint</span>
                  </motion.div>
                </motion.div>
              </div>
            </div>

          </div>
        </section>

        {/* Dynamic Ecosystem Video Modal Container */}
        <AnimatePresence>
          {isVideoModalOpen && (
            <motion.div 
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsVideoModalOpen(false)}
            >
              <motion.div 
                className="bg-white border border-slate-200/90 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl relative"
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4 text-indigo-650" />
                    <span className="text-xs font-black uppercase text-slate-800 tracking-wider">DERSOO AI Education Ecosystem Demo</span>
                  </div>
                  <button 
                    onClick={() => setIsVideoModalOpen(false)}
                    className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 bg-white hover:bg-slate-50 cursor-pointer text-xs font-extrabold"
                  >
                    ✕
                  </button>
                </div>
                <div className="aspect-video bg-slate-950 flex items-center justify-center p-8 text-center">
                  <div className="space-y-4">
                    <div className="w-14 h-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-white font-extrabold text-lg">Interactive Ecosystem Demonstration</h4>
                      <p className="text-slate-400 text-xs mt-1 max-w-md mx-auto">Learn how DERSOO optimizes student matchings, schedules live interactive calendar calls, and issues digital learning credentials.</p>
                    </div>
                    <button 
                      onClick={() => setIsVideoModalOpen(false)}
                      className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                    >
                      Get Started Now
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Logo Cloud & Validation */}
        <section className="py-12 border-b border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <p className="text-center text-xs font-bold text-slate-500 uppercase tracking-widest mb-8">
              Trusted by educators and learners from innovative organizations
            </p>
            <div className="flex flex-wrap justify-center items-center gap-10 md:gap-20 opacity-75 grayscale hover:grayscale-0 transition-all duration-300">
              <div className="flex items-center gap-2.5 text-slate-850 hover:text-indigo-650 transition-colors">
                <Globe className="w-5.5 h-5.5 text-indigo-600" />
                <span className="text-xl font-extrabold font-heading tracking-tight">GlobalTech</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-850 hover:text-indigo-650 transition-colors">
                <Briefcase className="w-5.5 h-5.5 text-indigo-600" />
                <span className="text-xl font-extrabold font-heading tracking-tight">EduCorp</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-850 hover:text-indigo-650 transition-colors">
                <Brain className="w-5.5 h-5.5 text-indigo-600" />
                <span className="text-xl font-extrabold font-heading tracking-tight">LearnAI</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-850 hover:text-indigo-650 transition-colors">
                <Users className="w-5.5 h-5.5 text-indigo-600" />
                <span className="text-xl font-extrabold font-heading tracking-tight">SkillNet</span>
              </div>
            </div>
          </div>
        </section>        {/* Core Architecture Features Spacing Grid (Bento Grid) */}
        <section className="py-24 bg-slate-50 border-t border-b border-slate-200/60">
          <div className="max-w-7xl mx-auto px-6">
            <span className="inline-block px-3.5 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs rounded-full uppercase tracking-wider mb-4">
              Ecosystem Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading text-slate-900 mb-4 tracking-tight">
              Education Reimagined for the 21st Century
            </h2>
            <p className="text-slate-700 text-lg max-w-2xl font-semibold mb-12">
              DERSOO unifies classroom management, live schedules, and content generation inside a modern, enterprise-ready digital platform.
            </p>
            
            <div className="grid grid-cols-12 gap-8">
              
              {/* Box 1 (Students) */}
              <div className="col-span-12 md:col-span-8 bg-white border border-slate-200 rounded-3xl p-8 md:p-10 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs rounded-full uppercase tracking-wider mb-5">
                    Learner Ecosystem
                  </span>
                  <h3 className="text-2xl font-extrabold font-heading text-slate-900 mb-4">
                    For Students & Professionals
                  </h3>
                  <p className="text-base text-slate-700 font-medium mb-8 leading-relaxed">
                    Accelerate your career with customized learning blueprints, live mentorship, and interactive classrooms designed to fit your schedule.
                  </p>
                  <ul className="space-y-4 mb-8">
                    <li className="flex items-center gap-3.5 text-sm font-semibold text-slate-800">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      Smart match algorithm for local & global tutors
                    </li>
                    <li className="flex items-center gap-3.5 text-sm font-semibold text-slate-805">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      Cohort-based live classes and offline course catalogs
                    </li>
                    <li className="flex items-center gap-3.5 text-sm font-semibold text-slate-805">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      AI-generated personalized practice quizzes
                    </li>
                  </ul>
                </div>
                <Link className="inline-flex items-center gap-2 text-sm font-bold text-indigo-650 hover:text-indigo-805 group w-fit" href="/explore-courses">
                  Explore student pathways
                  <ArrowRight className="w-4.5 h-4.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              {/* Box 2 (Global Stats) */}
              <div className="col-span-12 md:col-span-4 bg-slate-950 border border-slate-800 text-white rounded-3xl p-8 md:p-10 flex flex-col justify-between shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-transparent to-transparent opacity-50 pointer-events-none" />
                <div className="relative z-10">
                  <span className="inline-block px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full font-bold text-[10px] uppercase tracking-widest mb-6">
                    Global Reach
                  </span>
                  <h3 className="text-xl font-bold font-heading text-white mb-8 leading-snug">
                    Scale and speed without boundaries
                  </h3>
                </div>
                <div className="space-y-8 relative z-10">
                  <div>
                    <span className="block text-4xl sm:text-5xl font-black font-heading text-emerald-400 tracking-tight">250K+</span>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mt-2">Active course videos</span>
                  </div>
                  <div>
                    <span className="block text-4xl sm:text-5xl font-black font-heading text-indigo-400 tracking-tight">15M+</span>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mt-2">Student connections</span>
                  </div>
                </div>
              </div>

              {/* Box 3 (Creators) */}
              <div className="col-span-12 md:col-span-6 bg-white border border-slate-200 rounded-3xl p-8 md:p-10 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-xs rounded-full uppercase tracking-wider mb-5">
                    Creator Platform
                  </span>
                  <h3 className="text-2xl font-extrabold font-heading text-slate-900 mb-4">
                    For Educational Creators
                  </h3>
                  <p className="text-base text-slate-700 font-medium mb-8 leading-relaxed">
                    Monetize your expertise. Publish rich, interactive curricula, build sub-communities, and manage all your students inside our all-in-one CRM.
                  </p>
                </div>
                <div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6 shadow-2xs">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Est. Monthly Earnings</span>
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        +18.4%
                      </span>
                    </div>
                    <span className="text-3xl sm:text-4xl font-black font-heading text-slate-900">$12,450.00</span>
                  </div>
                  <Link className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-950 group w-fit" href="/register?role=TUTOR">
                    Join the creator economy
                    <ArrowRight className="w-4.5 h-4.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>

              {/* Box 4 (Institutions) */}
              <div className="col-span-12 md:col-span-6 bg-indigo-950 border border-indigo-900 text-white rounded-3xl p-8 md:p-10 flex flex-col justify-between shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/10 via-transparent to-transparent opacity-50 pointer-events-none" />
                <div className="relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-200 font-bold text-xs rounded-full uppercase tracking-wider mb-5">
                    Enterprise Tier
                  </span>
                  <h3 className="text-2xl font-extrabold font-heading text-white mb-4">
                    For Educational Institutions
                  </h3>
                  <p className="text-base text-slate-200 font-medium mb-8 leading-relaxed">
                    Deploy DERSOO across your school or enterprise. Standardized classrooms, role-based controls, compliance audit logs, and performance tracking at scale.
                  </p>
                </div>
                <Link className="inline-flex items-center gap-2 text-sm font-bold text-indigo-200 hover:text-white group w-fit relative z-10" href="/register?role=TUTOR">
                  Contact enterprise sales
                  <ArrowRight className="w-4.5 h-4.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-24 bg-slate-950 text-white relative overflow-hidden border-t border-slate-900">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.1),transparent_50%)]" />
          <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-6 font-heading leading-tight">
              Ready to Transform Your <br/> Educational Journey?
            </h2>
            <p className="text-base text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of learners and top-tier instructors on the most advanced unified platform for modern education.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register?role=STUDENT"
                className="w-full sm:w-auto px-8 py-3.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all active:scale-[0.98]"
              >
                Start Learning Now
              </Link>
              <Link
                href="/register?role=TUTOR"
                className="w-full sm:w-auto px-8 py-3.5 bg-slate-900 border border-slate-800 text-slate-100 hover:bg-slate-800 font-bold rounded-xl transition-all"
              >
                Become an Instructor
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* 6. Footer Section */}
      <Footer />

    </div>
  );
}
