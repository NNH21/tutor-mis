// API service for handling HTTP requests to the backend

class APIService {
  constructor() {
    this.baseURL = CONFIG.API.BASE_URL;
    this.timeout = CONFIG.API.TIMEOUT;
    this.retryAttempts = CONFIG.API.RETRY_ATTEMPTS;
    this.retryDelay = CONFIG.API.RETRY_DELAY;
  }

  // Get authentication token from localStorage
  getAuthToken() {
    return localStorage.getItem(CONFIG.AUTH.TOKEN_KEY);
  }

  // Get default headers for requests
  getDefaultHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };

    const token = this.getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  // Handle response and check for errors
  async handleResponse(response) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new APIError(error.message || 'Request failed', response.status, error);
    }
    return response.json();
  }

  // Make HTTP request with retry logic
  async makeRequest(url, options = {}, retryCount = 0) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseURL}${url}`, {
        ...options,
        headers: {
          ...this.getDefaultHeaders(),
          ...options.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return await this.handleResponse(response);
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new APIError(CONFIG.ERRORS.TIMEOUT, 408);
      }

      // Retry logic for network errors
      if (retryCount < this.retryAttempts && this.shouldRetry(error)) {
        await this.delay(this.retryDelay * (retryCount + 1));
        return this.makeRequest(url, options, retryCount + 1);
      }

      // Handle authentication errors
      if (error.status === 401) {
        this.handleAuthError();
        throw new APIError(CONFIG.ERRORS.UNAUTHORIZED, 401);
      }

      throw error;
    }
  }

  // Check if request should be retried
  shouldRetry(error) {
    return (
      error.status >= 500 || // Server errors
      error.name === 'NetworkError' ||
      error.message.includes('fetch')
    );
  }

  // Delay function for retry logic
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Handle authentication errors
  handleAuthError() {
    localStorage.removeItem(CONFIG.AUTH.TOKEN_KEY);
    localStorage.removeItem(CONFIG.AUTH.USER_KEY);
    
    // Redirect to login if not already there
    if (!window.location.pathname.includes('login')) {
      window.location.href = CONFIG.ROUTES.LOGIN;
    }
  }

  // HTTP Methods
  async get(url, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const fullUrl = queryString ? `${url}?${queryString}` : url;
    return this.makeRequest(fullUrl, { method: 'GET' });
  }

  async post(url, data = {}) {
    return this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put(url, data = {}) {
    return this.makeRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async patch(url, data = {}) {
    return this.makeRequest(url, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete(url) {
    return this.makeRequest(url, { method: 'DELETE' });
  }

  // Upload file with progress tracking
  async uploadFile(url, file, onProgress = null) {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();

      // Track upload progress
      if (onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 100;
            onProgress(percentComplete);
          }
        });
      }

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(JSON.parse(xhr.responseText));
        } else {
          reject(new APIError('Upload failed', xhr.status));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new APIError('Upload failed', 0));
      });

      const token = this.getAuthToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.open('POST', `${this.baseURL}${url}`);
      xhr.send(formData);
    });
  }
}

// Custom API Error class
class APIError extends Error {
  constructor(message, status, details = {}) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.details = details;
  }
}

// API endpoints organized by feature
const API = {
  // Authentication endpoints
  auth: {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    logout: () => api.post('/auth/logout'),
    getProfile: () => api.get('/auth/profile'),
    forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
    resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
    verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
    resendVerification: () => api.post('/auth/resend-verification'),
    changePassword: (data) => api.post('/auth/change-password', data),
  },

  // User endpoints
  users: {
    getProfile: (userId) => api.get(`/users/${userId}`),
    updateProfile: (userId, data) => api.put(`/users/${userId}`, data),
    uploadAvatar: (userId, file, onProgress) => api.uploadFile(`/users/${userId}/avatar`, file, onProgress),
    deleteAccount: (userId) => api.delete(`/users/${userId}`),
    getBookings: (userId, params) => api.get(`/users/${userId}/bookings`, params),
    getReviews: (userId, params) => api.get(`/users/${userId}/reviews`, params),
  },

  // Tutor endpoints
  tutors: {
    getAll: (params) => api.get('/tutors', params),
    getById: (tutorId) => api.get(`/tutors/${tutorId}`),
    create: (data) => api.post('/tutors', data),
    update: (tutorId, data) => api.put(`/tutors/${tutorId}`, data),
    delete: (tutorId) => api.delete(`/tutors/${tutorId}`),
    search: (params) => api.get('/tutors/search', params),
    getBySubject: (subjectId, params) => api.get(`/tutors/subject/${subjectId}`, params),
    getReviews: (tutorId, params) => api.get(`/tutors/${tutorId}/reviews`, params),
    getAvailability: (tutorId, date) => api.get(`/tutors/${tutorId}/availability`, { date }),
    updateAvailability: (tutorId, availability) => api.put(`/tutors/${tutorId}/availability`, availability),
    uploadDocument: (tutorId, file, type, onProgress) => api.uploadFile(`/tutors/${tutorId}/documents`, file, onProgress),
  },

  // Subject endpoints
  subjects: {
    getAll: (params) => api.get('/subjects', params),
    getById: (subjectId) => api.get(`/subjects/${subjectId}`),
    getPopular: (limit) => api.get('/subjects/popular', { limit }),
    getByCategory: (category) => api.get(`/subjects/category/${category}`),
    search: (query) => api.get('/subjects/search', { q: query }),
  },

  // Booking endpoints
  bookings: {
    getAll: (params) => api.get('/bookings', params),
    getById: (bookingId) => api.get(`/bookings/${bookingId}`),
    create: (data) => api.post('/bookings', data),
    update: (bookingId, data) => api.put(`/bookings/${bookingId}`, data),
    cancel: (bookingId, reason) => api.post(`/bookings/${bookingId}/cancel`, { reason }),
    confirm: (bookingId) => api.post(`/bookings/${bookingId}/confirm`),
    complete: (bookingId, sessionReport) => api.post(`/bookings/${bookingId}/complete`, sessionReport),
    getUserBookings: (params) => api.get('/bookings/user', params),
    getTutorBookings: (params) => api.get('/bookings/tutor', params),
  },

  // Review endpoints
  reviews: {
    getAll: (params) => api.get('/reviews', params),
    getById: (reviewId) => api.get(`/reviews/${reviewId}`),
    create: (data) => api.post('/reviews', data),
    update: (reviewId, data) => api.put(`/reviews/${reviewId}`, data),
    delete: (reviewId) => api.delete(`/reviews/${reviewId}`),
    addHelpfulVote: (reviewId, vote) => api.post(`/reviews/${reviewId}/helpful`, { vote }),
    respondToReview: (reviewId, response) => api.post(`/reviews/${reviewId}/respond`, response),
  },

  // Payment endpoints
  payments: {
    getAll: (params) => api.get('/payments', params),
    getById: (paymentId) => api.get(`/payments/${paymentId}`),
    create: (data) => api.post('/payments', data),
    processRefund: (paymentId, data) => api.post(`/payments/${paymentId}/refund`, data),
    getInvoice: (paymentId) => api.get(`/payments/${paymentId}/invoice`),
    getUserPayments: (params) => api.get('/payments/user', params),
  },

  // Admin endpoints (if user has admin role)
  admin: {
    getDashboard: () => api.get('/admin/dashboard'),
    getUsers: (params) => api.get('/admin/users', params),
    getTutors: (params) => api.get('/admin/tutors', params),
    approvetutor: (tutorId) => api.post(`/admin/tutors/${tutorId}/approve`),
    rejectTutor: (tutorId, reason) => api.post(`/admin/tutors/${tutorId}/reject`, { reason }),
    suspendUser: (userId, reason) => api.post(`/admin/users/${userId}/suspend`, { reason }),
    getReports: (params) => api.get('/admin/reports', params),
    getAnalytics: (params) => api.get('/admin/analytics', params),
  },

  // Utility endpoints
  utils: {
    uploadImage: (file, onProgress) => api.uploadFile('/upload/image', file, onProgress),
    uploadDocument: (file, onProgress) => api.uploadFile('/upload/document', file, onProgress),
    getStats: () => api.get('/stats'),
    sendContactMessage: (data) => api.post('/contact', data),
    subscribe: (email) => api.post('/newsletter/subscribe', { email }),
  }
};

// Create global API instance
const api = new APIService();

// Make API available globally
if (typeof window !== 'undefined') {
  window.API = API;
  window.api = api;
  window.APIError = APIError;
}

// Export for Node.js environment (if needed)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { API, api, APIError, APIService };
}