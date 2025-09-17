// UI utility functions and components

class UIService {
  constructor() {
    this.loadingElement = null;
    this.toastContainer = null;
    this.init();
  }

  // Initialize UI service
  init() {
    this.setupToastContainer();
    this.setupLoadingSpinner();
    this.setupEventListeners();
  }

  // Setup toast notification container
  setupToastContainer() {
    this.toastContainer = document.getElementById('toast-container');
    if (!this.toastContainer) {
      this.toastContainer = document.createElement('div');
      this.toastContainer.id = 'toast-container';
      this.toastContainer.className = 'toast-container';
      document.body.appendChild(this.toastContainer);
    }
  }

  // Setup loading spinner
  setupLoadingSpinner() {
    this.loadingElement = document.getElementById('loading-spinner');
    if (!this.loadingElement) {
      this.loadingElement = document.createElement('div');
      this.loadingElement.id = 'loading-spinner';
      this.loadingElement.className = 'loading-spinner hidden';
      this.loadingElement.innerHTML = '<div class="spinner"></div>';
      document.body.appendChild(this.loadingElement);
    }
  }

  // Setup global event listeners
  setupEventListeners() {
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
      const dropdowns = document.querySelectorAll('.dropdown.active');
      dropdowns.forEach(dropdown => {
        if (!dropdown.contains(e.target)) {
          dropdown.classList.remove('active');
        }
      });
    });

    // Handle form submissions
    document.addEventListener('submit', this.handleFormSubmit.bind(this));

    // Handle ESC key to close modals/dropdowns
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeAllOverlays();
      }
    });
  }

  // Show loading spinner
  showLoading() {
    if (this.loadingElement) {
      this.loadingElement.classList.remove('hidden');
    }
  }

  // Hide loading spinner
  hideLoading() {
    if (this.loadingElement) {
      this.loadingElement.classList.add('hidden');
    }
  }

  // Show toast notification
  showToast(message, type = 'info', duration = CONFIG.UI.TOAST_DURATION) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-icon">
        <i class="fas ${this.getToastIcon(type)}"></i>
      </div>
      <div class="toast-content">
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    `;

    this.toastContainer.appendChild(toast);

    // Auto remove after duration
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, duration);

    return toast;
  }

  // Get icon for toast type
  getToastIcon(type) {
    const icons = {
      success: 'fa-check-circle',
      error: 'fa-exclamation-circle',
      warning: 'fa-exclamation-triangle',
      info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
  }

  // Show confirmation dialog
  showConfirmDialog(message, title = 'Xác nhận') {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="modal">
          <div class="modal-header">
            <h3 class="modal-title">${title}</h3>
          </div>
          <div class="modal-body">
            <p>${message}</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" data-action="cancel">Hủy</button>
            <button class="btn btn-primary" data-action="confirm">Xác nhận</button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      modal.addEventListener('click', (e) => {
        const action = e.target.dataset.action;
        if (action === 'confirm') {
          modal.remove();
          resolve(true);
        } else if (action === 'cancel' || e.target === modal) {
          modal.remove();
          resolve(false);
        }
      });
    });
  }

  // Update page title
  updatePageTitle(title) {
    document.title = title ? `${title} - ${CONFIG.APP.NAME}` : CONFIG.APP.NAME;
  }

  // Update navigation active state
  updateNavigation(currentPath) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === currentPath) {
        link.classList.add('active');
      }
    });
  }

  // Update user interface based on authentication state
  updateAuthUI(authData) {
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');
    const userAvatar = document.getElementById('user-avatar');
    const userName = document.getElementById('user-name');

    if (authData.isAuthenticated && authData.user) {
      // Show user menu, hide auth buttons
      if (authButtons) authButtons.classList.add('hidden');
      if (userMenu) userMenu.classList.remove('hidden');

      // Update user info
      if (userAvatar && authData.user.avatar) {
        userAvatar.src = authData.user.avatar;
      }
      if (userName) {
        userName.textContent = authData.user.fullName || authData.user.email;
      }

      // Update navigation based on role
      this.updateNavigationForRole(authData.user.role);
    } else {
      // Show auth buttons, hide user menu
      if (authButtons) authButtons.classList.remove('hidden');
      if (userMenu) userMenu.classList.add('hidden');
    }
  }

  // Update navigation based on user role
  updateNavigationForRole(role) {
    const adminLinks = document.querySelectorAll('.nav-link[data-role="admin"]');
    const tutorLinks = document.querySelectorAll('.nav-link[data-role="tutor"]');

    // Show/hide role-specific navigation items
    adminLinks.forEach(link => {
      link.style.display = role === 'admin' ? 'block' : 'none';
    });

    tutorLinks.forEach(link => {
      link.style.display = role === 'tutor' ? 'block' : 'none';
    });
  }

  // Handle form submission with loading and error handling
  async handleFormSubmit(e) {
    const form = e.target;
    if (!form.classList.contains('ajax-form')) return;

    e.preventDefault();
    
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.textContent : '';
    
    try {
      // Show loading state
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang xử lý...';
      }

      // Clear previous errors
      this.clearFormErrors(form);

      // Get form data
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      // Validate form
      const isValid = this.validateForm(form);
      if (!isValid) {
        throw new Error('Vui lòng kiểm tra lại thông tin');
      }

      // Submit form (this would be handled by specific page scripts)
      const event = new CustomEvent('formSubmit', { detail: { form, data } });
      form.dispatchEvent(event);

    } catch (error) {
      this.showToast(error.message, 'error');
    } finally {
      // Restore button state
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  }

  // Validate form inputs
  validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');

    inputs.forEach(input => {
      if (!this.validateInput(input)) {
        isValid = false;
      }
    });

    return isValid;
  }

  // Validate individual input
  validateInput(input) {
    const value = input.value.trim();
    const type = input.type;
    let isValid = true;
    let errorMessage = '';

    // Required validation
    if (input.hasAttribute('required') && !value) {
      isValid = false;
      errorMessage = 'Trường này là bắt buộc';
    }

    // Type-specific validation
    if (isValid && value) {
      switch (type) {
        case 'email':
          if (!CONFIG.VALIDATION.EMAIL_PATTERN.test(value)) {
            isValid = false;
            errorMessage = 'Email không hợp lệ';
          }
          break;
        case 'tel':
          if (!CONFIG.VALIDATION.PHONE_PATTERN.test(value)) {
            isValid = false;
            errorMessage = 'Số điện thoại không hợp lệ';
          }
          break;
        case 'password':
          if (value.length < CONFIG.VALIDATION.PASSWORD_MIN_LENGTH) {
            isValid = false;
            errorMessage = `Mật khẩu phải có ít nhất ${CONFIG.VALIDATION.PASSWORD_MIN_LENGTH} ký tự`;
          }
          break;
      }
    }

    // Min/max length validation
    if (isValid && value) {
      const minLength = input.getAttribute('minlength');
      const maxLength = input.getAttribute('maxlength');
      
      if (minLength && value.length < parseInt(minLength)) {
        isValid = false;
        errorMessage = `Tối thiểu ${minLength} ký tự`;
      }
      
      if (maxLength && value.length > parseInt(maxLength)) {
        isValid = false;
        errorMessage = `Tối đa ${maxLength} ký tự`;
      }
    }

    // Update UI
    this.updateInputValidation(input, isValid, errorMessage);
    
    return isValid;
  }

  // Update input validation UI
  updateInputValidation(input, isValid, errorMessage) {
    const formGroup = input.closest('.form-group') || input.parentElement;
    const errorElement = formGroup.querySelector('.form-error');

    // Remove existing error classes
    input.classList.remove('error');
    if (errorElement) {
      errorElement.remove();
    }

    if (!isValid) {
      // Add error class
      input.classList.add('error');
      
      // Create error message
      const error = document.createElement('div');
      error.className = 'form-error';
      error.textContent = errorMessage;
      formGroup.appendChild(error);
    }
  }

  // Clear all form errors
  clearFormErrors(form) {
    const errorElements = form.querySelectorAll('.form-error');
    const errorInputs = form.querySelectorAll('.error');
    
    errorElements.forEach(el => el.remove());
    errorInputs.forEach(input => input.classList.remove('error'));
  }

  // Setup dropdown toggle functionality
  setupDropdowns() {
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    
    dropdownToggles.forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdown = toggle.closest('.dropdown');
        
        // Close other dropdowns
        document.querySelectorAll('.dropdown.active').forEach(other => {
          if (other !== dropdown) {
            other.classList.remove('active');
          }
        });
        
        // Toggle current dropdown
        dropdown.classList.toggle('active');
      });
    });
  }

  // Setup mobile menu toggle
  setupMobileMenu() {
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (mobileToggle && navMenu) {
      mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
      });
    }
  }

  // Close all overlays (modals, dropdowns, etc.)
  closeAllOverlays() {
    // Close dropdowns
    document.querySelectorAll('.dropdown.active').forEach(dropdown => {
      dropdown.classList.remove('active');
    });
    
    // Close mobile menu
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    if (mobileToggle && navMenu) {
      mobileToggle.classList.remove('active');
      navMenu.classList.remove('active');
    }
    
    // Close modals
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      modal.remove();
    });
  }

  // Scroll to element smoothly
  scrollToElement(element, offset = 0) {
    const targetElement = typeof element === 'string' ? document.querySelector(element) : element;
    if (targetElement) {
      const targetPosition = targetElement.offsetTop - offset;
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  }

  // Format currency (VND)
  formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  }

  // Format date
  formatDate(date, options = {}) {
    const defaultOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...options
    };
    
    return new Intl.DateTimeFormat('vi-VN', defaultOptions).format(new Date(date));
  }

  // Format time
  formatTime(date) {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  }

  // Debounce function
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Throttle function
  throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
}

// Create global UI instance
const UI = new UIService();

// Make UI available globally
if (typeof window !== 'undefined') {
  window.UI = UI;
}

// Export for Node.js environment (if needed)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UI;
}