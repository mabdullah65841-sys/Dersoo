'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../../store/auth';
import {
  Calendar,
  Clock,
  User,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  ArrowRight,
  Trash2,
  Video,
} from 'lucide-react';
import Link from 'next/link';

interface Booking {
  id: string;
  studentId: string;
  tutorId: string;
  startTime: string;
  endTime: string;
  status: string;
  createdAt: string;
  tutor: {
    user: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export default function StudentBookingsPage() {
  const { accessToken } = useAuthStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/bookings/student`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      const result = await response.json();
      if (response.ok) {
        setBookings(result.success !== undefined ? result.data : result);
      } else {
        throw new Error(result.message || 'Failed to fetch bookings.');
      }
    } catch (err: any) {
      setError(err.message || 'Could not connect to database services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchBookings();
    }
  }, [accessToken]);

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking session?')) return;
    setCancellingId(bookingId);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'CANCELLED' }),
      });
      const result = await response.json();
      if (response.ok) {
        // Update local list
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: 'CANCELLED' } : b))
        );
      } else {
        alert(result.message || 'Failed to cancel booking.');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to process cancel operation.');
    } finally {
      setCancellingId(null);
    }
  };

  const formatDateTime = (isoString: string) => {
    const d = new Date(isoString);
    return {
      date: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
      time: d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
    };
  };

  const getDuration = (start: string, end: string) => {
    const minutes = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000);
    return `${minutes} mins`;
  };

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-emerald-50 text-emerald-600 border border-emerald-200/60 px-2 py-0.5 rounded-full uppercase tracking-wider">
            <CheckCircle2 className="h-3 w-3" />
            Approved
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-amber-50 text-amber-600 border border-amber-200/60 px-2 py-0.5 rounded-full uppercase tracking-wider">
            <AlertCircle className="h-3 w-3 animate-pulse" />
            Pending Approval
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-rose-50 text-rose-600 border border-rose-200/60 px-2 py-0.5 rounded-full uppercase tracking-wider">
            <XCircle className="h-3 w-3" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-slate-50 text-slate-500 border border-slate-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
            <XCircle className="h-3 w-3" />
            Cancelled
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-transparent">
        <Loader2 className="h-8 w-8 text-secondary animate-spin mb-3" />
        <p className="text-slate-500 font-semibold text-sm">Loading your tutoring itinerary...</p>
      </div>
    );
  }

  const upcomingBookings = bookings.filter(
    (b) => ['PENDING', 'APPROVED'].includes(b.status) && new Date(b.startTime) >= new Date()
  );
  const pastOrCancelledBookings = bookings.filter(
    (b) => !['PENDING', 'APPROVED'].includes(b.status) || new Date(b.startTime) < new Date()
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 font-heading">
            Live Tutoring & Mentorship Itinerary
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Review your scheduled interactive calls, secure slots, and manage study times.
          </p>
        </div>
        <Link
          href="/student/marketplace"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-secondary text-on-secondary text-xs font-bold rounded-2xl hover:bg-secondary-fixed transition-all cursor-pointer shadow-xs active:scale-97"
        >
          Book a New Mentor
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-medium text-rose-600">
          {error}
        </div>
      )}

      {/* Upcoming sessions */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-805 font-heading flex items-center gap-2">
          <Calendar className="h-5 w-5 text-secondary" />
          Upcoming Sessions ({upcomingBookings.length})
        </h2>

        {upcomingBookings.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-3xl p-8 text-center space-y-4 shadow-sm">
            <Calendar className="h-12 w-12 text-slate-300 mx-auto" />
            <h3 className="font-bold text-sm text-slate-800">No Upcoming Interactive Bookings</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              Ensure regular expert study assistance to level-up your coding skills and get guidance.
            </p>
            <Link
              href="/student/marketplace"
              className="inline-block px-5 py-2.5 bg-secondary/5 text-secondary hover:bg-secondary hover:text-on-secondary border border-secondary/10 rounded-2xl text-xs font-bold transition-all active:scale-97"
            >
              Browse Tutor Marketplace
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingBookings.map((booking) => {
              const startDT = formatDateTime(booking.startTime);
              const duration = getDuration(booking.startTime, booking.endTime);
              return (
                <div
                  key={booking.id}
                  className="bg-white border border-slate-200/85 rounded-3xl p-5 flex flex-col justify-between shadow-xs hover:border-slate-350 hover:shadow-sm transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      {getStatusBadge(booking.status)}
                      <span className="text-xs font-black text-secondary">{duration}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-900 text-white rounded-full flex items-center justify-center font-heading font-black text-sm shadow-md">
                        {booking.tutor.user.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">
                          {booking.tutor.user.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {booking.tutor.user.email}
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50/70 p-3 rounded-2xl space-y-2 border border-slate-100">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-secondary" />
                        <span>{startDT.date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-650">
                        <Clock className="h-3.5 w-3.5 text-secondary" />
                        <span>{startDT.time} (UTC)</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 mt-5 pt-4 flex gap-2">
                    {booking.status === 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => alert('Launching Secure WebRTC Jitsi Call...')}
                        className="flex-1 py-2.5 bg-secondary text-on-secondary hover:bg-secondary-fixed text-[10px] font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-97 transition-all"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Join Call Room
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancelBooking(booking.id)}
                      className={`py-2.5 px-3 border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-250 hover:bg-rose-50/30 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-97 ${
                        booking.status === 'APPROVED' ? '' : 'flex-1'
                      }`}
                    >
                      {cancellingId === booking.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <>
                          <Trash2 className="h-3.5 w-3.5" />
                          Cancel Call
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* History sessions */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-805 font-heading flex items-center gap-2">
          <Clock className="h-5 w-5 text-slate-400" />
          Past & Inactive Session History
        </h2>

        {pastOrCancelledBookings.length === 0 ? (
          <p className="text-xs text-slate-450 font-medium italic">
            You do not have any cancelled or completed tutoring histories.
          </p>
        ) : (
          <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] font-black border-b border-slate-100">
                    <th className="p-4">Tutor Profile</th>
                    <th className="p-4">Itinerary Date</th>
                    <th className="p-4">Time Slot</th>
                    <th className="p-4">Duration</th>
                    <th className="p-4 text-right">Call Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-650">
                  {pastOrCancelledBookings.map((booking) => {
                    const startDT = formatDateTime(booking.startTime);
                    const duration = getDuration(booking.startTime, booking.endTime);
                    return (
                      <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4 font-bold text-slate-805">
                          {booking.tutor.user.name}
                        </td>
                        <td className="p-4 font-medium">{startDT.date}</td>
                        <td className="p-4 font-medium">{startDT.time} (UTC)</td>
                        <td className="p-4 font-black">{duration}</td>
                        <td className="p-4 text-right">{getStatusBadge(booking.status)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
