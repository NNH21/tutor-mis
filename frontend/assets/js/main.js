// Main JavaScript file for the TutorMis application

class TutorMisApp {
  constructor() {
    this.currentPage = null;
    this.isInitialized = false;
    this.init();
  }

  // Initialize the application
  async init() {
    try {
      // Wait for DOM to be ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.init());
        return;
      }

      // Setup event listeners
      this.setupEventListeners();
      
      // Initialize UI components
      this.initializeUI();
      
      // Setup authentication listener
      this.setupAuthListener();
      
      // Initialize page-specific functionality
      this.initializePage();
      
      // Load initial data
      await this.loadInitialData();
      
      this.isInitialized = true;
      console.log('TutorMis app initialized successfully');
      
    } catch (error) {
      console.error('Failed to initialize TutorMis app:', error);
      UI.showToast('Có lỗi xảy ra khi khởi tạo ứng dụng', 'error');
    }
  }

  // Setup global event listeners
  setupEventListeners() {
    // Logout button
    document.addEventListener('click', (e) => {
      console.log('Click event:', e.target.id, e.target.className); // Debug log
      if (e.target.id === 'logout-btn') {
        e.preventDefault();
        console.log('Logout button clicked!'); // Debug log
        this.handleLogout();
      }
    });

    // Search form submission
    document.addEventListener('submit', (e) => {
      if (e.target.classList.contains('search-form')) {
        e.preventDefault();
        this.handleSearch(e.target);
      }
    });

    // Navigation links
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('nav-link')) {
        this.handleNavigation(e.target);
      }
    });

    // Form submissions
    document.addEventListener('formSubmit', (e) => {
      this.handleFormSubmit(e);
    });

    // Window events
    window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
    window.addEventListener('online', this.handleOnline.bind(this));
    window.addEventListener('offline', this.handleOffline.bind(this));
  }

  // Initialize UI components
  initializeUI() {
    // Setup dropdowns
    UI.setupDropdowns();
    
    // Setup mobile menu
    UI.setupMobileMenu();
    
    // Update page title
    this.updatePageTitle();
    
    // Update navigation
    UI.updateNavigation(window.location.pathname);
  }

  // Setup authentication state listener
  setupAuthListener() {
    Auth.addAuthListener((authData) => {
      UI.updateAuthUI(authData);
      this.handleAuthChange(authData);
    });
  }

  // Handle authentication state changes
  handleAuthChange(authData) {
    // Update page content based on auth state
    if (authData.isAuthenticated) {
      this.onUserLoggedIn(authData.user);
    } else {
      this.onUserLoggedOut();
    }
  }

  // Initialize page-specific functionality
  initializePage() {
    const path = window.location.pathname;
    this.currentPage = this.getPageNameFromPath(path);
    
    // Load page-specific modules
    switch (this.currentPage) {
      case 'home':
        this.initializeHomePage();
        break;
      case 'login':
        this.initializeLoginPage();
        break;
      case 'register':
        this.initializeRegisterPage();
        break;
      case 'find-tutors':
        this.initializeFindTutorsPage();
        break;
      case 'tutor-detail':
        this.initializeTutorDetailPage();
        break;
      case 'profile':
        this.initializeProfilePage();
        break;
      case 'dashboard':
        this.initializeDashboardPage();
        break;
      case 'booking':
        this.initializeBookingPage();
        break;
      default:
        console.log(`No specific initialization for page: ${this.currentPage}`);
    }
  }

  // Get page name from URL path
  getPageNameFromPath(path) {
    if (path === '/' || path === '/index.html') return 'home';
    
    const match = path.match(/\/pages\/(.+)\.html/);
    return match ? match[1] : 'unknown';
  }

  // Update page title based on current page
  updatePageTitle() {
    const pageTitles = {
      home: 'Trang chủ',
      login: 'Đăng nhập',
      register: 'Đăng ký',
      'find-tutors': 'Tìm gia sư',
      'tutor-detail': 'Thông tin gia sư',
      profile: 'Hồ sơ cá nhân',
      dashboard: 'Bảng điều khiển',
      booking: 'Đặt lịch học',
      about: 'Về chúng tôi',
      contact: 'Liên hệ'
    };
    
    const title = pageTitles[this.currentPage];
    if (title) {
      UI.updatePageTitle(title);
    }
  }

  // Load initial data required for the application
  async loadInitialData() {
    try {
      // Load popular subjects for home page
      if (this.currentPage === 'home') {
        await this.loadPopularSubjects();
      }
      
      // Load user-specific data if authenticated
      if (Auth.getIsAuthenticated()) {
        await this.loadUserData();
      }
      
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  }

  // Load popular subjects
  async loadPopularSubjects() {
    try {
      const response = await API.subjects.getPopular(8);
      if (response.success) {
        this.renderPopularSubjects(response.data);
      }
    } catch (error) {
      console.error('Error loading popular subjects:', error);
    }
  }

  // Render popular subjects on home page
  renderPopularSubjects(subjects) {
    const container = document.getElementById('subjects-grid');
    if (!container) return;

    container.innerHTML = subjects.map(subject => `
      <div class="subject-card" onclick="window.location.href='pages/find-tutors.html?subject=${subject._id}'">
        <div class="subject-icon" style="background-color: ${subject.color || '#2563eb'}">
          <i class="${subject.icon || 'fas fa-book'}"></i>
        </div>
        <h3 class="subject-name">${subject.name}</h3>
        <p class="subject-stats">${subject.tutorCount} gia sư</p>
        <p class="subject-rate">Từ ${UI.formatCurrency(subject.averageRate)}/giờ</p>
      </div>
    `).join('');
  }

  // Load user-specific data
  async loadUserData() {
    try {
      // Refresh user profile
      await Auth.refreshProfile();
      
      // Load notifications, bookings, etc. based on user role
      const user = Auth.getCurrentUser();
      if (user) {
        switch (user.role) {
          case 'tutor':
            await this.loadTutorData();
            break;
          case 'student':
          case 'parent':
            await this.loadStudentData();
            break;
          case 'admin':
            await this.loadAdminData();
            break;
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }

  // Load tutor-specific data
  async loadTutorData() {
    // This would load tutor-specific data like bookings, reviews, etc.
    console.log('Loading tutor data...');
  }

  // Load student-specific data
  async loadStudentData() {
    // This would load student-specific data like bookings, favorite tutors, etc.
    console.log('Loading student data...');
  }

  // Load admin-specific data
  async loadAdminData() {
    // This would load admin-specific data like stats, pending approvals, etc.
    console.log('Loading admin data...');
  }

  // Handle user logged in
  onUserLoggedIn(user) {
    console.log('User logged in:', user);
    
    // Update UI for authenticated user
    const authRequiredElements = document.querySelectorAll('.auth-required');
    authRequiredElements.forEach(el => el.style.display = 'block');
    
    const authHiddenElements = document.querySelectorAll('.auth-hidden');
    authHiddenElements.forEach(el => el.style.display = 'none');
  }

  // Handle user logged out
  onUserLoggedOut() {
    console.log('User logged out');
    
    // Update UI for guest user
    const authRequiredElements = document.querySelectorAll('.auth-required');
    authRequiredElements.forEach(el => el.style.display = 'none');
    
    const authHiddenElements = document.querySelectorAll('.auth-hidden');
    authHiddenElements.forEach(el => el.style.display = 'block');
  }

  // Handle logout
  // Handle logout
  async handleLogout() {
    console.log('HandleLogout called!'); // Debug log
    // Directly logout without confirmation dialog for better UX
    await Auth.logout();
  }

  // Handle search
  handleSearch(form) {
    const formData = new FormData(form);
    const query = formData.get('query');
    const filters = Object.fromEntries(formData.entries());
    
    // Redirect to search page with parameters
    const searchParams = new URLSearchParams(filters);
    window.location.href = `pages/find-tutors.html?${searchParams.toString()}`;
  }

  // Handle navigation
  handleNavigation(link) {
    // Update active state
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  }

  // Handle form submission
  async handleFormSubmit(e) {
    const { form, data } = e.detail;
    const formType = form.dataset.formType;
    
    try {
      switch (formType) {
        case 'login':
          await this.handleLoginForm(data);
          break;
        case 'register':
          await this.handleRegisterForm(data);
          break;
        case 'contact':
          await this.handleContactForm(data);
          break;
        default:
          console.log('Unknown form type:', formType);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  }

  // Handle login form
  async handleLoginForm(data) {
    await Auth.login(data.email, data.password, data.rememberMe);
    Auth.redirectAfterLogin();
  }

  // Handle register form
  async handleRegisterForm(data) {
    await Auth.register(data);
    // Redirect to appropriate page after registration
    window.location.href = CONFIG.ROUTES.DASHBOARD;
  }

  // Handle contact form
  async handleContactForm(data) {
    const response = await API.utils.sendContactMessage(data);
    if (response.success) {
      UI.showToast('Tin nhắn đã được gửi thành công!', 'success');
      document.querySelector('[data-form-type="contact"]').reset();
    }
  }

  // Handle before page unload
  handleBeforeUnload(e) {
    // Check if there are unsaved changes
    const unsavedForms = document.querySelectorAll('.form-dirty');
    if (unsavedForms.length > 0) {
      e.preventDefault();
      e.returnValue = 'Bạn có thay đổi chưa được lưu. Bạn có chắc chắn muốn rời khỏi trang?';
    }
  }

  // Handle online status
  handleOnline() {
    UI.showToast('Kết nối internet đã được khôi phục', 'success');
  }

  // Handle offline status
  handleOffline() {
    UI.showToast('Mất kết nối internet', 'warning');
  }

  // Page-specific initialization methods
  initializeHomePage() {
    console.log('Initializing home page...');
    // Home page specific code
  }

  initializeLoginPage() {
    console.log('Initializing login page...');
    // Redirect if already logged in
    if (Auth.getIsAuthenticated()) {
      Auth.redirectAfterLogin();
    }
  }

  initializeRegisterPage() {
    console.log('Initializing register page...');
    // Redirect if already logged in
    if (Auth.getIsAuthenticated()) {
      window.location.href = CONFIG.ROUTES.DASHBOARD;
    }
  }

  initializeFindTutorsPage() {
    console.log('Initializing find tutors page...');
    // Protected route check
    Auth.requireAuth();
  }

  initializeTutorDetailPage() {
    console.log('Initializing tutor detail page...');
    // Load tutor details based on URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const tutorId = urlParams.get('id');
    if (tutorId) {
      this.loadTutorDetails(tutorId);
    }
  }

  initializeProfilePage() {
    console.log('Initializing profile page...');
    Auth.requireAuth();
  }

  initializeDashboardPage() {
    console.log('Initializing dashboard page...');
    Auth.requireAuth();
  }

  initializeBookingPage() {
    console.log('Initializing booking page...');
    Auth.requireAuth();
  }

  // Load tutor details
  async loadTutorDetails(tutorId) {
    try {
      const response = await API.tutors.getById(tutorId);
      if (response.success) {
        this.renderTutorDetails(response.data);
      }
    } catch (error) {
      console.error('Error loading tutor details:', error);
      UI.showToast('Không thể tải thông tin gia sư', 'error');
    }
  }

  // Render tutor details
  renderTutorDetails(tutor) {
    // This would render tutor details on the page
    console.log('Rendering tutor details:', tutor);
  }
}

// Initialize the application when the script loads
document.addEventListener('DOMContentLoaded', () => {
  window.TutorMisApp = new TutorMisApp();
});

// Make the app instance available globally
if (typeof window !== 'undefined') {
  window.app = window.TutorMisApp;
}