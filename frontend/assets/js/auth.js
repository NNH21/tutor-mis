// Authentication management for the frontend application

class AuthService {
  constructor() {
    this.currentUser = null;
    this.isAuthenticated = false;
    this.authListeners = [];
    this.init();
  }

  // Initialize authentication service
  init() {
    this.loadUserFromStorage();
    this.checkTokenExpiry();
    this.setupTokenExpiryCheck();
  }

  // Load user data from localStorage
  loadUserFromStorage() {
    try {
      const token = localStorage.getItem(CONFIG.AUTH.TOKEN_KEY);
      const userData = localStorage.getItem(CONFIG.AUTH.USER_KEY);

      if (token && userData) {
        this.currentUser = JSON.parse(userData);
        this.isAuthenticated = true;
        this.notifyAuthListeners();
      }
    } catch (error) {
      console.error('Error loading user from storage:', error);
      this.logout();
    }
  }

  // Check if token is expired
  checkTokenExpiry() {
    const token = localStorage.getItem(CONFIG.AUTH.TOKEN_KEY);
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      
      if (payload.exp < currentTime) {
        this.logout();
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error checking token expiry:', error);
      this.logout();
      return false;
    }
  }

  // Setup automatic token expiry check
  setupTokenExpiryCheck() {
    setInterval(() => {
      if (this.isAuthenticated) {
        this.checkTokenExpiry();
      }
    }, 60000); // Check every minute
  }

  // Register a new user
  async register(userData) {
    try {
      UI.showLoading();
      
      const response = await API.auth.register(userData);
      
      if (response.success) {
        // Store user data and token
        this.setUserData(response.data.user, response.data.token);
        
        UI.showToast(CONFIG.SUCCESS.REGISTRATION, 'success');
        this.notifyAuthListeners();
        
        return response.data;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Registration error:', error);
      UI.showToast(error.message || CONFIG.ERRORS.SERVER, 'error');
      throw error;
    } finally {
      UI.hideLoading();
    }
  }

  // Login user
  async login(email, password, rememberMe = false) {
    try {
      UI.showLoading();
      
      const response = await API.auth.login({ email, password, rememberMe });
      
      if (response.success) {
        // Store user data and token
        this.setUserData(response.data.user, response.data.token);
        
        UI.showToast(CONFIG.SUCCESS.LOGIN, 'success');
        this.notifyAuthListeners();
        
        return response.data;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Login error:', error);
      UI.showToast(error.message || 'Đăng nhập thất bại', 'error');
      throw error;
    } finally {
      UI.hideLoading();
    }
  }

  // Logout user
  async logout() {
    try {
      // Call logout API if authenticated
      if (this.isAuthenticated) {
        await API.auth.logout().catch(() => {
          // Ignore logout API errors
        });
      }
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Clear local data regardless of API response
      this.clearUserData();
      UI.showToast(CONFIG.SUCCESS.LOGOUT, 'info');
      this.notifyAuthListeners();
      
      // Redirect to login page if not already there
      if (!window.location.pathname.includes('login')) {
        window.location.href = CONFIG.ROUTES.LOGIN;
      }
    }
  }

  // Set user data in memory and storage
  setUserData(user, token) {
    this.currentUser = user;
    this.isAuthenticated = true;
    
    localStorage.setItem(CONFIG.AUTH.TOKEN_KEY, token);
    localStorage.setItem(CONFIG.AUTH.USER_KEY, JSON.stringify(user));
  }

  // Clear user data from memory and storage
  clearUserData() {
    this.currentUser = null;
    this.isAuthenticated = false;
    
    localStorage.removeItem(CONFIG.AUTH.TOKEN_KEY);
    localStorage.removeItem(CONFIG.AUTH.USER_KEY);
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Check if user is authenticated
  getIsAuthenticated() {
    return this.isAuthenticated && this.checkTokenExpiry();
  }

  // Check if user has specific role
  hasRole(role) {
    return this.currentUser && this.currentUser.role === role;
  }

  // Check if user has any of the specified roles
  hasAnyRole(roles) {
    return this.currentUser && roles.includes(this.currentUser.role);
  }

  // Get user token
  getToken() {
    return localStorage.getItem(CONFIG.AUTH.TOKEN_KEY);
  }

  // Refresh user profile data
  async refreshProfile() {
    try {
      if (!this.isAuthenticated) {
        throw new Error('User not authenticated');
      }

      const response = await API.auth.getProfile();
      
      if (response.success) {
        this.currentUser = response.data.user;
        localStorage.setItem(CONFIG.AUTH.USER_KEY, JSON.stringify(this.currentUser));
        this.notifyAuthListeners();
        return this.currentUser;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Error refreshing profile:', error);
      
      if (error.status === 401) {
        this.logout();
      }
      
      throw error;
    }
  }

  // Forgot password
  async forgotPassword(email) {
    try {
      UI.showLoading();
      
      const response = await API.auth.forgotPassword(email);
      
      if (response.success) {
        UI.showToast('Email khôi phục mật khẩu đã được gửi!', 'success');
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      UI.showToast(error.message || 'Không thể gửi email khôi phục', 'error');
      throw error;
    } finally {
      UI.hideLoading();
    }
  }

  // Reset password
  async resetPassword(token, password) {
    try {
      UI.showLoading();
      
      const response = await API.auth.resetPassword(token, password);
      
      if (response.success) {
        UI.showToast('Mật khẩu đã được đặt lại thành công!', 'success');
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Reset password error:', error);
      UI.showToast(error.message || 'Không thể đặt lại mật khẩu', 'error');
      throw error;
    } finally {
      UI.hideLoading();
    }
  }

  // Change password
  async changePassword(currentPassword, newPassword) {
    try {
      UI.showLoading();
      
      const response = await API.auth.changePassword({
        currentPassword,
        newPassword,
        confirmPassword: newPassword
      });
      
      if (response.success) {
        UI.showToast('Mật khẩu đã được thay đổi thành công!', 'success');
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Change password error:', error);
      UI.showToast(error.message || 'Không thể thay đổi mật khẩu', 'error');
      throw error;
    } finally {
      UI.hideLoading();
    }
  }

  // Verify email
  async verifyEmail(token) {
    try {
      UI.showLoading();
      
      const response = await API.auth.verifyEmail(token);
      
      if (response.success) {
        // Update current user if authenticated
        if (this.isAuthenticated && this.currentUser) {
          this.currentUser.isEmailVerified = true;
          localStorage.setItem(CONFIG.AUTH.USER_KEY, JSON.stringify(this.currentUser));
          this.notifyAuthListeners();
        }
        
        UI.showToast('Email đã được xác thực thành công!', 'success');
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Email verification error:', error);
      UI.showToast(error.message || 'Không thể xác thực email', 'error');
      throw error;
    } finally {
      UI.hideLoading();
    }
  }

  // Resend verification email
  async resendVerification() {
    try {
      UI.showLoading();
      
      const response = await API.auth.resendVerification();
      
      if (response.success) {
        UI.showToast('Email xác thực đã được gửi lại!', 'success');
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Resend verification error:', error);
      UI.showToast(error.message || 'Không thể gửi lại email xác thực', 'error');
      throw error;
    } finally {
      UI.hideLoading();
    }
  }

  // Add authentication event listener
  addAuthListener(callback) {
    this.authListeners.push(callback);
  }

  // Remove authentication event listener
  removeAuthListener(callback) {
    this.authListeners = this.authListeners.filter(listener => listener !== callback);
  }

  // Notify all authentication listeners
  notifyAuthListeners() {
    this.authListeners.forEach(callback => {
      try {
        callback({
          isAuthenticated: this.isAuthenticated,
          user: this.currentUser
        });
      } catch (error) {
        console.error('Error in auth listener:', error);
      }
    });
  }

  // Protect routes that require authentication
  requireAuth() {
    if (!this.getIsAuthenticated()) {
      const currentPath = window.location.pathname;
      const loginUrl = `${CONFIG.ROUTES.LOGIN}?redirect=${encodeURIComponent(currentPath)}`;
      window.location.href = loginUrl;
      return false;
    }
    return true;
  }

  // Protect routes that require specific roles
  requireRole(role) {
    if (!this.requireAuth()) {
      return false;
    }
    
    if (!this.hasRole(role)) {
      UI.showToast('Bạn không có quyền truy cập trang này', 'error');
      window.location.href = CONFIG.ROUTES.HOME;
      return false;
    }
    
    return true;
  }

  // Redirect after login based on user role and redirect parameter
  redirectAfterLogin() {
    const urlParams = new URLSearchParams(window.location.search);
    const redirectUrl = urlParams.get('redirect');
    
    if (redirectUrl) {
      window.location.href = decodeURIComponent(redirectUrl);
      return;
    }
    
    // Role-based redirect
    if (this.hasRole('admin')) {
      window.location.href = '../pages/admin.html';
    } else {
      window.location.href = '../pages/dashboard.html';
    }
  }
}

// Create global auth instance
const Auth = new AuthService();

// Make Auth available globally
if (typeof window !== 'undefined') {
  window.Auth = Auth;
}

// Export for Node.js environment (if needed)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Auth;
}