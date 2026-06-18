const BASE_URL = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}`;

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('dersoo_token') : null;
  
  const headers = new Headers(options.headers);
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
  
  return result.success !== undefined ? result.data : result;
}

export const chatService = {
  // Get active conversations list
  async getConversations() {
    return apiFetch('/chat/conversations');
  },

  // Create or retrieve conversation
  async createConversation(participantId: string) {
    return apiFetch('/chat/conversations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ participantId }),
    });
  },

  // Get historical messages inside a conversation
  async getMessages(conversationId: string) {
    return apiFetch(`/chat/conversations/${conversationId}/messages`);
  },

  // Upload an attachment file
  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return apiFetch('/chat/upload', {
      method: 'POST',
      body: formData,
      // Note: we don't set Content-Type header so the browser sets it automatically with the boundary token
    });
  },

  // Get in-app notifications
  async getNotifications() {
    return apiFetch('/notifications');
  },

  // Get unread notifications count
  async getUnreadCount() {
    return apiFetch('/notifications/unread-count');
  },

  // Mark notification as read
  async markAsRead(id: string) {
    return apiFetch(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  // Mark all notifications as read
  async markAllAsRead() {
    return apiFetch('/notifications/read-all', {
      method: 'POST',
    });
  },
};
