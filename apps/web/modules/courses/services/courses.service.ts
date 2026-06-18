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

export const coursesService = {
  // Get all courses (filters by search / tutorId)
  async getCourses(search?: string, tutorId?: string, publishedOnly = true) {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (tutorId) params.append('tutorId', tutorId);
    params.append('publishedOnly', String(publishedOnly));
    const result = await apiFetch(`/courses?${params.toString()}`);
    return Array.isArray(result) ? result : (result && Array.isArray((result as any).data) ? (result as any).data : []);
  },

  // Get single course (full details with modules, lessons, quizzes, resources)
  async getCourse(id: string) {
    return apiFetch(`/courses/${id}`);
  },

  // Enroll in a course (for students)
  async enrollInCourse(courseId: string) {
    return apiFetch(`/courses/${courseId}/enroll`, {
      method: 'POST',
    });
  },

  // Get student enrolled courses
  async getMyEnrollments() {
    return apiFetch('/courses/enrollments/my');
  },

  // Get student certificates list
  async getMyCertificates() {
    return apiFetch('/courses/certificates/my');
  },

  // Public certificate verification
  async verifyCertificate(credentialId: string) {
    return apiFetch(`/courses/certificates/verify/${credentialId}`);
  },

  // Toggle checkbox lesson completion progress
  async toggleLessonProgress(lessonId: string, completed: boolean) {
    return apiFetch(`/courses/lessons/${lessonId}/progress`, {
      method: 'POST',
      body: JSON.stringify({ completed }),
    });
  },

  // Submit Quiz Answers
  async submitQuiz(quizId: string, answers: number[]) {
    return apiFetch(`/courses/quizzes/${quizId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },

  // Submit Assignment Response
  async submitAssignment(assignmentId: string, submissionText: string, fileUrl?: string) {
    return apiFetch(`/courses/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ submissionText, fileUrl }),
    });
  },

  // Create Course Profile (Tutor panel)
  async createCourse(data: { title: string; description: string; price: number; type: string; imageUrl?: string }) {
    return apiFetch('/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Update Course (Tutor panel)
  async updateCourse(id: string, data: { title?: string; description?: string; price?: number; type?: string; imageUrl?: string; isPublished?: boolean }) {
    return apiFetch(`/courses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  // Delete Course (Tutor panel)
  async deleteCourse(id: string) {
    return apiFetch(`/courses/${id}`, {
      method: 'DELETE',
    });
  },

  // Add Chapter to Course
  async createChapter(courseId: string, title: string, sortOrder?: number) {
    return apiFetch(`/courses/${courseId}/chapters`, {
      method: 'POST',
      body: JSON.stringify({ title, sortOrder }),
    });
  },

  // Add Lesson to Chapter
  async createLesson(chapterId: string, title: string, videoUrl?: string, content?: string, sortOrder?: number) {
    return apiFetch(`/courses/chapters/${chapterId}/lessons`, {
      method: 'POST',
      body: JSON.stringify({ title, videoUrl, content, sortOrder }),
    });
  },

  // Grade Assignment
  async gradeAssignment(submissionId: string, score: number, feedback?: string) {
    return apiFetch(`/courses/assignments/submissions/${submissionId}/grade`, {
      method: 'POST',
      body: JSON.stringify({ score, feedback }),
    });
  },

  // Update Chapter
  async updateChapter(chapterId: string, title?: string, sortOrder?: number) {
    return apiFetch(`/courses/chapters/${chapterId}`, {
      method: 'PATCH',
      body: JSON.stringify({ title, sortOrder }),
    });
  },

  // Delete Chapter
  async deleteChapter(chapterId: string) {
    return apiFetch(`/courses/chapters/${chapterId}`, {
      method: 'DELETE',
    });
  },

  // Update Lesson
  async updateLesson(lessonId: string, data: { title?: string; videoUrl?: string; content?: string; sortOrder?: number }) {
    return apiFetch(`/courses/lessons/${lessonId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  // Delete Lesson
  async deleteLesson(lessonId: string) {
    return apiFetch(`/courses/lessons/${lessonId}`, {
      method: 'DELETE',
    });
  },

  // Add Resource to Lesson
  async createResource(lessonId: string, data: { title: string; fileUrl: string; fileSize?: string }) {
    return apiFetch(`/courses/lessons/${lessonId}/resources`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Delete Resource
  async deleteResource(resourceId: string) {
    return apiFetch(`/courses/resources/${resourceId}`, {
      method: 'DELETE',
    });
  },

  // Add Quiz to Course
  async createQuiz(courseId: string, data: { title: string; description?: string; questions?: any[] }) {
    return apiFetch(`/courses/${courseId}/quizzes`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Delete Quiz
  async deleteQuiz(quizId: string) {
    return apiFetch(`/courses/quizzes/${quizId}`, {
      method: 'DELETE',
    });
  },

  // Add Assignment to Course
  async createAssignment(courseId: string, data: { title: string; description: string; instructions?: string; maxScore?: number }) {
    return apiFetch(`/courses/${courseId}/assignments`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Delete Assignment
  async deleteAssignment(assignmentId: string) {
    return apiFetch(`/courses/assignments/${assignmentId}`, {
      method: 'DELETE',
    });
  },
};

