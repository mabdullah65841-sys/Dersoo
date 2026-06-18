'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../../store/auth';
import { Compass, Search, SlidersHorizontal, Star, Heart, CheckCircle, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface TutorProfile {
  id: string;
  userId: string;
  headline: string | null;
  bio: string | null;
  hourlyRate: string | number | null;
  skills: string;
  languages: string;
  rating: number;
  reviewCount: number;
  isApproved: boolean;
  user: {
    name: string;
    email: string;
    isVerified: boolean;
  };
}

export default function StudentMarketplace() {
  const { accessToken } = useAuthStore();
  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [approvedOnly, setApprovedOnly] = useState(false);

  // Popular quick-filter skills
  const popularSkills = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'UI/UX Design', 'Mathematics'];

  // Load tutors and student's favorites
  const fetchTutors = async () => {
    setLoading(true);
    setError(null);
    try {
      // Build query string
      const params = new URLSearchParams();
      if (searchQuery) params.append('query', searchQuery);
      if (selectedSkill) params.append('skill', selectedSkill);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      params.append('approvedOnly', approvedOnly ? 'true' : 'false');

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setTutors(result.data || []);
      } else {
        throw new Error(result.message || 'Failed to search tutor profiles.');
      }
    } catch (err: any) {
      setError(err.message || 'Unable to connect to the backend server.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    if (!accessToken) return;
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors/favorites`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      const result = await response.json();
      if (response.ok && result.success) {
        const favSet = new Set<string>((result.data || []).map((fav: any) => fav.id));
        setFavorites(favSet);
      }
    } catch (err) {
      console.error('Failed to fetch student favorites:', err);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchTutors();
      fetchFavorites();
    }
  }, [accessToken]);

  // Handle manual submit search
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTutors();
  };

  // Quick select a skill
  const handleQuickSkillToggle = (skill: string) => {
    const nextSkill = selectedSkill === skill ? '' : skill;
    setSelectedSkill(nextSkill);
    // Trigger immediate search with next skill selection
    setLoading(true);
    const params = new URLSearchParams();
    if (searchQuery) params.append('query', searchQuery);
    if (nextSkill) params.append('skill', nextSkill);
    if (minPrice) params.append('minPrice', minPrice);
    if (maxPrice) params.append('maxPrice', maxPrice);
    params.append('approvedOnly', approvedOnly ? 'true' : 'false');

    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) setTutors(result.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  // Toggle favorite helper
  const handleToggleFavorite = async (tutorId: string) => {
    if (!accessToken) return;
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors/${tutorId}/favorite`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      const result = await response.json();
      if (response.ok && result.success) {
        // Toggle local state set
        const updatedFavorites = new Set(favorites);
        if (updatedFavorites.has(tutorId)) {
          updatedFavorites.delete(tutorId);
        } else {
          updatedFavorites.add(tutorId);
        }
        setFavorites(updatedFavorites);
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-brand-primary flex items-center gap-2">
            <Compass className="h-8 w-8 text-brand-secondary animate-pulse" />
            Tutor Discovery Marketplace
          </h1>
          <p className="text-slate-500 mt-1 text-sm md:text-base">
            Find and book world-class, verified expert mentors and educators.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 bg-brand-tertiary/10 text-brand-tertiary border border-brand-tertiary/20 rounded-brand max-w-fit">
          <Sparkles className="h-3.5 w-3.5 animate-spin" />
          Powered by Intelligent Matchmaking
        </div>
      </div>

      {/* Advanced Search & Filtering Section */}
      <form onSubmit={handleSearchSubmit} className="glass-panel p-6 rounded-brand space-y-6 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Main search queries */}
          <div className="lg:col-span-6 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, expertise keyword, bio..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-brand text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
            />
          </div>

          {/* Pricing range */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">$</span>
              <input
                type="number"
                placeholder="Min Rate"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full pl-6 pr-2 py-2.5 bg-white border border-slate-200 rounded-brand text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
              />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">$</span>
              <input
                type="number"
                placeholder="Max Rate"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full pl-6 pr-2 py-2.5 bg-white border border-slate-200 rounded-brand text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
              />
            </div>
          </div>

          {/* Action button */}
          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-brand-primary text-white text-sm font-semibold rounded-brand hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Apply Filters
            </button>
          </div>
        </div>

        {/* Skill tags and toggles */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200/50">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
              Popular Topics:
            </span>
            {popularSkills.map((skill) => {
              const isSelected = selectedSkill === skill;
              return (
                <button
                  type="button"
                  key={skill}
                  onClick={() => handleQuickSkillToggle(skill)}
                  className={`text-xs px-3 py-1 rounded-full font-semibold transition-all border ${
                    isSelected
                      ? 'bg-brand-primary border-brand-primary text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>

          {/* Approved tutor toggle switch */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={approvedOnly}
              onChange={(e) => setApprovedOnly(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:height after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-secondary relative"></div>
            <span className="text-xs font-bold text-brand-primary uppercase tracking-wider">
              Verified Tutors Only
            </span>
          </label>
        </div>
      </form>

      {/* Discovery Error Messaging */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-brand text-sm text-red-600 font-medium">
          {error}
        </div>
      )}

      {/* Grid List of Tutors */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-100 rounded-brand">
          <Loader2 className="h-8 w-8 text-brand-primary animate-spin mb-3" />
          <p className="text-slate-500 font-semibold text-sm">Searching tutor catalogue...</p>
        </div>
      ) : tutors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-100 rounded-brand text-center px-4">
          <div className="p-4 bg-slate-50 rounded-full text-slate-400 mb-4 border border-slate-100">
            <Compass className="h-10 w-10" />
          </div>
          <h3 className="text-lg font-bold text-brand-primary">No Tutors Match Your Filters</h3>
          <p className="text-slate-500 text-sm max-w-md mt-1.5">
            Try adjusting your search queries, clearing skills topics, or raising the pricing budget constraints.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedSkill('');
              setMinPrice('');
              setMaxPrice('');
              setApprovedOnly(false);
              setTimeout(() => {
                fetchTutors();
              }, 50);
            }}
            className="mt-6 px-4 py-2 bg-brand-primary text-white text-xs font-bold rounded-brand hover:bg-slate-800 transition-all cursor-pointer shadow-sm"
          >
            Clear All Search Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutors.map((tutor) => {
            const parsedRate = tutor.hourlyRate ? parseFloat(tutor.hourlyRate.toString()) : 0;
            const isFavorited = favorites.has(tutor.id);
            const skillsList = tutor.skills
              ? tutor.skills.split(',').map((s) => s.trim()).filter(Boolean)
              : [];

            return (
              <div
                key={tutor.id}
                className="group bg-white border border-slate-200/80 rounded-brand overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col"
              >
                {/* Visual top bar of card */}
                <div className="p-5 flex-1 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    {/* Main Identity */}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-heading font-bold text-lg text-brand-primary group-hover:text-brand-tertiary transition-colors">
                          {tutor.user.name}
                        </h4>
                        {tutor.isApproved && (
                          <CheckCircle
                            className="h-4.5 w-4.5 text-brand-secondary fill-brand-secondary/10"
                          />
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-400 mt-0.5 uppercase tracking-wide">
                        Languages: {tutor.languages || 'English'}
                      </p>
                    </div>

                    {/* Rate */}
                    <div className="text-right">
                      <div className="text-lg font-black text-brand-secondary font-sans">
                        ${parsedRate}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                        Per hour
                      </div>
                    </div>
                  </div>

                  {/* Headline */}
                  <h5 className="text-sm font-bold text-brand-primary line-clamp-1">
                    {tutor.headline || 'Professional Academic Specialist & Tutor'}
                  </h5>

                  {/* Bio summary */}
                  <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                    {tutor.bio ||
                      'Expert mentorship with structured exercises, deep concepts walkthrough, and professional guidance configured for individual student growth.'}
                  </p>

                  {/* Skills dynamic Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {skillsList.map((skill) => (
                      <span
                        key={skill}
                        className="text-[10px] font-bold px-2 py-0.5 bg-slate-50 text-slate-600 border border-slate-100 rounded-md"
                      >
                        {skill}
                      </span>
                    ))}
                    {skillsList.length === 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-50 text-slate-400 border border-slate-100 rounded-md">
                        General Tutoring
                      </span>
                    )}
                  </div>
                </div>

                {/* Rating & Action foot bar */}
                <div className="px-5 py-4.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4">
                  {/* Rating display */}
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-bold text-brand-primary">
                      {tutor.rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">
                      ({tutor.reviewCount})
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {/* Favorite clicker */}
                    <button
                      onClick={() => handleToggleFavorite(tutor.id)}
                      className={`p-2 rounded-brand border transition-all cursor-pointer ${
                        isFavorited
                          ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100/70'
                          : 'bg-white border-slate-200 text-slate-400 hover:text-red-500 hover:bg-red-50'
                      }`}
                      title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Heart className={`h-4.5 w-4.5 ${isFavorited ? 'fill-red-500' : ''}`} />
                    </button>

                    {/* View Profile direct Link */}
                    <Link
                      href={`/student/tutors/${tutor.id}`}
                      className="px-3.5 py-1.5 bg-brand-primary text-white text-xs font-bold rounded-brand hover:bg-brand-tertiary transition-all cursor-pointer shadow-xs"
                    >
                      View Profile
                    </Link>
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
