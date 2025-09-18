import axios from 'axios';

// Get API base URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Enable sending cookies with requests
});

// Request interceptor for adding auth token if available
api.interceptors.request.use(
  (config) => {
    // Add auth token from localStorage if available
    const token = localStorage.getItem('campuswell-auth-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common HTTP errors
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear auth token and redirect to login
          localStorage.removeItem('campuswell-auth-token');
          // You can add navigation logic here if needed
          console.warn('Authentication expired. Please log in again.');
          break;
        case 403:
          console.warn('Access forbidden. You do not have permission.');
          break;
        case 404:
          console.warn('Resource not found.');
          break;
        case 500:
          console.error('Server error. Please try again later.');
          break;
        default:
          console.error(`HTTP Error: ${error.response.status}`);
      }
    } else if (error.request) {
      // Network error
      console.error('Network error. Please check your connection.');
    } else {
      console.error('Request error:', error.message);
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  register: (userData) => api.post('/api/auth/register', userData),
  login: (credentials) => api.post('/api/auth/login', credentials),
  logout: () => api.post('/api/auth/logout'),
  getProfile: () => api.get('/api/auth/profile'),
  updateProfile: (userData) => api.put('/api/auth/profile', userData),
  resetPassword: (email) => api.post('/api/auth/reset-password', { email }),
  verifyResetToken: (token, newPassword) => 
    api.post('/api/auth/verify-reset', { token, newPassword }),
};

export const moodAPI = {
  submitMoodCheckIn: (moodData) => api.post('/api/mood/checkin', moodData),
  getMoodHistory: (params) => api.get('/api/mood/history', { params }),
  getMoodAnalytics: (params) => api.get('/api/mood/analytics', { params }),
  updateMoodEntry: (entryId, moodData) => api.put(`/api/mood/${entryId}`, moodData),
  deleteMoodEntry: (entryId) => api.delete(`/api/mood/${entryId}`),
};

export const appointmentAPI = {
  getAvailableSlots: (params) => api.get('/api/appointments/slots', { params }),
  bookAppointment: (appointmentData) => api.post('/api/appointments/book', appointmentData),
  getAppointments: (params) => api.get('/api/appointments', { params }),
  cancelAppointment: (appointmentId) => api.delete(`/api/appointments/${appointmentId}`),
  rescheduleAppointment: (appointmentId, newDateTime) => 
    api.put(`/api/appointments/${appointmentId}/reschedule`, { newDateTime }),
};

export const resourceAPI = {
  getResources: (params) => api.get('/api/resources', { params }),
  getResourceById: (resourceId) => api.get(`/api/resources/${resourceId}`),
  getResourcesByCategory: (category, params) => api.get(`/api/resources/category/${category}`, { params }),
  getFeaturedResources: (params) => api.get('/api/resources/featured', { params }),
  getPopularResources: (params) => api.get('/api/resources/popular', { params }),
  searchResources: (searchQuery, params) => api.get('/api/resources', { params: { search: searchQuery, ...params } }),
  markResourceAsViewed: (resourceId) => api.post(`/api/resources/${resourceId}/view`),
};

export const forumAPI = {
  // Traditional forum endpoints (kept for backward compatibility)
  getPosts: (params) => api.get('/api/forum/posts', { params }),
  createPost: (postData) => api.post('/api/forum/posts', postData),
  getPostById: (postId) => api.get(`/api/forum/posts/${postId}`),
  updatePost: (postId, postData) => api.put(`/api/forum/posts/${postId}`, postData),
  deletePost: (postId) => api.delete(`/api/forum/posts/${postId}`),
  addComment: (postId, commentData) => api.post(`/api/forum/posts/${postId}/comments`, commentData),
  likePost: (postId) => api.post(`/api/forum/posts/${postId}/like`),
  reportPost: (postId, reason) => api.post(`/api/forum/posts/${postId}/report`, { reason }),
  
  // New forum-chat integration endpoints
  getCategories: () => api.get('/api/forum/categories'),
  joinDiscussion: (categoryId, sessionData) => api.post(`/api/forum/join/${categoryId}`, sessionData),
  getRoomMessages: (roomId, params) => api.get(`/api/forum/rooms/${roomId}/messages`, { params }),
  getTraditionalCategories: () => api.get('/api/v1/forum/categories'), // Traditional controller endpoint
  joinTraditionalDiscussion: (categoryId, sessionData) => api.post(`/api/v1/forum/join/${categoryId}`, sessionData),
};

export const crisisAPI = {
  getHotlines: () => api.get('/api/crisis/hotlines'),
  getResources: (params) => api.get('/api/crisis/resources', { params }),
  submitReport: (reportData) => api.post('/api/crisis/report', reportData),
  getSafetyPlan: () => api.get('/api/crisis/safety-plan'),
  updateSafetyPlan: (planData) => api.put('/api/crisis/safety-plan', planData),
};

export const analyticsAPI = {
  getDashboardData: (params) => api.get('/api/analytics/dashboard', { params }),
  getUserInsights: (params) => api.get('/api/analytics/insights', { params }),
  getWellnessScore: () => api.get('/api/analytics/wellness-score'),
  getUsageStats: (params) => api.get('/api/analytics/usage', { params }),
};

export const chatAPI = {
  getRooms: () => api.get('/api/chat/rooms'),
  getRoomMessages: (roomId, params) => api.get(`/api/chat/rooms/${roomId}/messages`, { params }),
  sendMessage: (messageData) => api.post('/api/chat/messages', messageData),
  reportMessage: (messageId, reportData) => api.post(`/api/chat/messages/${messageId}/report`, reportData),
  generateNickname: () => api.get('/api/chat/nickname/generate'),
  
  // Forum-specific chat endpoints
  sendForumMessage: (messageData) => api.post('/api/chat/forum/messages', messageData),
};

export const qrAPI = {
  generateQR: (qrData) => api.post('/api/qr/generate', qrData),
  validateQR: (token) => api.get(`/api/qr/validate/${token}`),
};

// Health check endpoint
export const healthCheck = () => api.get('/health');

// Default export
export default api;