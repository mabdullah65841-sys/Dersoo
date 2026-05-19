'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Star, 
  Sparkles, 
  BookOpen, 
  PlayCircle, 
  Users, 
  Clock, 
  Award,
  ArrowRight,
  TrendingUp,
  Tag,
  SlidersHorizontal,
  ChevronRight,
  Cpu
} from 'lucide-react';
import { Logo } from '../../components/ui/Logo';
import { Footer } from '../../components/ui/Footer';

interface Course {
  id: string;
  title: string;
  tutor: string;
  avatar: string;
  category: 'Recorded' | 'Live Cohort' | 'Mentorship';
  rating: number;
  studentsCount: number;
  price: number;
  duration: string;
  lessons: number;
  skills: string[];
  thumbnail: string;
  badge?: string;
  aiRecommended?: boolean;
}

const INITIAL_COURSES: Course[] = [
  {
    id: 'course-1',
    title: 'Advanced Next.js 16 Enterprise Production Architectures',
    tutor: 'Alexandre Dubois',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80',
    category: 'Recorded',
    rating: 4.9,
    studentsCount: 3420,
    price: 129,
    duration: '24 hours',
    lessons: 48,
    skills: ['Next.js', 'React', 'Zustand', 'Turbopack', 'Security'],
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&h=400',
    badge: 'Bestseller',
    aiRecommended: true,
  },
  {
    id: 'course-2',
    title: 'Machine Learning Foundations & Neural Networks from Scratch',
    tutor: 'Dr. Sarah Jenkins',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80',
    category: 'Live Cohort',
    rating: 5.0,
    studentsCount: 850,
    price: 349,
    duration: '6 weeks (Live)',
    lessons: 18,
    skills: ['Python', 'PyTorch', 'Linear Algebra', 'Transformers'],
    thumbnail: 'https://images.unsplash.com/photo-1527474305487-b87b222841cc?auto=format&fit=crop&w=600&h=400',
    badge: 'Cohort Starting Soon',
    aiRecommended: true,
  },
  {
    id: 'course-3',
    title: 'UI Design Systems Masterclass: Linear, Stripe, Notion Styles',
    tutor: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=80&h=80',
    category: 'Recorded',
    rating: 4.8,
    studentsCount: 1980,
    price: 89,
    duration: '12 hours',
    lessons: 26,
    skills: ['Figma', 'Design Systems', 'Typography', 'Variables'],
    thumbnail: 'https://images.unsplash.com/photo-1581291518655-9523c932dedf?auto=format&fit=crop&w=600&h=400',
    badge: 'New Launch',
    aiRecommended: false,
  },
  {
    id: 'course-4',
    title: 'Quantitative Finance & Algorithmic Trading with Python',
    tutor: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&h=80',
    category: 'Mentorship',
    rating: 4.7,
    studentsCount: 310,
    price: 499,
    duration: '8 weeks (1-on-1)',
    lessons: 10,
    skills: ['Quantitative Finance', 'Python', 'Stochastic Calculus'],
    thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&h=400',
    badge: 'Limited Slots Left',
    aiRecommended: false,
  },
];

export default function ExploreCourses() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Recorded' | 'Live Cohort' | 'Mentorship'>('All');
  const [onlyAiRecommended, setOnlyAiRecommended] = useState(false);

  const filteredCourses = INITIAL_COURSES.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          course.tutor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          course.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = categoryFilter === 'All' || course.category === categoryFilter;
    const matchesAi = !onlyAiRecommended || course.aiRecommended;

    return matchesSearch && matchesCategory && matchesAi;
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 selection:bg-emerald-500/10 antialiased font-sans">
      
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 py-4 lg:px-12 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-8">
          <Link href="/">
            <Logo showText={true} />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-500 uppercase tracking-wider">
            <Link href="/find-tutors" className="hover:text-slate-900 transition-colors">
              Find Tutors
            </Link>
            <Link href="/explore-courses" className="text-slate-900 border-b-2 border-slate-900 pb-1 transition-colors">
              Explore Courses
            </Link>
            <Link href="/pricing" className="hover:text-slate-900 transition-colors">
              Pricing
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider">
          <Link
            href="/login"
            className="px-4.5 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-full transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-4.5 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-full transition-all shadow-sm"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Header */}
      <main className="flex-1 py-12 px-6 lg:px-12 max-w-7xl mx-auto w-full space-y-12">
        
        {/* Intro */}
        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-[10px] font-black text-secondary uppercase tracking-wider">
            <Cpu className="h-3.5 w-3.5 text-secondary animate-spin duration-3000" />
            AI-Engine Cognitive Recommendations Enabled
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-heading text-slate-900">
            Learn at the Speed of Industry. <br />
            Explore <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-slate-900">Enterprise Courses</span>
          </h1>
          <p className="text-sm text-slate-500 font-semibold leading-relaxed">
            High-fidelity Recorded modules, Live-interactive cohorts, and 1-on-1 Mentorship structures designed to level up your career with verifiable credentials.
          </p>
        </div>

        {/* Filters and Controls */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row items-center gap-4">
            
            {/* Search Input */}
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search course titles, instructors, or specific skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all placeholder:text-slate-400 text-slate-800"
              />
            </div>

            {/* AI Toggle Button */}
            <button
              onClick={() => setOnlyAiRecommended(!onlyAiRecommended)}
              className={`px-4.5 py-3 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                onlyAiRecommended 
                  ? 'bg-emerald-50 border-emerald-250 text-secondary shadow-2xs' 
                  : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
              }`}
            >
              <Sparkles className={`h-4 w-4 ${onlyAiRecommended ? 'text-secondary fill-emerald-50 animate-pulse' : 'text-slate-400'}`} />
              {onlyAiRecommended ? 'AI Core Matches Only' : 'AI Priority Matching'}
            </button>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            {(['All', 'Recorded', 'Live Cohort', 'Mentorship'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-650 hover:bg-slate-100'
                }`}
              >
                {cat === 'All' ? 'All Formats' : `${cat} Courses`}
              </button>
            ))}
          </div>
        </div>

        {/* Courses Listing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course) => (
              <div 
                key={course.id}
                className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col group"
              >
                
                {/* Course Thumbnail Image Frame */}
                <div className="relative h-48 w-full overflow-hidden bg-slate-100 shrink-0">
                  <img 
                    src={course.thumbnail} 
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500" 
                  />
                  
                  {/* Category Pill */}
                  <span className="absolute top-4 left-4 px-2.5 py-1 bg-slate-900/90 backdrop-blur-xs text-white text-[9px] font-black uppercase tracking-wider rounded-md border border-slate-700">
                    {course.category}
                  </span>

                  {/* Badge Label */}
                  {course.badge && (
                    <span className="absolute top-4 right-4 px-2.5 py-1 bg-secondary text-on-secondary text-[9px] font-black uppercase tracking-widest rounded-md shadow-xs">
                      {course.badge}
                    </span>
                  )}
                </div>

                {/* Course Info Body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    
                    {/* Instructor profile snippet */}
                    <div className="flex items-center gap-2">
                      <img 
                        src={course.avatar} 
                        alt={course.tutor} 
                        className="w-5.5 h-5.5 rounded-full object-cover border border-slate-200"
                      />
                      <span className="text-[10px] text-slate-450 font-black uppercase tracking-wider">
                        BY {course.tutor}
                      </span>
                      
                      {course.aiRecommended && (
                        <span className="ml-auto inline-flex items-center gap-1 text-[9px] font-black text-secondary bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          <Sparkles className="h-2.5 w-2.5" /> Core Match
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="font-heading font-black text-base text-slate-900 tracking-tight leading-tight group-hover:text-secondary transition-colors">
                      {course.title}
                    </h3>

                    {/* Stats & Meta info */}
                    <div className="flex items-center gap-4 text-[10px] font-bold text-slate-450 uppercase pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" /> {course.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-slate-400" /> {course.lessons} Lessons
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-slate-400" /> {course.studentsCount} Students
                      </span>
                    </div>
                  </div>

                  {/* Skills tags and price */}
                  <div className="border-t border-slate-100 pt-4 space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {course.skills.map((skill) => (
                        <span 
                          key={skill}
                          className="px-2 py-1 bg-slate-50 text-slate-650 text-[10px] font-bold rounded-md border border-slate-100"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                      <div>
                        <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">PRICE</span>
                        <span className="text-xl font-extrabold text-slate-900">${course.price}</span>
                      </div>

                      <Link
                        href={`/register`}
                        className="px-4.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-97"
                      >
                        Enroll Course <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>

                </div>

              </div>
            ))
          ) : (
            <div className="col-span-2 bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
              <p className="text-slate-450 font-semibold text-sm">No premium courses matched your filter selection.</p>
              <button 
                onClick={() => { setSearchTerm(''); setCategoryFilter('All'); setOnlyAiRecommended(false); }}
                className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-200 transition-all cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <Footer />

    </div>
  );
}
