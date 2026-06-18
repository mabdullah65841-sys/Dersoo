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
      <header className="sticky top-0 z-50 bg-white/75 backdrop-blur-md border-b border-slate-200/50 px-6 py-4 lg:px-8 flex items-center justify-between transition-all duration-300">
        <div className="flex items-center gap-8">
          <Link href="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-xl">
            <Logo showText={true} />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-650">
            <Link 
              href="/find-tutors" 
              className="hover:text-slate-950 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-lg px-2.5 py-1"
            >
              Find Tutors
            </Link>
            <Link 
              href="/explore-courses" 
              className="hover:text-slate-950 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-lg px-2.5 py-1"
            >
              Explore Courses
            </Link>
            <Link 
              href="/pricing" 
              className="hover:text-slate-950 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-lg px-2.5 py-1"
            >
              Pricing
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4 text-sm font-semibold">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-4">
              <span className="hidden md:inline-block text-slate-655 font-medium">
                Signed in as <strong className="text-slate-900 font-extrabold">{user.name}</strong>
              </span>
              <Link
                href={user.role === 'TUTOR' ? '/tutor' : '/student'}
                className="px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-indigo-500/10 active:translate-y-0 active:scale-[0.98] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                {user.role === 'TUTOR' ? 'Tutor Console' : 'Student Workspace'}
              </Link>
            </div>
          ) : (
            <>
              <Link
                href="/register?role=TUTOR"
                className="hidden sm:inline-block text-slate-650 hover:text-slate-950 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-lg px-2 py-1"
              >
                Join as Creator
              </Link>
              
              <Link
                href="/login"
                className="px-4 py-2.5 text-slate-650 hover:bg-slate-100 hover:text-slate-950 rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 rounded-lg"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4.5 py-2.5 bg-slate-900 text-white hover:bg-slate-950 hover:shadow-md hover:shadow-slate-950/10 rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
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
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 -z-10" />
          
          <div className="absolute top-10 left-1/4 -translate-x-1/2 -z-20 w-[400px] h-[400px] bg-indigo-300/15 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute top-20 right-1/4 -z-20 w-[500px] h-[500px] bg-emerald-200/15 blur-[120px] rounded-full pointer-events-none animate-pulse" style={{ animationDuration: '8s' }} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 items-center">
            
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
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-semibold text-indigo-700 hover:bg-indigo-100/50 hover:border-indigo-200 transition-all duration-300 shadow-2xs cursor-default"
                    variants={itemVariants}
                  >
                    <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                    <span>Welcome Back, {user?.name || 'Student'}</span>
                  </motion.div>

                  {/* Student Title Header */}
                  <motion.h1 
                    className="text-5xl sm:text-6xl font-black tracking-tight text-slate-900 leading-[1.08] text-balance"
                    variants={itemVariants}
                  >
                    Accelerate Your <br />
                    Learning Path with{' '}
                    <span className="text-indigo-600 font-extrabold bg-indigo-50/70 px-3 py-1 rounded-2xl border border-indigo-100/80 inline-block mt-2 sm:mt-0 shadow-3xs">
                      AI Integration
                    </span>
                  </motion.h1>

                  {/* Student Supporting Description */}
                  <motion.p 
                    className="text-slate-650 text-lg font-medium leading-relaxed max-w-xl text-balance"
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
                      className="px-7 py-3.5 bg-slate-900 hover:bg-slate-950 text-white text-sm font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                    >
                      Back to Dashboard
                      <ArrowRight className="h-4.5 w-4.5" />
                    </Link>
                    
                    <Link
                      href="/student/courses"
                      className="px-7 py-3.5 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-sm font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] shadow-2xs hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
                    >
                      Explore Courses Marketplace
                    </Link>
                  </motion.div>
                </>
              ) : roleContext === 'TUTOR' ? (
                <>
                  {/* Premium Tutor Badge */}
                  <motion.div 
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full text-xs font-bold text-emerald-800 hover:bg-emerald-100/50 hover:border-emerald-200 transition-all duration-300 shadow-2xs cursor-default"
                    variants={itemVariants}
                  >
                    <Briefcase className="w-4 h-4 text-emerald-600 animate-pulse" />
                    <span>Instructor Workspace Active</span>
                  </motion.div>

                  {/* Tutor Title Header */}
                  <motion.h1 
                    className="text-5xl sm:text-6xl font-black tracking-tight text-slate-900 leading-[1.08] text-balance"
                    variants={itemVariants}
                  >
                    Empower Your <br />
                    Global Teaching{' '}
                    <span className="text-emerald-700 font-extrabold bg-emerald-50/70 px-3 py-1 rounded-2xl border border-emerald-100/80 inline-block mt-2 sm:mt-0 shadow-3xs">
                      Brand & Courses
                    </span>
                  </motion.h1>

                  {/* Tutor Supporting Description */}
                  <motion.p 
                    className="text-slate-650 text-lg font-medium leading-relaxed max-w-xl text-balance"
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
                      className="px-7 py-3.5 bg-slate-900 hover:bg-slate-955 text-white text-sm font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                    >
                      Go to Tutor Console
                      <ArrowRight className="h-4.5 w-4.5" />
                    </Link>
                    
                    <Link
                      href="/tutor/profile"
                      className="px-7 py-3.5 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-sm font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] shadow-2xs hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
                    >
                      Update Profile Branding
                    </Link>
                  </motion.div>
                </>
              ) : (
                <>
                  {/* Premium Default Badge */}
                  <motion.div 
                    className="inline-flex items-center gap-2.5 px-4 py-2 bg-indigo-50 border border-indigo-150 rounded-full text-xs font-bold text-indigo-850 hover:bg-indigo-100/50 hover:border-indigo-200 transition-all duration-300 shadow-2xs cursor-default"
                    variants={itemVariants}
                  >
                    <Globe className="w-4 h-4 text-indigo-700 animate-spin-slow" />
                    <span>Autonomous AI Study Partner & Marketplace</span>
                  </motion.div>

                  {/* Default Title Header */}
                  <motion.h1 
                    className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 leading-[1.08] text-balance"
                    variants={itemVariants}
                  >
                    The Intelligent <br />
                    Ecosystem for{' '}
                    <span className="text-indigo-650 font-extrabold bg-indigo-50/70 px-3 py-1 rounded-2xl border border-indigo-100/80 inline-block mt-2 sm:mt-0 shadow-3xs">
                      Global Learning
                    </span>
                  </motion.h1>

                  {/* Default Supporting Description */}
                  <motion.p 
                    className="text-slate-650 text-lg sm:text-xl font-medium leading-relaxed max-w-xl text-balance"
                    variants={itemVariants}
                  >
                    Unifying the structured depth of an enterprise LMS, the calibration of live tutoring, and specialized creator tools into one premium digital campus.
                  </motion.p>

                  {/* Default Action Buttons */}
                  <motion.div 
                    className="flex flex-wrap items-center gap-4 pt-2"
                    variants={itemVariants}
                  >
                    <Link
                      href="/register"
                      className="px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] shadow-md shadow-indigo-500/10 hover:shadow-lg hover:shadow-indigo-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    >
                      Start Learning Free 
                      <ArrowRight className="h-4.5 w-4.5" />
                    </Link>
                    
                    <button
                      onClick={() => setIsVideoModalOpen(true)}
                      className="px-7 py-3.5 bg-white border border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-50 text-sm font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] shadow-2xs hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
                    >
                      <Play className="h-4 w-4 text-slate-600 fill-slate-600" />
                      Watch Ecosystem Demo
                    </button>
                  </motion.div>
                </>
              )}

              {/* Trust Indicators */}
              <motion.div 
                className="flex flex-col sm:flex-row sm:items-center gap-6 pt-10 border-t border-slate-200/80"
                variants={itemVariants}
              >
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-3.5">
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-md hover:scale-105 hover:z-10 transition-transform duration-200" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100" alt="Student avatar Sarah" />
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-md hover:scale-105 hover:z-10 transition-transform duration-200" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100" alt="Tutor avatar Marcus" />
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-md hover:scale-105 hover:z-10 transition-transform duration-200" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100" alt="Student avatar Elena" />
                  </div>
                  <div>
                    <div className="flex items-center text-amber-500 gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500 font-extrabold uppercase tracking-wider mt-0.5">Top Rated Mentors</p>
                  </div>
                </div>
                <div className="hidden sm:block h-8 w-px bg-slate-200" />
                <div>
                  <span className="text-sm text-slate-600 font-medium">
                    Trusted by <strong className="text-slate-900 font-black">40,000+</strong> learners globally.
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Multi-Layer Visual Graphic Column (Polished Mockup UI) */}
            <div className="lg:col-span-5 relative mt-12 lg:mt-0 select-none hidden lg:block">
              <div className="relative w-full aspect-[4/3] max-w-[500px] mx-auto flex items-center justify-center">
                
                {/* Browser Frame Wrapper */}
                <motion.div
                  className="relative w-full h-full bg-white border border-slate-200/80 shadow-[0_20px_50px_rgba(0,0,0,0.06),_0_1px_2px_rgba(0,0,0,0.02)] rounded-2xl overflow-hidden flex flex-col p-3.5"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8 }}
                >
                  {/* Browser Bar header */}
                  <div className="flex items-center gap-1.5 pb-2.5 border-b border-slate-100 mb-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                    <div className="h-4 w-44 bg-slate-50 border border-slate-100 rounded-md ml-3 flex items-center px-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1.5" />
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">classroom.dersoo.edu</span>
                    </div>
                  </div>

                  {/* Main Classroom Interface */}
                  <div className="flex-1 bg-slate-950 rounded-xl overflow-hidden relative group">
                    <img 
                      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"
                      alt="Dersoo Learning Experience"
                      className="w-full h-full object-cover filter brightness-95 opacity-80 transition-transform duration-700 group-hover:scale-[1.03]"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    
                    {/* Live overlay status */}
                    <div className="absolute top-3 right-3 bg-red-500/10 border border-red-500/20 text-red-500 px-2 py-0.5 rounded-md flex items-center gap-1 text-[9px] font-black uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      Live
                    </div>

                    <div className="absolute bottom-3.5 left-3.5 flex items-center gap-2 text-white">
                      <div className="w-6 h-6 rounded-full overflow-hidden border border-white/20">
                        <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=60&h=60" className="object-cover w-full h-full" alt="Tutor Sarah" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-white tracking-wide block">Dr. Sarah Marcus</span>
                        <span className="text-[8px] text-slate-300 font-medium block">Distributed Systems Class</span>
                      </div>
                    </div>
                  </div>

                  {/* Floating Card 1: AI Match Tracker (Framer Motion Animated) */}
                  <motion.div 
                    className="absolute -top-7 -left-7 bg-white border border-slate-200/70 p-4 rounded-xl flex items-center gap-3.5 shadow-[0_12px_30px_rgba(99,102,241,0.08),_0_2px_4px_rgba(0,0,0,0.02)] max-w-[250px] z-20"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
                  >
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                      <Brain className="w-5 h-5 text-indigo-650 animate-pulse" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] font-black uppercase text-indigo-600 tracking-wider block">AI Match Expert</span>
                      <span className="text-[11px] font-black text-slate-900 block truncate mt-0.5">Matching PyTorch Mentor</span>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full w-[94%] bg-indigo-600 rounded-full" />
                        </div>
                        <span className="text-[9px] font-bold text-slate-650">94%</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Floating Card 2: Scheduler success (Framer Motion Animated) */}
                  <motion.div 
                    className="absolute -bottom-6 -right-7 bg-white border border-slate-200/70 p-4 rounded-xl flex flex-col shadow-[0_15px_35px_rgba(16,185,129,0.08),_0_2px_4px_rgba(0,0,0,0.02)] max-w-[210px] z-20"
                    animate={{ y: [0, 8, 0] }}
                    transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut", delay: 0.5 }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-4.5 h-4.5 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                      </div>
                      <span className="text-[9px] font-black uppercase text-emerald-750 tracking-wider block">Confirmed</span>
                    </div>
                    <span className="text-[11px] font-black text-slate-900 block leading-tight">Advanced System Design</span>
                    <div className="flex items-center gap-1.5 mt-2 text-[9px] text-slate-500 font-semibold">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Today at 4:00 PM</span>
                    </div>
                  </motion.div>

                  {/* Floating Badge 3: Smart Verified Badge */}
                  <motion.div 
                    className="absolute -bottom-8 left-6 bg-slate-950 border border-slate-850 py-2.5 px-3.5 rounded-xl flex items-center gap-2 shadow-[0_15px_30px_rgba(0,0,0,0.25)] z-20"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 0.25 }}
                  >
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-450 shrink-0">
                      <Award className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block leading-none">Smart Verified</span>
                      <span className="text-[10px] font-black text-white block mt-0.5">Global Credentials</span>
                    </div>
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsVideoModalOpen(false)}
            >
              <motion.div 
                className="bg-white border border-slate-200/80 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl relative"
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Ecosystem Demo Video"
              >
                <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4.5 h-4.5 text-indigo-600" />
                    <span className="text-xs font-black uppercase text-slate-800 tracking-wider">DERSOO AI Education Ecosystem Demo</span>
                  </div>
                  <button 
                    onClick={() => setIsVideoModalOpen(false)}
                    className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 bg-white hover:bg-slate-55 cursor-pointer text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>
                <div className="aspect-video bg-slate-950 flex items-center justify-center p-8 text-center relative">
                  <div className="space-y-5">
                    <div className="w-14 h-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-white font-extrabold text-lg">Interactive Ecosystem Demonstration</h4>
                      <p className="text-slate-400 text-xs mt-1.5 max-w-md mx-auto leading-relaxed">Learn how DERSOO optimizes student matchings, schedules live interactive calendar calls, and issues digital learning credentials.</p>
                    </div>
                    <button 
                      onClick={() => setIsVideoModalOpen(false)}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:scale-95"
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
        <section className="py-16 border-b border-slate-200/60 bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10">
              TRUSTED BY EDUCATORS AND LEARNERS FROM INNOVATIVE ORGANIZATIONS
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 items-center max-w-4xl mx-auto">
              {[
                { name: "GlobalTech", icon: Globe, color: "text-indigo-600 bg-indigo-50/50" },
                { name: "EduCorp", icon: Briefcase, color: "text-emerald-600 bg-emerald-50/50" },
                { name: "LearnAI", icon: Brain, color: "text-purple-600 bg-purple-50/50" },
                { name: "SkillNet", icon: Users, color: "text-amber-600 bg-amber-50/50" }
              ].map((logo) => (
                <div 
                  key={logo.name}
                  className="group flex items-center justify-center gap-3 px-6 py-4.5 bg-slate-50/50 hover:bg-white border border-slate-100 hover:border-slate-250 rounded-2xl transition-all duration-300 hover:shadow-sm hover:shadow-slate-100/50 hover:-translate-y-0.5"
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${logo.color}`}>
                    <logo.icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-black font-heading tracking-wider uppercase text-slate-600 group-hover:text-slate-900 transition-colors">
                    {logo.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Core Architecture Features Spacing Grid (Bento Grid) */}
        <section className="py-28 bg-slate-50 border-t border-b border-slate-200/60">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-left max-w-3xl mb-16 space-y-4">
              <span className="inline-block px-3.5 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-750 font-bold text-[10px] uppercase tracking-wider rounded-full shadow-3xs">
                Ecosystem Architecture
              </span>
              <h2 className="text-4xl sm:text-5xl font-black font-heading text-slate-900 tracking-tight leading-[1.1]">
                Education Reimagined for the 21st Century
              </h2>
              <p className="text-slate-600 text-lg sm:text-xl font-medium leading-relaxed max-w-2xl text-balance">
                DERSOO unifies classroom management, live schedules, and content generation inside a modern, enterprise-ready digital platform.
              </p>
            </div>
            
            <div className="grid grid-cols-12 gap-8">
              
              {/* Box 1 (Students) */}
              <div className="col-span-12 md:col-span-8 bg-white border border-slate-200/70 rounded-3xl p-8 md:p-10 flex flex-col justify-between shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_16px_40px_rgba(99,102,241,0.05)] hover:border-indigo-500/10 hover:-translate-y-1 transition-all duration-300 ease-out group">
                <div className="space-y-6">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-150 text-indigo-700 font-bold text-[10px] rounded-full uppercase tracking-wider shadow-3xs">
                    Learner Ecosystem
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
                    For Students & Professionals
                  </h3>
                  <p className="text-base text-slate-600 font-medium leading-relaxed pr-4 max-w-2xl">
                    Accelerate your career with customized learning blueprints, live mentorship, and interactive classrooms designed to fit your schedule.
                  </p>
                  <ul className="space-y-4 pt-2 mb-8">
                    {[
                      "Smart match algorithm for local & global tutors",
                      "Cohort-based live classes and offline course catalogs",
                      "AI-generated personalized practice quizzes"
                    ].map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3.5 text-sm font-semibold text-slate-700 group/item">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 group-hover:scale-110 transition-transform duration-200" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link className="inline-flex items-center gap-2 text-sm font-bold text-indigo-650 hover:text-indigo-800 transition-colors group/link w-fit" href="/explore-courses">
                  <span>Explore student pathways</span>
                  <ArrowRight className="w-4.5 h-4.5 transition-transform group-hover/link:translate-x-1" />
                </Link>
              </div>

              {/* Box 2 (Global Stats) */}
              <div className="col-span-12 md:col-span-4 bg-slate-950 border border-slate-850 text-white rounded-3xl p-8 md:p-10 flex flex-col justify-between shadow-xl hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:border-indigo-500/20 transition-all duration-300 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/25 via-transparent to-transparent opacity-60 pointer-events-none" />
                <div className="relative z-10 space-y-4">
                  <span className="inline-block px-3 py-1 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-full font-bold text-[9px] uppercase tracking-widest shadow-3xs">
                    Global Reach
                  </span>
                  <h3 className="text-xl font-bold font-heading text-white tracking-tight leading-snug">
                    Scale and speed without boundaries
                  </h3>
                </div>
                <div className="space-y-8 relative z-10 pt-10">
                  <div className="group/stat">
                    <span className="block text-4xl sm:text-5xl font-black font-heading text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 tracking-tight group-hover:scale-102 transition-transform duration-300">250K+</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mt-2">Active course videos</span>
                  </div>
                  <div className="group/stat">
                    <span className="block text-4xl sm:text-5xl font-black font-heading text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 tracking-tight group-hover:scale-102 transition-transform duration-300">15M+</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mt-2">Student connections</span>
                  </div>
                </div>
              </div>

              {/* Box 3 (Creators) */}
              <div className="col-span-12 md:col-span-6 bg-white border border-slate-200/70 rounded-3xl p-8 md:p-10 flex flex-col justify-between shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_16px_40px_rgba(16,185,129,0.05)] hover:border-emerald-500/10 hover:-translate-y-1 transition-all duration-300 ease-out group">
                <div className="space-y-6">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-150 text-emerald-700 font-bold text-[10px] rounded-full uppercase tracking-wider shadow-3xs">
                    Creator Platform
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
                    For Educational Creators
                  </h3>
                  <p className="text-base text-slate-600 font-medium leading-relaxed max-w-xl">
                    Monetize your expertise. Publish rich, interactive curricula, build sub-communities, and manage all your students inside our all-in-one CRM.
                  </p>
                </div>
                <div className="pt-8">
                  {/* Premium mock-widget inside bento */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 mb-6 shadow-2xs hover:border-emerald-500/10 transition-all duration-300 relative overflow-hidden group/chart">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold text-slate-550 uppercase tracking-wider">Est. Monthly Earnings</span>
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        +18.4%
                      </span>
                    </div>
                    <span className="text-3xl sm:text-4xl font-black font-heading text-slate-900 tracking-tight">$12,450.00</span>
                    {/* Small visual earnings graph */}
                    <div className="mt-4 h-12 w-full flex items-end gap-1">
                      {[40, 50, 45, 60, 55, 70, 65, 80, 75, 95].map((height, i) => (
                        <div 
                          key={i} 
                          style={{ height: `${height}%`, transitionDelay: `${i * 30}ms` }}
                          className="flex-1 bg-emerald-500/15 group-hover/chart:bg-emerald-500/25 rounded-t transition-all duration-500"
                        />
                      ))}
                    </div>
                  </div>
                  <Link className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-950 transition-colors group/link w-fit" href="/register?role=TUTOR">
                    <span>Join the creator economy</span>
                    <ArrowRight className="w-4.5 h-4.5 transition-transform group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </div>

              {/* Box 4 (Institutions) */}
              <div className="col-span-12 md:col-span-6 bg-indigo-950 border border-indigo-900 text-white rounded-3xl p-8 md:p-10 flex flex-col justify-between shadow-lg hover:shadow-[0_20px_50px_rgba(99,102,241,0.15)] hover:border-indigo-500/20 transition-all duration-300 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/15 via-transparent to-transparent opacity-50 pointer-events-none" />
                <div className="relative z-10 space-y-6">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-200 font-bold text-[10px] rounded-full uppercase tracking-wider shadow-3xs">
                    Enterprise Tier
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold font-heading text-white tracking-tight">
                    For Educational Institutions
                  </h3>
                  <p className="text-base text-slate-200 font-medium leading-relaxed max-w-xl">
                    Deploy DERSOO across your school or enterprise. Standardized classrooms, role-based controls, compliance audit logs, and performance tracking at scale.
                  </p>
                </div>
                <div className="pt-10">
                  <Link className="inline-flex items-center gap-2 text-sm font-bold text-indigo-200 hover:text-white transition-colors group/link w-fit relative z-10" href="/register?role=TUTOR">
                    <span>Contact enterprise sales</span>
                    <ArrowRight className="w-4.5 h-4.5 transition-transform group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-28 bg-slate-950 text-white relative overflow-hidden border-t border-slate-900">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15),transparent_70%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:3rem_3rem] -z-10" />
          
          <div className="max-w-4xl mx-auto px-6 relative z-10 text-center space-y-8">
            <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-[1.1] font-heading">
              Ready to Transform Your <br/> Educational Journey?
            </h2>
            <p className="text-slate-300 text-lg max-w-xl mx-auto leading-relaxed text-balance">
              Join thousands of learners and top-tier instructors on the most advanced unified platform for modern education.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/register?role=STUDENT"
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                Start Learning Now
              </Link>
              <Link
                href="/register?role=TUTOR"
                className="w-full sm:w-auto px-8 py-4 bg-slate-900 border border-slate-800 text-slate-100 hover:bg-slate-805 hover:text-white font-bold rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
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

