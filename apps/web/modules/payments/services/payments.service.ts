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
  if (!response.ok || !result.success) {
    throw new Error(result.message || 'API request failed.');
  }
  return result.data;
}

export const paymentsService = {
  // Initiates payment intent for course purchase
  async checkoutCourse(courseId: string) {
    return apiFetch('/payments/checkout/course', {
      method: 'POST',
      body: JSON.stringify({ courseId }),
    });
  },

  // Initiates payment intent for tutor booking session
  async checkoutBooking(bookingId: string) {
    return apiFetch('/payments/checkout/booking', {
      method: 'POST',
      body: JSON.stringify({ bookingId }),
    });
  },

  // Initiates payment intent or creates subscription for tutors
  async checkoutSubscription(planType: 'FREE' | 'PRO_TUTOR' | 'ENTERPRISE') {
    return apiFetch('/payments/checkout/subscription', {
      method: 'POST',
      body: JSON.stringify({ planType }),
    });
  },

  // Confirm/simulate payment intent completion
  async confirmPayment(stripePaymentIntentId: string) {
    return apiFetch(`/payments/confirm/${stripePaymentIntentId}`, {
      method: 'POST',
    });
  },

  // Get authenticated user's transaction history
  async getTransactions() {
    return apiFetch('/payments/transactions');
  },

  // Get authenticated user's billing invoices
  async getInvoices() {
    return apiFetch('/payments/invoices');
  },

  // Get tutor earnings and analytics metrics
  async getTutorAnalytics() {
    return apiFetch('/payments/analytics/tutor');
  },
};
