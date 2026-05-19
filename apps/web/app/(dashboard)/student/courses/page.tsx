'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../../store/auth';
import { coursesService } from '../../../../modules/courses/services/courses.service';
import { 
  BookOpen, 
  Search, 
  SlidersHorizontal, 
  Star, 
  Clock, 
  Users, 
  Sparkles, 
  TrendingUp, 
  Award,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle,
  Loader2,
  Filter,
  ArrowUpDown
} from 'lucide-react';
import Link from 'next/link';

interface Course {
  id: string;
  tutorId: string;
  title: string;
  description: string;
  price: string | number;
  isPublished: boolean;
  type: 'RECORDED' | 'COHORT' | 'MENTORSHIP' | string;
  imageUrl?: string;
  createdAt: string;
  tutor?: {
    id: string;
    rating: number;
    user: {
      name: string;
      email: string;
    };
  };
}

export default function StudentExploreCoursesPage() {
  const { accessToken } = useAuthStore();
  const router = useRouter();

  // Data states
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search, filter, sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [priceSort, setPriceSort] = useState<string>('DEFAULT');
  const [showAiOnly, setShowAiOnly] = useState(false);
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(600);

  // Load wishlist from local storage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('dersoo_wishlist');
      if (stored) {
        try {
          setWishlistIds(new Set(JSON.parse(stored)));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // 1. Fetch all published courses
      const fetchedCourses = await coursesService.getCourses(searchQuery || undefined, undefined, true);
      setCourses(fetchedCourses || []);

      // 2. Fetch my enrollments to label enrolled courses
      if (accessToken) {
        const myEnrollments = await coursesService.getMyEnrollments();
        if (Array.isArray(myEnrollments)) {
          const enrolledIds = new Set<string>(myEnrollments.map((enr: any) => enr.courseId));
          setEnrolledCourseIds(enrolledIds);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unable to connect to the marketplace database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [searchQuery]);

  const handleToggleWishlist = (courseId: string) => {
    const next = new Set(wishlistIds);
    if (next.has(courseId)) {
      next.delete(courseId);
    } else {
      next.add(courseId);
    }
    setWishlistIds(next);
    localStorage.setItem('dersoo_wishlist', JSON.stringify(Array.from(next)));
  };

  // Filter & sort logic
  const filteredCourses = courses.filter((c) => {
    // Category match
    if (selectedCategory !== 'ALL' && c.type !== selectedCategory) {
      return false;
    }
    // Max price match
    const priceNum = typeof c.price === 'string' ? parseFloat(c.price) : Number(c.price);
    if (priceNum > maxPriceFilter) {
      return false;
    }
    // AI Match simulation (e.g. Next.js, AI, SQL titles represent matches)
    if (showAiOnly) {
      const isAiMatch = c.title.toLowerCase().includes('next.js') || 
                        c.title.toLowerCase().includes('ai') || 
                        c.title.toLowerCase().includes('neural') ||
                        c.title.toLowerCase().includes('database') ||
                        c.title.toLowerCase().includes('postgres');
      if (!isAiMatch) return false;
    }
    return true;
  });

  // Sort logic
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    const priceA = typeof a.price === 'string' ? parseFloat(a.price) : Number(a.price);
    const priceB = typeof b.price === 'string' ? parseFloat(b.price) : Number(b.price);

    if (priceSort === 'PRICE_ASC') return priceA - priceB;
    if (priceSort === 'PRICE_DESC') return priceB - priceA;
    if (priceSort === 'NEWEST') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return 0; // default order
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 animate-fade-in">
      {/* 1. Header Hero section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-secondary" />
            Explore Courses Marketplace
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Discover premium recorded, live cohorts, and professional mentorship programs tailored for you.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 bg-emerald-50 text-secondary border border-emerald-100 rounded-xl">
            <Sparkles className="h-3.5 w-3.5 text-secondary animate-pulse" />
            AI Cognitive Recommendations Active
          </div>
        </div>
      </div>

      {/* 2. Interactive Discovery Search & Filter Panel */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search Field */}
          <div className="md:col-span-6 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search course titles, descriptions, skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all placeholder:text-slate-400 text-slate-800"
            />
          </div>

          {/* Pricing Max slider */}
          <div className="md:col-span-3 flex flex-col justify-center px-1">
            <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
              <span>MAX PRICE</span>
              <span className="text-secondary">${maxPriceFilter}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1000"
              step="50"
              value={maxPriceFilter}
              onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-secondary"
            />
          </div>

          {/* Sorting */}
          <div className="md:col-span-3 relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <ArrowUpDown className="w-3.5 h-3.5" />
            </div>
            <select
              value={priceSort}
              onChange={(e) => setPriceSort(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-650 focus:outline-none focus:border-secondary appearance-none cursor-pointer"
            >
              <option value="DEFAULT">Sort: Standard Match</option>
              <option value="PRICE_ASC">Price: Low to High</option>
              <option value="PRICE_DESC">Price: High to Low</option>
              <option value="NEWEST">Date: Newest Releases</option>
            </select>
          </div>
        </div>

        {/* Tab-based Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'ALL', label: 'All Modalities' },
              { key: 'RECORDED', label: 'Recorded Courses' },
              { key: 'COHORT', label: 'Live Cohort Programs' },
              { key: 'MENTORSHIP', label: '1-on-1 Mentorship' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedCategory(tab.key)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  selectedCategory === tab.key
                    ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAiOnly(!showAiOnly)}
            className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              showAiOnly 
                ? 'bg-emerald-50 border-emerald-200 text-secondary shadow-2xs' 
                : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-secondary animate-pulse" />
            {showAiOnly ? 'AI Engine Core Matches Only' : 'AI Match Assist'}
          </button>
        </div>
      </div>

      {/* 3. Error messaging if failed to load */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-600 font-bold">
          {error}
        </div>
      )}

      {/* 4. Marketplace lists */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-3xl gap-3">
          <Loader2 className="w-8 h-8 text-secondary animate-spin" />
          <p className="text-slate-500 font-semibold text-xs uppercase tracking-widest">Searching Courses Database...</p>
        </div>
      ) : sortedCourses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-3xl text-center px-4 space-y-4">
          <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 border border-slate-100">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-slate-900">No Courses Match Filters</h3>
          <p className="text-xs text-slate-500 max-w-sm">
            Try adjusting your maximum price parameters, modifying search keywords, or selecting a different learning format tab.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
              setPriceSort('DEFAULT');
              setShowAiOnly(false);
              setMaxPriceFilter(600);
            }}
            className="px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-97"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedCourses.map((course) => {
            const price = typeof course.price === 'string' ? parseFloat(course.price) : Number(course.price);
            const isEnrolled = enrolledCourseIds.has(course.id);
            const isWishlisted = wishlistIds.has(course.id);
            const rating = course.tutor?.rating || 4.9;
            const tutorName = course.tutor?.user?.name || 'Academic Tutor';

            // Simulate high AI recommendations on select topics
            const matchesSkillKeywords = course.title.toLowerCase().includes('next.js') || 
                                         course.title.toLowerCase().includes('ai') || 
                                         course.title.toLowerCase().includes('database');
            const matchScore = matchesSkillKeywords ? '98%' : '85%';

            return (
              <div 
                key={course.id}
                className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md hover:border-slate-350 transition-all duration-300 flex flex-col"
              >
                {/* Visual Thumbnail */}
                <div className="relative h-44 w-full bg-slate-105 overflow-hidden shrink-0">
                  <img 
                    src={course.imageUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=60'}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-550"
                  />
                  
                  {/* Category Pill */}
                  <span className="absolute top-4 left-4 px-2.5 py-1 bg-slate-950/85 backdrop-blur-xs text-white text-[9px] font-black uppercase tracking-wider rounded-md border border-slate-700">
                    {course.type === 'COHORT' ? 'Live Cohort' : course.type}
                  </span>

                  {/* AI Recommendation Match Overlay Badge */}
                  {matchesSkillKeywords && (
                    <span className="absolute top-4 right-4 px-2 py-0.5 bg-secondary text-on-secondary text-[9px] font-black uppercase tracking-wider rounded-md shadow-sm flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 animate-pulse" />
                      {matchScore} AI Match
                    </span>
                  )}
                </div>

                {/* Info Container */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    
                    {/* Header line: Tutor Name + Save button */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-450 font-black uppercase tracking-wider block truncate">
                        BY {tutorName}
                      </span>
                      <button
                        onClick={() => handleToggleWishlist(course.id)}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          isWishlisted 
                            ? 'bg-rose-50 border-rose-200 text-rose-500' 
                            : 'bg-white border-slate-200 text-slate-400 hover:text-rose-500 hover:bg-rose-50'
                        }`}
                        title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                      >
                        {isWishlisted ? (
                          <BookmarkCheck className="w-4 h-4 text-rose-500" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {/* Title */}
                    <h3 className="font-heading font-black text-sm text-slate-900 tracking-tight leading-tight group-hover:text-secondary transition-colors line-clamp-2 min-h-[2.5rem]">
                      {course.title}
                    </h3>

                    {/* Stats & Meta info */}
                    <div className="flex items-center gap-4 text-[10px] font-bold text-slate-450 uppercase pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" /> 16 Hours
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-slate-400" /> 1,240 Enrolled
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-slate-800">{rating.toFixed(1)}</span>
                      </span>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">PRICE</span>
                      <span className="text-base font-extrabold text-slate-900">${price}</span>
                    </div>

                    {isEnrolled ? (
                      <Link
                        href={`/student/courses/${course.id}`}
                        className="px-4 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary rounded-xl text-xs font-extrabold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-97"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-on-secondary shrink-0" />
                        Resume Playback
                      </Link>
                    ) : (
                      <Link
                        href={`/student/courses/${course.id}`}
                        className="px-4.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-97"
                      >
                        Enroll Now
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
