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
  Save,
  Check,
  Video,
} from 'lucide-react';

interface Student {
  id: string;
  name: string;
  email: string;
}

interface Booking {
  id: string;
  studentId: string;
  tutorId: string;
  startTime: string;
  endTime: string;
  status: string;
  createdAt: string;
  student: Student;
}

interface Availability {
  dayOfWeek: number;
  slots: string;
}

export default function TutorBookingsPage() {
  const { accessToken } = useAuthStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Availability state
  const [availabilities, setAvailabilities] = useState<{ [day: number]: { enabled: boolean; slots: string } }>({
    0: { enabled: false, slots: '' },
    1: { enabled: false, slots: '' },
    2: { enabled: false, slots: '' },
    3: { enabled: false, slots: '' },
    4: { enabled: false, slots: '' },
    5: { enabled: false, slots: '' },
    6: { enabled: false, slots: '' },
  });
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchBookingsAndProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch bookings
      const bookingsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/bookings/tutor`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      const bookingsResult = await bookingsResponse.json();
      if (bookingsResponse.ok) {
        setBookings(bookingsResult.success !== undefined ? bookingsResult.data : bookingsResult);
      } else {
        throw new Error(bookingsResult.message || 'Failed to fetch bookings.');
      }

      // 2. Fetch profile to populate availabilities
      const profileResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors/profile/me`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      const profileResult = await profileResponse.json();
      if (profileResponse.ok) {
        const profile = profileResult.success !== undefined ? profileResult.data : profileResult;
        if (profile.availabilities && profile.availabilities.length > 0) {
          const avMap: { [day: number]: { enabled: boolean; slots: string } } = {
            0: { enabled: false, slots: '' },
            1: { enabled: false, slots: '' },
            2: { enabled: false, slots: '' },
            3: { enabled: false, slots: '' },
            4: { enabled: false, slots: '' },
            5: { enabled: false, slots: '' },
            6: { enabled: false, slots: '' },
          };
          profile.availabilities.forEach((av: any) => {
            avMap[av.dayOfWeek] = { enabled: true, slots: av.slots };
          });
          setAvailabilities(avMap);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Could not connect to database services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchBookingsAndProfile();
    }
  }, [accessToken]);

  const handleUpdateStatus = async (bookingId: string, status: 'APPROVED' | 'REJECTED' | 'CANCELLED') => {
    setUpdatingId(bookingId);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (response.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
        );
      } else {
        alert(result.message || 'Failed to update booking status.');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to process operation.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSchedule(true);
    setSaveSuccess(false);

    try {
      const avList = Object.entries(availabilities)
        .filter(([_, value]) => value.enabled && value.slots.trim() !== '')
        .map(([day, value]) => ({
          dayOfWeek: parseInt(day),
          slots: value.slots.trim(),
        }));

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/bookings/availability`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ availabilities: avList }),
      });

      const result = await response.json();
      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        throw new Error(result.message || 'Failed to save availability.');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to save schedule slots.');
    } finally {
      setSavingSchedule(false);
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
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-amber-50 text-amber-600 border border-amber-200/60 px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
            <AlertCircle className="h-3 w-3" />
            Pending Action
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
        <p className="text-slate-500 font-semibold text-sm">Loading your tutoring booking dashboards...</p>
      </div>
    );
  }

  const pendingBookings = bookings.filter((b) => b.status === 'PENDING');
  const activeBookings = bookings.filter((b) => b.status === 'APPROVED');
  const completedOrCancelledBookings = bookings.filter((b) => !['PENDING', 'APPROVED'].includes(b.status));

  const daysLabel = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="border-b border-slate-100 pb-5 space-y-1">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 font-heading">
          Booking & Weekly Availability Console
        </h1>
        <p className="text-sm text-slate-500 font-medium">
          Manage interactive tutoring calls and configure weekly availability slots.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-medium text-rose-600">
          {error}
        </div>
      )}

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Bookings Lists */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Pending Approvals */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-800 font-heading flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-secondary animate-pulse" />
              Incoming Booking Requests ({pendingBookings.length})
            </h2>

            {pendingBookings.length === 0 ? (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-8 text-center space-y-2.5 text-slate-400 shadow-xs">
                <Calendar className="h-8 w-8 text-slate-300 mx-auto" />
                <p className="text-xs font-bold">No pending requests currently require actions.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingBookings.map((booking) => {
                  const startDT = formatDateTime(booking.startTime);
                  const duration = getDuration(booking.startTime, booking.endTime);
                  return (
                    <div
                      key={booking.id}
                      className="bg-white border border-slate-200/85 rounded-3xl p-5 shadow-xs space-y-4 hover:border-slate-350 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-secondary text-on-secondary rounded-full flex items-center justify-center font-heading font-black text-xs shadow-inner">
                            {booking.student.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-slate-800">
                              {booking.student.name}
                            </h4>
                            <p className="text-[10px] text-slate-400 font-semibold">
                              {booking.student.email}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-black text-secondary">{duration}</span>
                      </div>

                      <div className="bg-slate-50/70 p-3 rounded-2xl space-y-2 border border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                          <Calendar className="h-3.5 w-3.5 text-secondary" />
                          <span>{startDT.date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-650">
                          <Clock className="h-3.5 w-3.5 text-secondary" />
                          <span>{startDT.time} (UTC)</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          disabled={updatingId !== null}
                          onClick={() => handleUpdateStatus(booking.id, 'APPROVED')}
                          className="flex-1 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary text-[10px] font-extrabold uppercase tracking-wider rounded-xl cursor-pointer transition-all active:scale-97 shadow-xs"
                        >
                          Approve Session
                        </button>
                        <button
                          type="button"
                          disabled={updatingId !== null}
                          onClick={() => handleUpdateStatus(booking.id, 'REJECTED')}
                          className="py-2 px-4 border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-250 hover:bg-rose-50/30 rounded-xl text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all active:scale-97"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Approved Active Bookings */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-800 font-heading flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-secondary" />
              Approved Confirmed Calendar ({activeBookings.length})
            </h2>

            {activeBookings.length === 0 ? (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-8 text-center space-y-2.5 text-slate-400 shadow-xs">
                <Calendar className="h-8 w-8 text-slate-300 mx-auto" />
                <p className="text-xs font-bold">No confirmed live sessions in your calendar.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeBookings.map((booking) => {
                  const startDT = formatDateTime(booking.startTime);
                  const duration = getDuration(booking.startTime, booking.endTime);
                  return (
                    <div
                      key={booking.id}
                      className="bg-white border border-slate-200/85 rounded-3xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-350 transition-colors"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold bg-emerald-50 text-secondary border border-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Confirmed
                          </span>
                          <span className="text-xs font-black text-secondary">{duration}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center font-heading font-black text-xs shadow-md">
                            {booking.student.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-slate-805">
                              {booking.student.name}
                            </h4>
                            <p className="text-[10px] text-slate-400 font-semibold">
                              {booking.student.email}
                            </p>
                          </div>
                        </div>

                        <div className="bg-slate-50/70 p-3 rounded-2xl space-y-2 border border-slate-100">
                          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                            <Calendar className="h-3.5 w-3.5 text-secondary" />
                            <span>{startDT.date}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-650">
                            <Clock className="h-3.5 w-3.5 text-secondary" />
                            <span>{startDT.time} (UTC)</span>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 mt-5 pt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => alert('Launching Secure WebRTC Jitsi Call...')}
                          className="flex-1 py-2 bg-secondary text-on-secondary hover:bg-secondary-fixed text-[10px] font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-97 transition-all"
                        >
                          <Video className="h-3.5 w-3.5" />
                          Join Call Room
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === booking.id}
                          onClick={() => handleUpdateStatus(booking.id, 'CANCELLED')}
                          className="py-2 px-3 border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/30 rounded-xl text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all active:scale-97"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Session History */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-800 font-heading flex items-center gap-2">
              <Clock className="h-5 w-5 text-slate-400" />
              Past & Non-active Booking History
            </h2>

            {completedOrCancelledBookings.length === 0 ? (
              <p className="text-xs text-slate-450 font-medium italic">
                No past completed or cancelled history sessions are logged.
              </p>
            ) : (
              <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] font-black border-b border-slate-100">
                        <th className="p-4">Student</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Time</th>
                        <th className="p-4">Duration</th>
                        <th className="p-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-650">
                      {completedOrCancelledBookings.map((booking) => {
                        const startDT = formatDateTime(booking.startTime);
                        const duration = getDuration(booking.startTime, booking.endTime);
                        return (
                          <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-4 font-bold text-slate-800">
                              {booking.student.name}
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

        {/* Right Column: Weekly Schedule Planner */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-slate-200/85 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="space-y-15">
              <h3 className="font-heading font-black text-lg text-slate-800 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-secondary" />
                Weekly Available Hours Planner
              </h3>
              <p className="text-[11px] text-slate-450 font-semibold leading-relaxed">
                Toggles the days you are available to teach, and type your UTC time slots separated by semicolon.
              </p>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              {saveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200/70 rounded-2xl text-xs font-bold text-secondary flex items-center gap-2">
                  <Check className="h-4 w-4 text-secondary" />
                  Your weekly availability schedule was securely saved!
                </div>
              )}

              <div className="space-y-3.5">
                {[1, 2, 3, 4, 5, 6, 0].map((dayNum) => {
                  const dayObj = availabilities[dayNum];
                  return (
                    <div
                      key={dayNum}
                      className={`p-3 border rounded-2xl transition-all flex flex-col gap-2.5 ${
                        dayObj.enabled
                          ? 'border-secondary/25 bg-secondary-container/5'
                          : 'border-slate-200 bg-white opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={dayObj.enabled}
                            onChange={(e) =>
                                setAvailabilities({
                                  ...availabilities,
                                  [dayNum]: { ...dayObj, enabled: e.target.checked },
                                })
                            }
                            className="rounded border-slate-350 text-secondary focus:ring-secondary/50 h-4 w-4 cursor-pointer"
                          />
                          <span className="text-xs font-bold text-slate-700">{daysLabel[dayNum]}</span>
                        </label>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          {dayObj.enabled ? 'Available' : 'Unavailable'}
                        </span>
                      </div>

                      {dayObj.enabled && (
                        <div className="space-y-1">
                          <input
                            type="text"
                            required
                            placeholder="e.g. 09:00-12:00;14:00-17:00"
                            value={dayObj.slots}
                            onChange={(e) =>
                              setAvailabilities({
                                ...availabilities,
                                [dayNum]: { ...dayObj, slots: e.target.value },
                              })
                            }
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/15 font-semibold text-slate-650 bg-white"
                          />
                          <p className="text-[10px] text-slate-400">
                            Use 24h format in UTC. Standard range: HH:MM-HH:MM. Separate ranges with semicolon.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={savingSchedule}
                className="w-full py-3 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98] transition-all"
              >
                {savingSchedule ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    Saving Weekly Schedule...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Weekly Schedule Planner
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
