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

export const analyticsService = {
  // Get student dashboard learning analytics
  async getStudentAnalytics() {
    return apiFetch('/analytics/student');
  },

  // Get tutor earnings & monetization performance analytics
  async getTutorAnalytics() {
    return apiFetch('/analytics/tutor');
  },

  // Get admin enterprise moderation & global systems analytics
  async getAdminAnalytics() {
    return apiFetch('/analytics/admin');
  },
};
