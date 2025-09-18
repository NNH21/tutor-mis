// Configuration settings for the TutorMis frontend application

const CONFIG = {
  // API Configuration
  API: {
    BASE_URL: 'http://localhost:5001/api',
    TIMEOUT: 10000, // 10 seconds
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000 // 1 second
  },
  
  // Authentication
  AUTH: {
    TOKEN_KEY: 'tutormis_token',
    USER_KEY: 'tutormis_user',
    TOKEN_EXPIRY_BUFFER: 5 * 60 * 1000, // 5 minutes before actual expiry
    REFRESH_TOKEN_KEY: 'tutormis_refresh_token'
  },
  
  // Application Settings
  APP: {
    NAME: 'TutorMis',
    VERSION: '1.0.0',
    DESCRIPTION: 'Trung tâm kết nối gia sư',
    SUPPORT_EMAIL: 'support@tutormis.com',
    CONTACT_PHONE: '+84 123 456 789'
  },
  
  // UI Settings
  UI: {
    TOAST_DURATION: 5000, // 5 seconds
    LOADING_DELAY: 500, // Show loading spinner after 500ms
    DEBOUNCE_DELAY: 300, // For search inputs
    ANIMATION_DURATION: 250 // CSS transition duration
  },
  
  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    MAX_PAGE_SIZE: 100,
    TUTORS_PER_PAGE: 12,
    REVIEWS_PER_PAGE: 5
  },
  
  // File Upload
  UPLOAD: {
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'],
    ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    MAX_FILES: 5
  },
  
  // Validation Rules
  VALIDATION: {
    PASSWORD_MIN_LENGTH: 6,
    PHONE_PATTERN: /^[0-9]{10,11}$/,
    EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    NAME_MIN_LENGTH: 2,
    NAME_MAX_LENGTH: 100,
    BIO_MAX_LENGTH: 1000,
    REVIEW_MIN_LENGTH: 10,
    REVIEW_MAX_LENGTH: 1000
  },
  
  // Search & Filters
  SEARCH: {
    MIN_QUERY_LENGTH: 2,
    DEBOUNCE_DELAY: 500,
    MAX_SUGGESTIONS: 10,
    RADIUS_OPTIONS: [5, 10, 15, 20, 30, 50], // kilometers
    PRICE_RANGE: {
      MIN: 50000,
      MAX: 2000000,
      STEP: 50000
    }
  },
  
  // Booking Settings
  BOOKING: {
    MIN_DURATION: 30, // minutes
    MAX_DURATION: 480, // 8 hours
    DURATION_STEP: 30, // 30-minute increments
    ADVANCE_BOOKING_DAYS: 30, // Can book up to 30 days in advance
    CANCELLATION_HOURS: 2, // Must cancel at least 2 hours before
    TIME_SLOTS: {
      START: '06:00',
      END: '23:00',
      STEP: 30 // 30-minute slots
    }
  },
  
  // Rating System
  RATING: {
    MIN: 1,
    MAX: 5,
    PRECISION: 1, // Allow half stars: 0.5
    REQUIRED_REVIEWS_FOR_AVERAGE: 3
  },
  
  // Cache Settings
  CACHE: {
    SUBJECTS_TTL: 24 * 60 * 60 * 1000, // 24 hours
    USER_PROFILE_TTL: 15 * 60 * 1000, // 15 minutes
    SEARCH_RESULTS_TTL: 5 * 60 * 1000, // 5 minutes
    MAX_CACHE_SIZE: 100 // Maximum number of cached items
  },
  
  // Map Integration (if using Google Maps)
  MAP: {
    DEFAULT_CENTER: {
      lat: 10.762622, // Ho Chi Minh City
      lng: 106.660172
    },
    DEFAULT_ZOOM: 12,
    SEARCH_RADIUS: 50, // kilometers
    MARKER_CLUSTER_OPTIONS: {
      gridSize: 60,
      maxZoom: 15
    }
  },
  
  // Payment Configuration
  PAYMENT: {
    SUPPORTED_METHODS: ['vnpay', 'momo', 'bank_transfer'],
    CURRENCY: 'VND',
    PLATFORM_FEE_PERCENTAGE: 10, // 10% platform fee
    REFUND_POLICY: {
      FULL_REFUND_HOURS: 24,
      PARTIAL_REFUND_HOURS: 2,
      PARTIAL_REFUND_PERCENTAGE: 50
    }
  },
  
  // Social Features
  SOCIAL: {
    FACEBOOK_APP_ID: '', // Add when available
    GOOGLE_CLIENT_ID: '', // Add when available
    SHARE_URLS: {
      FACEBOOK: 'https://www.facebook.com/sharer/sharer.php?u=',
      TWITTER: 'https://twitter.com/intent/tweet?url=',
      LINKEDIN: 'https://www.linkedin.com/sharing/share-offsite/?url='
    }
  },
  
  // Environment Detection
  ENVIRONMENT: {
    IS_DEVELOPMENT: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1',
    IS_PRODUCTION: window.location.hostname.includes('tutormis.com'),
    IS_STAGING: window.location.hostname.includes('staging')
  },
  
  // Feature Flags
  FEATURES: {
    ENABLE_NOTIFICATIONS: true,
    ENABLE_CHAT: false, // Will be implemented later
    ENABLE_VIDEO_CALL: false, // Will be implemented later
    ENABLE_DARK_MODE: true,
    ENABLE_PWA: false, // Progressive Web App features
    ENABLE_ANALYTICS: false // Google Analytics
  },
  
  // Error Messages
  ERRORS: {
    NETWORK: 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối internet.',
    SERVER: 'Có lỗi xảy ra từ phía server. Vui lòng thử lại sau.',
    VALIDATION: 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.',
    UNAUTHORIZED: 'Bạn không có quyền truy cập. Vui lòng đăng nhập lại.',
    NOT_FOUND: 'Không tìm thấy tài nguyên được yêu cầu.',
    TIMEOUT: 'Yêu cầu mất quá nhiều thời gian. Vui lòng thử lại.',
    UPLOAD: 'Lỗi tải file. Vui lòng kiểm tra định dạng và kích thước file.'
  },
  
  // Success Messages
  SUCCESS: {
    REGISTRATION: 'Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.',
    LOGIN: 'Đăng nhập thành công!',
    LOGOUT: 'Đăng xuất thành công!',
    PROFILE_UPDATE: 'Cập nhật hồ sơ thành công!',
    BOOKING_CREATED: 'Đặt lịch học thành công!',
    PAYMENT_SUCCESS: 'Thanh toán thành công!',
    REVIEW_SUBMITTED: 'Đánh giá đã được gửi thành công!'
  },
  
  // Routes Configuration
  ROUTES: {
    HOME: '/',
    LOGIN: '/pages/login.html',
    REGISTER: '/pages/register.html',
    PROFILE: '/pages/profile.html',
    DASHBOARD: '/pages/dashboard.html',
    ADMIN: '/pages/admin.html',
    FIND_TUTORS: '/pages/find-tutors.html',
    TUTOR_DETAIL: '/pages/tutor-detail.html',
    BECOME_TUTOR: '/pages/become-tutor.html',
    BOOKINGS: '/pages/bookings.html',
    PAYMENT: '/pages/payment.html',
    ABOUT: '/pages/about.html',
    CONTACT: '/pages/contact.html',
    HELP: '/pages/help.html',
    TERMS: '/pages/terms.html',
    PRIVACY: '/pages/privacy.html'
  }
};

// Freeze the configuration to prevent modifications
Object.freeze(CONFIG);

// Make CONFIG available globally
if (typeof window !== 'undefined') {
  window.CONFIG = CONFIG;
}

// Export for Node.js environment (if needed)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}