'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../../store/auth';
import { Heart, Star, CheckCircle, Loader2, ArrowRight, Compass } from 'lucide-react';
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

export default function StudentFavorites() {
  const { accessToken } = useAuthStore();
  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFavorites = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors/favorites`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setTutors(result.data || []);
      } else {
        throw new Error(result.message || 'Failed to retrieve your favorite tutors.');
      }
    } catch (err: any) {
      setError(err.message || 'Unable to connect to the backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchFavorites();
    }
  }, [accessToken]);

  // Remove favorite from page instantly
  const handleRemoveFavorite = async (tutorId: string) => {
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
        // Filter out from local state
        setTutors(tutors.filter((t) => t.id !== tutorId));
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-brand-primary flex items-center gap-2">
          <Heart className="h-8 w-8 text-red-500 fill-red-500 animate-pulse" />
          My Saved Tutors
        </h1>
        <p className="text-slate-500 mt-1 text-sm md:text-base">
          Manage and directly book sessions with your preferred verified educators and mentors.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-brand text-sm text-red-600 font-medium">
          {error}
        </div>
      )}

      {/* Grid or Empty state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-100 rounded-brand">
          <Loader2 className="h-8 w-8 text-brand-primary animate-spin mb-3" />
          <p className="text-slate-500 font-semibold text-sm">Retrieving your favorites...</p>
        </div>
      ) : tutors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-100 rounded-brand text-center px-4">
          <div className="p-4 bg-red-50 rounded-full text-red-400 mb-4 border border-red-100/50">
            <Heart className="h-10 w-10 fill-red-500/10 text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-brand-primary">Your Favorites List is Empty</h3>
          <p className="text-slate-500 text-sm max-w-md mt-1.5">
            Discover outstanding teachers on the global marketplace, save them to your shortcuts list, and track their availability.
          </p>
          <Link
            href="/student/marketplace"
            className="mt-6 px-4 py-2 bg-brand-primary text-white text-xs font-bold rounded-brand hover:bg-slate-800 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            Explore Tutor Marketplace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutors.map((tutor) => {
            const parsedRate = tutor.hourlyRate ? parseFloat(tutor.hourlyRate.toString()) : 0;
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
                    {/* Favorite clicker to remove */}
                    <button
                      onClick={() => handleRemoveFavorite(tutor.id)}
                      className="p-2 rounded-brand border bg-red-50 border-red-200 text-red-500 hover:bg-red-100/70 transition-all cursor-pointer"
                      title="Remove from favorites"
                    >
                      <Heart className="h-4.5 w-4.5 fill-red-500" />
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
