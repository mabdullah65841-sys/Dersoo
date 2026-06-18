'use client';

import { useState, useEffect, use } from 'react';
import { useAuthStore } from '../../../../../store/auth';
import {
  Star,
  Heart,
  CheckCircle,
  Loader2,
  ArrowLeft,
  Calendar,
  Play,
  Award,
  BookOpen,
  Briefcase,
  Send,
  Sparkles,
  MessageCircle,
  Video,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';

interface Review {
  id: string;
  rating: number;
  content: string;
  createdAt: string;
  student: {
    name: string;
  };
}

interface Course {
  id: string;
  title: string;
  description: string;
  price: string | number;
  isPublished: boolean;
}

interface TutorDetail {
  id: string;
  userId: string;
  headline: string | null;
  bio: string | null;
  hourlyRate: string | number | null;
  skills: string;
  languages: string;
  experience: string;
  certifications: string;
  videoUrl: string | null;
  rating: number;
  reviewCount: number;
  isApproved: boolean;
  isFavorited: boolean;
  user: {
    name: string;
    email: string;
    isVerified: boolean;
  };
  courses: Course[];
  reviews: Review[];
}

export default function TutorPublicProfile({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const tutorId = resolvedParams.id;

  const { accessToken, user } = useAuthStore();
  const [tutor, setTutor] = useState<TutorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availabilities, setAvailabilities] = useState<any[]>([]);

  // Review Form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Booking Form state
  const [bookingDate, setBookingDate] = useState('');
  const [bookingDuration, setBookingDuration] = useState('60');
  const [bookingTopic, setBookingTopic] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Video Playing Mock state
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const fetchTutorDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors/${tutorId}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      const result = await response.json();
      if (response.ok && result.success) {
        setTutor(result.data);
        
        // Fetch tutor's availability as well!
        try {
          const avResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/bookings/availability/${result.data.id}`, {
            headers: {
              'Authorization': `Bearer ${accessToken}`,
            },
          });
          const avResult = await avResponse.json();
          if (avResponse.ok) {
            setAvailabilities(avResult.success !== undefined ? avResult.data : avResult);
          }
        } catch (avErr) {
          console.error('Failed to fetch tutor availabilities:', avErr);
        }
      } else {
        throw new Error(result.message || 'Tutor profile could not be found.');
      }
    } catch (err: any) {
      setError(err.message || 'Unable to connect to the API server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken && tutorId) {
      fetchTutorDetails();
    }
  }, [accessToken, tutorId]);

  // Toggle favorite
  const handleToggleFavorite = async () => {
    if (!tutor || !accessToken) return;
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors/${tutor.id}/favorite`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      const result = await response.json();
      if (response.ok && result.success) {
        setTutor({
          ...tutor,
          isFavorited: !tutor.isFavorited,
        });
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  // Submit Review Form
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutor || !accessToken) return;
    if (!reviewContent.trim()) {
      setReviewError('Please provide a short comment detailing your tutoring experience.');
      return;
    }

    setSubmittingReview(true);
    setReviewError(null);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors/${tutor.id}/reviews`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rating: reviewRating,
          content: reviewContent,
        }),
      });

      const result = await response.json();
      if (response.ok && result.success) {
        // Clear inputs and append new review dynamically
        setReviewContent('');
        setReviewRating(5);
        // Refresh entire tutor details to recalculate average ratings and show new feed!
        await fetchTutorDetails();
      } else {
        throw new Error(result.message || 'Failed to submit your rating.');
      }
    } catch (err: any) {
      setReviewError(err.message || 'Network error occurred while posting review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Submit Booking request
  const handleBookSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDate || !tutor || !accessToken) return;
    setBookingLoading(true);
    setBookingError(null);
    try {
      const start = new Date(bookingDate);
      const end = new Date(start.getTime() + parseInt(bookingDuration) * 60 * 1000);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/bookings`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tutorId: tutor.id,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
        }),
      });

      const result = await response.json();
      if (response.ok && (result.success || result.id)) {
        setBookingSuccess(true);
        setBookingError(null);
      } else {
        let errMsg = 'Failed to book slot.';
        if (result.message) {
          errMsg = Array.isArray(result.message) ? result.message[0] : result.message;
        }
        throw new Error(errMsg);
      }
    } catch (err: any) {
      setBookingError(err.message || 'Failed to book live session.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-transparent">
        <Loader2 className="h-8 w-8 text-brand-primary animate-spin mb-3" />
        <p className="text-slate-500 font-semibold text-sm">Loading verified profile details...</p>
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="max-w-md mx-auto text-center py-16 bg-white border border-slate-100 rounded-brand shadow-xs p-8 mt-10">
        <div className="text-red-500 font-bold mb-2">Error Loading Profile</div>
        <p className="text-sm text-slate-500 mb-6">{error || 'Tutor information could not be retrieved.'}</p>
        <Link
          href="/student/marketplace"
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-primary text-white text-xs font-bold rounded-brand hover:bg-slate-800 transition-all cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const parsedRate = tutor.hourlyRate ? parseFloat(tutor.hourlyRate.toString()) : 0;
  const skillsList = tutor.skills
    ? tutor.skills.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Back button */}
      <div>
        <Link
          href="/student/marketplace"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-primary transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Tutor Marketplace
        </Link>
      </div>

      {/* Profile Header Banner */}
      <div className="relative bg-slate-900 text-white rounded-2xl overflow-hidden shadow-md">
        {/* Subtle background abstract decorations */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-tertiary/20 via-slate-900 to-slate-950 -z-10" />
        
        <div className="p-6 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            {/* Mock Profile Picture Container */}
            <div className="relative w-24 h-24 bg-gradient-to-tr from-brand-tertiary to-brand-secondary rounded-full flex items-center justify-center font-heading font-black text-3xl shadow-md border-4 border-slate-800">
              {tutor.user.name.charAt(0)}
              <div className="absolute -bottom-1 -right-1 p-1 bg-brand-primary border-2 border-slate-900 rounded-full">
                <Sparkles className="h-3 w-3 text-brand-secondary animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {tutor.user.name}
                </h1>
                {tutor.isApproved && (
                  <span className="flex items-center gap-1 text-[10px] font-bold bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    <ShieldCheck className="h-3 w-3" />
                    Verified Partner
                  </span>
                )}
              </div>
              <p className="text-slate-300 font-medium text-sm md:text-base line-clamp-1 max-w-2xl">
                {tutor.headline || 'Senior Engineering Mentor & Academic Specialist'}
              </p>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 text-xs text-slate-400 font-semibold">
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {tutor.rating.toFixed(1)} Average ({tutor.reviewCount} Reviews)
                </span>
                <span>•</span>
                <span>Languages: {tutor.languages || 'English'}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-row md:flex-col items-center justify-between md:justify-center md:items-end gap-2 bg-slate-800/50 p-4 border border-slate-700/50 rounded-xl md:min-w-[180px]">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left md:text-right">
                Hourly Rate
              </div>
              <div className="text-3xl font-black text-brand-secondary font-sans mt-0.5">
                ${parsedRate}
              </div>
            </div>
            
            <button
              onClick={handleToggleFavorite}
              className={`p-2 rounded-brand border cursor-pointer transition-all ${
                tutor.isFavorited
                  ? 'bg-red-500/25 border-red-500/50 text-red-400 hover:bg-red-500/40'
                  : 'bg-slate-700 border-slate-600 text-slate-300 hover:text-red-400 hover:bg-slate-600'
              }`}
              title={tutor.isFavorited ? 'Remove from Saved' : 'Save to Favorites'}
            >
              <Heart className={`h-4.5 w-4.5 ${tutor.isFavorited ? 'fill-red-400 text-red-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Hand: Video & Booking Console */}
        <div className="lg:col-span-4 space-y-6">
          {/* Video Stream Section */}
          <div className="bg-white border border-slate-200 rounded-brand overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-bold text-sm text-brand-primary flex items-center gap-2">
                <Video className="h-4 w-4 text-brand-tertiary" />
                Introductory Presentation
              </h3>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                2:15 Min
              </span>
            </div>
            <div className="relative aspect-video bg-slate-950 flex items-center justify-center text-center p-6 group">
              {isVideoPlaying ? (
                <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-4">
                  <Video className="h-10 w-10 text-brand-secondary animate-bounce mb-2" />
                  <p className="text-white font-bold text-xs">Streaming Presentation Stream...</p>
                  <button
                    onClick={() => setIsVideoPlaying(false)}
                    className="mt-4 text-[10px] font-bold px-3 py-1 bg-slate-800 text-slate-300 rounded hover:bg-slate-700"
                  >
                    Pause Video
                  </button>
                </div>
              ) : (
                <>
                  <div className="absolute inset-0 bg-cover bg-center opacity-40 blur-xs transition-all duration-300 group-hover:scale-105" />
                  <button
                    onClick={() => setIsVideoPlaying(true)}
                    className="relative p-4 bg-brand-primary text-white border-2 border-white rounded-full hover:scale-110 active:scale-95 transition-all shadow-md cursor-pointer group-hover:bg-brand-tertiary"
                  >
                    <Play className="h-6 w-6 fill-white ml-0.5" />
                  </button>
                  <div className="absolute bottom-3 left-3 right-3 text-left">
                    <p className="text-[10px] font-bold text-white tracking-wide uppercase bg-slate-900/60 inline-block px-2 py-0.5 rounded">
                      Click to Stream Profile Introduction
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Booking Request Widget */}
          <div className="bg-white border border-slate-200 rounded-brand p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-brand-primary flex items-center gap-2">
              <Calendar className="h-5 w-5 text-brand-secondary" />
              Book Live Mentorship
            </h3>
            
            {bookingSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-brand text-center space-y-3">
                <CheckCircle className="h-10 w-10 text-brand-secondary mx-auto" />
                <h4 className="font-bold text-sm text-brand-primary">Session Booking Initiated!</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Your tutoring request has been successfully submitted to the tutor dashboard. You will receive an automated booking update once confirmed.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookingSuccess(false);
                    setBookingDate('');
                    setBookingTopic('');
                  }}
                  className="px-3.5 py-1.5 bg-brand-primary text-white text-[10px] font-bold rounded hover:bg-slate-800 transition-all cursor-pointer"
                >
                  Book Another Session
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookSession} className="space-y-4">
                {bookingError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-brand text-xs text-red-600 font-medium">
                    {bookingError}
                  </div>
                )}

                {availabilities.length > 0 && (
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-brand text-xs space-y-1.5">
                    <div className="font-bold text-slate-700 uppercase tracking-wider text-[9px]">Tutor's Weekly Available Hours:</div>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-slate-500 font-medium">
                      {availabilities.map((av) => {
                        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                        return (
                          <div key={av.dayOfWeek} className="flex justify-between border-b border-slate-100/50 pb-0.5 col-span-2">
                            <span className="font-bold text-slate-600">{days[av.dayOfWeek]}:</span>
                            <span className="font-semibold text-brand-primary">{av.slots} (UTC)</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-brand-primary uppercase tracking-widest mb-1">
                    Select Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-brand text-sm focus:outline-none focus:border-brand-primary transition-all bg-slate-50 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-brand-primary uppercase tracking-widest mb-1">
                    Duration Slot
                  </label>
                  <select
                    value={bookingDuration}
                    onChange={(e) => setBookingDuration(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-brand text-sm focus:outline-none focus:border-brand-primary transition-all bg-slate-50"
                  >
                    <option value="30">30 Minutes (${parsedRate * 0.5})</option>
                    <option value="60">60 Minutes (${parsedRate})</option>
                    <option value="90">90 Minutes (${parsedRate * 1.5})</option>
                    <option value="120">120 Minutes (${parsedRate * 2})</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-brand-primary uppercase tracking-widest mb-1">
                    Discussion Topic
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Next.js App Routing and SSR..."
                    value={bookingTopic}
                    onChange={(e) => setBookingTopic(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-brand text-sm focus:outline-none focus:border-brand-primary transition-all bg-slate-50 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-2.5 bg-brand-primary hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-brand flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98] transition-all"
                >
                  {bookingLoading ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      Securing Slot...
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4" />
                      Book Live Session
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Hand: Main Portfolio Tabs and Reviews */}
        <div className="lg:col-span-8 space-y-6">
          {/* Detailed Bio biography */}
          <div className="bg-white border border-slate-200 rounded-brand p-6 md:p-8 shadow-xs space-y-4">
            <h3 className="font-heading font-bold text-lg text-brand-primary border-b border-slate-100 pb-2">
              Tutor Biography
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
              {tutor.bio ||
                'This educator has not written a custom bio description yet. They are verified and highly skilled across multiple technology stacks and learning tracks.'}
            </p>
          </div>

          {/* Expertises & Skills dynamic chips */}
          <div className="bg-white border border-slate-200 rounded-brand p-6 md:p-8 shadow-xs space-y-4">
            <h3 className="font-heading font-bold text-base text-brand-primary">Expertise Topics</h3>
            <div className="flex flex-wrap gap-2">
              {skillsList.map((skill) => (
                <span
                  key={skill}
                  className="text-xs font-bold px-3 py-1.5 bg-brand-primary/5 text-brand-primary border border-brand-primary/10 rounded-md"
                >
                  {skill}
                </span>
              ))}
              {skillsList.length === 0 && (
                <span className="text-xs text-slate-400 font-semibold">General Mentorship</span>
              )}
            </div>
          </div>

          {/* Certifications and Experience */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-brand p-6 shadow-xs space-y-3">
              <h4 className="font-bold text-sm text-brand-primary flex items-center gap-2 border-b border-slate-100 pb-2">
                <Briefcase className="h-4.5 w-4.5 text-brand-secondary" />
                Work Experience
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                {tutor.experience || 'No previous corporate or academic work experience listed.'}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-brand p-6 shadow-xs space-y-3">
              <h4 className="font-bold text-sm text-brand-primary flex items-center gap-2 border-b border-slate-100 pb-2">
                <Award className="h-4.5 w-4.5 text-brand-tertiary" />
                Certifications & Studies
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                {tutor.certifications || 'No external professional licenses or studies listed.'}
              </p>
            </div>
          </div>

          {/* Active Courses offered by Tutor */}
          <div className="bg-white border border-slate-200 rounded-brand p-6 md:p-8 shadow-xs space-y-4">
            <h3 className="font-heading font-bold text-base text-brand-primary flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-brand-primary" />
              Published Active Courses ({tutor.courses?.length || 0})
            </h3>
            
            {tutor.courses?.length === 0 ? (
              <p className="text-xs text-slate-400 font-medium italic">
                This tutor is currently focused on live cohort bookings and has not published recorded courses.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tutor.courses?.map((course) => (
                  <div
                    key={course.id}
                    className="p-4 border border-slate-200 rounded-brand hover:border-slate-300 hover:bg-slate-50/50 transition-colors space-y-2"
                  >
                    <h4 className="font-bold text-sm text-brand-primary">{course.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {course.description || 'Pre-recorded course curriculum built with step-by-step guides.'}
                    </p>
                    <div className="flex items-center justify-between text-xs font-black text-brand-secondary pt-1">
                      <span>Recorded Course</span>
                      <span>${course.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reviews Block */}
          <div className="bg-white border border-slate-200 rounded-brand p-6 md:p-8 shadow-xs space-y-6">
            <h3 className="font-heading font-bold text-lg text-brand-primary border-b border-slate-100 pb-2">
              Tutor Reviews & Ratings ({tutor.reviews?.length || 0})
            </h3>

            {/* List Feed */}
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
              {tutor.reviews?.length === 0 ? (
                <p className="text-xs text-slate-400 font-medium italic text-center py-6">
                  No student reviews have been posted for this tutor yet. Be the first to share your experience!
                </p>
              ) : (
                tutor.reviews?.map((review) => (
                  <div key={review.id} className="p-4 bg-slate-50 border border-slate-100 rounded-brand space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-primary">
                        {review.student?.name || 'Anonymous Student'}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                      {review.content}
                    </p>
                    <div className="text-[10px] text-slate-400 font-semibold">
                      Posted: {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Review Submission Form */}
            {user?.id !== tutor.userId && (
              <form onSubmit={handleSubmitReview} className="border-t border-slate-100 pt-6 space-y-4">
                <h4 className="font-bold text-sm text-brand-primary flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-brand-tertiary" />
                  Leave Academic Feedback
                </h4>

                {reviewError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-brand text-xs text-red-600 font-medium">
                    {reviewError}
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Your Rating:
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="p-1 cursor-pointer hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Provide a constructive, brief comment detailing your session quality, topics explained, and support..."
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-brand text-xs focus:outline-none focus:border-brand-primary transition-all bg-slate-50 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="py-2 px-4 bg-brand-primary text-white text-xs font-bold rounded-brand hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
                >
                  {submittingReview ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Posting Feedback...
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      Submit Review Feedback
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
