const BASE_URL = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}`;

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('dersoo_token') : null;
  
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'API request failed.');
  }
  // Standardized response wrapping: check if wrapped inside success:true or returned raw
  return result.success !== undefined ? result.data : result;
}

export const bookingsService = {
  // Create a pending booking
  async createBooking(tutorId: string, startTime: string, endTime: string) {
    return apiFetch('/bookings', {
      method: 'POST',
      body: JSON.stringify({ tutorId, startTime, endTime }),
    });
  },

  // Get current student's bookings
  async getStudentBookings() {
    return apiFetch('/bookings/student');
  },

  // Get current tutor's bookings
  async getTutorBookings() {
    return apiFetch('/bookings/tutor');
  },

  // Update booking status (e.g., APPROVED, REJECTED, CANCELLED)
  async updateBookingStatus(bookingId: string, status: string) {
    return apiFetch(`/bookings/${bookingId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Set tutor availability slots
  async setAvailability(availabilities: Array<{ dayOfWeek: number; slots: string }>) {
    return apiFetch('/bookings/availability', {
      method: 'POST',
      body: JSON.stringify({ availabilities }),
    });
  },

  // Get a specific tutor's availability slots
  async getTutorAvailability(tutorProfileId: string) {
    return apiFetch(`/bookings/availability/${tutorProfileId}`);
  },
};
