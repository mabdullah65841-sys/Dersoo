'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Star, 
  SlidersHorizontal, 
  Calendar, 
  Clock, 
  Check, 
  ShieldCheck, 
  ChevronRight, 
  BookOpen,
  ArrowRight,
  Sparkles,
  MapPin,
  X,
  CheckCircle2,
  Lock,
  MessageSquare,
  Zap,
  Globe
} from 'lucide-react';
import { Logo } from '../../components/ui/Logo';
import { Footer } from '../../components/ui/Footer';

interface Tutor {
  id: string;
  name: string;
  avatar: string;
  headline: string;
  rating: number;
  reviewsCount: number;
  hourlyRate: number;
  skills: string[];
  languages: string[];
  location: string;
  bio: string;
  availability: string[];
  featured?: boolean;
}

const INITIAL_TUTORS: Tutor[] = [
  {
    id: 'tutor-1',
    name: 'Dr. Sarah Jenkins',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150',
    headline: 'Senior AI Research Scientist & Ex-Stanford Instructor',
    rating: 4.9,
    reviewsCount: 142,
    hourlyRate: 85,
    skills: ['Machine Learning', 'Python', 'Neural Networks', 'Academic Research'],
    languages: ['English', 'German'],
    location: 'San Francisco, CA (PST)',
    bio: 'Helping students bridge the gap between academic theory and real-world AI applications. I specialize in deep learning architecture and Python mentoring.',
    availability: ['Mon 9am - 12pm', 'Wed 2pm - 5pm', 'Thu 10am - 1pm'],
    featured: true,
  },
  {
    id: 'tutor-2',
    name: 'Alexandre Dubois',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150',
    headline: 'Full-Stack Developer & Technical Lead at Stripe',
    rating: 4.8,
    reviewsCount: 98,
    hourlyRate: 70,
    skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'System Architecture'],
    languages: ['English', 'French'],
    location: 'Paris, France (CET)',
    bio: '10+ years of professional engineering experience. Learn clean code, modern web patterns, and how to pass high-bar frontend technical interviews.',
    availability: ['Tue 6pm - 9pm', 'Sat 10am - 4pm'],
    featured: true,
  },
  {
    id: 'tutor-3',
    name: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150',
    headline: 'UX/UI Design Director & Creative Mentor',
    rating: 5.0,
    reviewsCount: 84,
    hourlyRate: 65,
    skills: ['Figma', 'Product Strategy', 'Visual Design', 'Design Systems'],
    languages: ['English', 'Russian', 'Spanish'],
    location: 'Austin, TX (CST)',
    bio: 'Passionate about building intuitive, gorgeous digital products. I mentor aspiring UI designers on portfolio design, typography, and UX flow.',
    availability: ['Wed 9am - 1pm', 'Fri 1pm - 5pm'],
    featured: false,
  },
  {
    id: 'tutor-4',
    name: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150',
    headline: 'Quantitative Analyst & Financial Math Specialist',
    rating: 4.7,
    reviewsCount: 63,
    hourlyRate: 75,
    skills: ['Advanced Calculus', 'Quantitative Finance', 'Python', 'Stochastic Calculus'],
    languages: ['English'],
    location: 'New York, NY (EST)',
    bio: 'Struggling with stochastic integration or black-scholes derivation? Let me break down mathematical finance into simple, easy-to-understand concepts.',
    availability: ['Mon 4pm - 8pm', 'Thu 4pm - 8pm'],
    featured: false,
  },
  {
    id: 'tutor-5',
    name: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150',
    headline: 'Cloud Solutions Architect @ AWS',
    rating: 4.9,
    reviewsCount: 112,
    hourlyRate: 90,
    skills: ['AWS', 'DevOps', 'Docker', 'Kubernetes', 'Serverless'],
    languages: ['English', 'Hindi'],
    location: 'Seattle, WA (PST)',
    bio: 'Helping engineers transition to cloud-native architectures. Learn how to design scalable, secure, and cost-effective cloud infrastructure.',
    availability: ['Sat 9am - 2pm', 'Sun 10am - 3pm'],
    featured: false,
  }
];

const CATEGORIES = [
  'All Fields',
  'Software Development',
  'Data Science & AI',
  'UX/UI Design',
  'Mathematics & Science',
  'Languages & Business'
];

export default function FindTutors() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Fields');
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');

  // Filtering Logic
  const filteredTutors = INITIAL_TUTORS.filter((tutor) => {
    const matchesSearch = tutor.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          tutor.headline.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tutor.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (selectedCategory === 'All Fields') return matchesSearch;
    if (selectedCategory === 'Software Development') {
      return matchesSearch && tutor.skills.some(s => ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'AWS', 'DevOps'].includes(s));
    }
    if (selectedCategory === 'Data Science & AI') {
      return matchesSearch && tutor.skills.some(s => ['Machine Learning', 'Neural Networks', 'Python'].includes(s));
    }
    if (selectedCategory === 'UX/UI Design') {
      return matchesSearch && tutor.skills.some(s => ['Figma', 'Product Strategy', 'Visual Design'].includes(s));
    }
    if (selectedCategory === 'Mathematics & Science') {
      return matchesSearch && tutor.skills.some(s => ['Advanced Calculus', 'Financial Math', 'Stochastic Calculus'].includes(s));
    }
    return matchesSearch;
  });

  const featuredTutors = filteredTutors.filter(t => t.featured);
  const regularTutors = filteredTutors.filter(t => !t.featured);

  const handleBookSession = (tutor: Tutor) => {
    setSelectedTutor(tutor);
    setSelectedTimeSlot(tutor.availability[0] || '');
    setBookingSuccess(false);
  };

  const confirmBooking = () => {
    setBookingSuccess(true);
    setTimeout(() => {
      setSelectedTutor(null);
      setBookingSuccess(false);
    }, 2500);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 selection:bg-emerald-500/20 antialiased font-sans">
      
      {/* Premium Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/60 px-6 py-4 lg:px-12 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-10">
          <Link href="/">
            <Logo showText={true} />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-slate-500 uppercase tracking-widest">
            <Link href="/find-tutors" className="text-indigo-600 flex flex-col items-center group relative">
              <span>Find Tutors</span>
              <div className="absolute -bottom-[22px] w-full h-[3px] bg-indigo-600 rounded-t-full shadow-[0_0_8px_rgba(79,70,229,0.5)]" />
            </Link>
            <Link href="/explore-courses" className="hover:text-slate-900 transition-colors">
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
            className="px-5 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-full transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 bg-slate-900 text-white hover:bg-slate-800 rounded-full transition-all shadow-md shadow-slate-900/10 flex items-center gap-2 group"
          >
            Get Started
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full space-y-12 pb-24">
        
        {/* Premium Hero Section */}
        <section className="relative w-full bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 px-6 py-20 lg:py-28 overflow-hidden flex flex-col items-center justify-center text-center">
          {/* Ambient light effects */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[150px] pointer-events-none" />

          <div className="relative z-10 space-y-6 max-w-3xl mx-auto flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-black text-emerald-300 uppercase tracking-widest backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-emerald-400" />
              Verified High-Tier Educational Mentoring
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-heading text-white leading-[1.1]">
              Book 1-on-1 Sessions with <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-300">World-Class Tutors</span>
            </h1>
            
            <p className="text-sm md:text-base text-slate-300 font-medium leading-relaxed max-w-2xl text-center">
              Discover verified industry technical leads, research scholars, and executive design mentors tailored exactly to your learning pace and career trajectory.
            </p>

            {/* Trust Stats Row */}
            <div className="flex flex-wrap justify-center gap-6 md:gap-12 pt-6">
              <div className="flex flex-col items-center gap-1">
                <span className="text-2xl font-black text-white">1,000+</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Verified Mentors</span>
              </div>
              <div className="w-px h-10 bg-white/10 hidden md:block" />
              <div className="flex flex-col items-center gap-1">
                <span className="text-2xl font-black text-white flex items-center gap-1.5">
                  4.8 <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Average Rating</span>
              </div>
              <div className="w-px h-10 bg-white/10 hidden md:block" />
              <div className="flex flex-col items-center gap-1">
                <span className="text-2xl font-black text-white flex items-center gap-1.5">
                  <Globe className="w-5 h-5 text-indigo-400" /> 50+
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Countries</span>
              </div>
            </div>

            {/* Glassmorphism Search Bar */}
            <div className="w-full max-w-2xl mt-10 relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-indigo-500 rounded-full blur opacity-25 group-hover:opacity-40 transition duration-500" />
              <div className="relative bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center p-2 pl-6 shadow-2xl transition-all">
                <Search className="h-5 w-5 text-slate-300 shrink-0" />
                <input
                  type="text"
                  placeholder="Search by name, skills (e.g. Next.js, Python), or topics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent border-none px-4 py-2.5 text-sm font-medium text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button className="bg-white text-slate-900 px-6 py-2.5 rounded-full text-xs font-bold shrink-0 hover:bg-slate-100 transition-colors shadow-sm">
                  Search
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Content Container */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-12">
          
          {/* Category Filter Pills */}
          <div className="flex flex-col space-y-4">
            <div className="flex items-center gap-2 shrink-0 border-b border-slate-200/60 pb-3">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest">Filter by Category</span>
            </div>
            
            <div className="flex flex-wrap items-center gap-2.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4.5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                    selectedCategory === cat
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white border-transparent shadow-md shadow-indigo-600/20'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-200 hover:text-indigo-700 hover:bg-indigo-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Featured Tutors (If any) */}
          {featuredTutors.length > 0 && selectedCategory === 'All Fields' && !searchTerm && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-emerald-600" />
                </div>
                <h2 className="text-xl font-heading font-extrabold text-slate-900">Featured Industry Mentors</h2>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {featuredTutors.map((tutor) => (
                  <div key={tutor.id} className="group relative bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col md:flex-row gap-6 overflow-hidden">
                    {/* Gradient accent bar top */}
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
                    
                    <div className="shrink-0 relative">
                      <img src={tutor.avatar} alt={tutor.name} className="w-24 h-24 rounded-2xl object-cover border border-slate-100 shadow-sm" />
                      <div className="absolute -bottom-2 -right-2 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                        <ShieldCheck className="w-3 h-3" /> Featured
                      </div>
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <h3 className="font-heading font-extrabold text-lg text-slate-900 group-hover:text-emerald-700 transition-colors">{tutor.name}</h3>
                            <p className="text-xs font-semibold text-slate-500 mt-0.5">{tutor.headline}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-xl font-extrabold text-slate-900 block">${tutor.hourlyRate}</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Per Hour</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 mt-3 text-xs font-semibold text-slate-500">
                          <span className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            <span className="text-slate-700 font-bold">{tutor.rating.toFixed(1)}</span>
                            <span>({tutor.reviewsCount})</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> {tutor.location}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
                        <div className="flex flex-wrap gap-1.5">
                          {tutor.skills.slice(0, 3).map((skill) => (
                            <span key={skill} className="px-2 py-1 bg-slate-50 text-slate-600 border border-slate-200 text-[10px] font-bold rounded-lg">{skill}</span>
                          ))}
                        </div>
                        <button
                          onClick={() => handleBookSession(tutor)}
                          className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                        >
                          Book <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main Tutors Grid */}
          <div className="space-y-6">
            <h2 className="text-xl font-heading font-extrabold text-slate-900">
              {searchTerm || selectedCategory !== 'All Fields' ? 'Search Results' : 'All Mentors'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTutors.length > 0 ? (
                filteredTutors.map((tutor) => (
                  <div 
                    key={tutor.id}
                    className="group relative bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-[420px] overflow-hidden"
                  >
                    {/* Dynamic top gradient bar based on index or skill to give varied premium feel */}
                    <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${
                      tutor.id === 'tutor-3' ? 'from-rose-400 to-orange-400' :
                      tutor.id === 'tutor-4' ? 'from-blue-400 to-indigo-500' :
                      'from-indigo-500 to-purple-600'
                    }`} />
                    
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div className="relative">
                          <img 
                            src={tutor.avatar} 
                            alt={tutor.name}
                            className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0" 
                          />
                          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" title="Online now" />
                        </div>
                        
                        <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-100">
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          <span className="text-xs font-extrabold text-amber-900">{tutor.rating.toFixed(1)}</span>
                          <span className="text-[10px] font-bold text-amber-700/60">({tutor.reviewsCount})</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-heading font-bold text-lg text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors flex items-center gap-2">
                          {tutor.name}
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        </h3>
                        <h4 className="text-xs font-bold text-slate-500 tracking-tight leading-snug line-clamp-2">
                          {tutor.headline}
                        </h4>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed line-clamp-3 mt-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                          {tutor.bio}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col justify-end space-y-4">
                      {/* Skills tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {tutor.skills.slice(0, 4).map((skill) => (
                          <span 
                            key={skill}
                            className="px-2.5 py-1 bg-white border border-slate-200 text-slate-600 text-[10px] font-bold rounded-lg"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <div>
                          <span className="text-slate-400 text-[9px] font-black uppercase tracking-widest block mb-0.5">HOURLY RATE</span>
                          <span className="text-xl font-extrabold text-slate-900">${tutor.hourlyRate} <span className="text-[10px] text-slate-400 font-semibold lowercase">/hr</span></span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            className="w-10 h-10 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center transition-colors shadow-sm"
                            title="View Profile"
                          >
                            <BookOpen className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleBookSession(tutor)}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                          >
                            Book <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-16 text-center space-y-5 flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-200">
                    <Search className="w-8 h-8 text-slate-400" />
                  </div>
                  <div>
                    <h3 className="text-slate-900 font-bold text-lg">No tutors found</h3>
                    <p className="text-slate-500 font-medium text-sm mt-1">We couldn't find any premium tutors matching your filter settings.</p>
                  </div>
                  <button 
                    onClick={() => { setSearchTerm(''); setSelectedCategory('All Fields'); }}
                    className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 shadow-sm transition-all cursor-pointer"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modern Booking Dialog Modal */}
      {selectedTutor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-7 w-full max-w-md shadow-2xl relative animate-scale-in">
            
            <button 
              onClick={() => setSelectedTutor(null)}
              className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {bookingSuccess ? (
              <div className="py-10 text-center space-y-5">
                <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner relative">
                  <div className="absolute inset-0 border border-emerald-400 rounded-full animate-ping opacity-20" />
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-xl text-slate-900">Session Confirmed!</h3>
                  <p className="text-sm text-slate-500 font-medium px-4 mt-2 leading-relaxed">
                    Your mentorship request with <strong className="text-slate-800">{selectedTutor.name}</strong> is booked. Check your inbox for the Google Meet link and calendar invitation.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex gap-4 items-center">
                  <img 
                    src={selectedTutor.avatar} 
                    alt={selectedTutor.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0" 
                  />
                  <div>
                    <h3 className="font-heading font-extrabold text-lg text-slate-900">{selectedTutor.name}</h3>
                    <p className="text-xs text-slate-500 font-bold">{selectedTutor.headline}</p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5 space-y-5">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-2">
                      Available Time Slots
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {selectedTutor.availability.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => setSelectedTimeSlot(slot)}
                          className={`w-full py-3 px-4 rounded-xl text-xs font-bold border transition-all text-left flex items-center justify-between cursor-pointer ${
                            selectedTimeSlot === slot
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-500/20'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/30'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Calendar className="h-4 w-4 opacity-70" /> {slot}
                          </span>
                          {selectedTimeSlot === slot && <CheckCircle2 className="h-4 w-4 text-indigo-600" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">
                      Pricing Summary
                    </span>
                    <div className="flex justify-between items-center text-sm font-semibold text-slate-700 border-b border-slate-200/60 pb-3">
                      <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-slate-400" /> 1 Hour Mentoring</span>
                      <span className="text-slate-900">${selectedTutor.hourlyRate}.00</span>
                    </div>
                    <div className="flex justify-between items-center text-sm font-semibold text-slate-700 border-b border-slate-200/60 pb-3">
                      <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-slate-400" /> Platform Fee</span>
                      <span className="text-slate-900">$0.00</span>
                    </div>
                    <div className="flex justify-between items-center text-base pt-1">
                      <span className="font-bold text-slate-900">Total</span>
                      <span className="font-black text-indigo-600">${selectedTutor.hourlyRate}.00</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setSelectedTutor(null)}
                    className="w-1/3 py-3 border border-slate-200 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmBooking}
                    className="w-2/3 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Lock className="h-4 w-4" /> Authorize & Book
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <Footer />

    </div>
  );
}
