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

export const aiService = {
  // Post user message to AI tutor assistant
  async chatWithTutor(message: string, courseId?: string, history?: Array<{ role: 'user' | 'assistant'; content: string }>) {
    return apiFetch('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, courseId, history }),
    });
  },

  // Generate a professional step-by-step career path
  async generateLearningPath(targetCareer: string, currentSkillLevel = 'BEGINNER') {
    return apiFetch('/ai/learning-path', {
      method: 'POST',
      body: JSON.stringify({ targetCareer, currentSkillLevel }),
    });
  },

  // Generate instant practice multiple choice quizzes
  async generatePracticeQuiz(topic: string, level = 'MEDIUM', numQuestions = 3) {
    return apiFetch('/ai/generate-quiz', {
      method: 'POST',
      body: JSON.stringify({ topic, level, numQuestions }),
    });
  },

  // Summarize lesson content dynamically
  async summarizeLesson(lessonId: string) {
    return apiFetch('/ai/summarize-lesson', {
      method: 'POST',
      body: JSON.stringify({ lessonId }),
    });
  },

  // Fetch personalized AI course suggestions based on user profiles
  async getRecommendations() {
    return apiFetch('/ai/recommendations');
  },
};
