// Tutors page functionality

class TutorsPage {
  constructor() {
    console.log('TutorsPage constructor called');
    this.currentPage = 1;
    this.pageSize = 12;
    this.totalPages = 0;
    this.currentFilters = {};
    this.currentSort = 'relevance';
    this.tutors = [];
    this.isLoading = false;
    
    console.log('TutorsPage constructor completed, calling init...');
    this.init();
  }

  // Initialize the tutors page
  init() {
    console.log('TutorsPage init called');
    
    // Setup event listeners
    console.log('Setting up event listeners...');
    this.setupEventListeners();
    
    // Load subjects for dropdown
    console.log('Loading subjects...');
    this.loadSubjects();
    
    // Load URL parameters
    console.log('Loading URL parameters...');
    this.loadURLParams();
    
    // Initial search
    console.log('Starting initial search...');
    this.searchTutors();
  }

  // Load subjects for dropdown
  async loadSubjects() {
    try {
      console.log('Attempting to load subjects from API...');
      
      // Check if API is available
      if (typeof API === 'undefined') {
        console.warn('API service not available, using static subjects');
        return;
      }
      
      const response = await API.get('/tutors/subjects');
      console.log('Subjects loaded:', response);
      
      if (response.success && response.data) {
        this.populateSubjectsDropdown(response.data);
      }
    } catch (error) {
      console.warn('API not available, using static subjects. Error:', error.message);
      // This is expected when backend is not running
      // We'll use the static options in the HTML select
    }
  }

  // Populate subjects dropdown with API data
  populateSubjectsDropdown(subjects) {
    const subjectSelect = document.getElementById('subject');
    if (!subjectSelect) return;

    // Keep the "All subjects" option
    const allOption = subjectSelect.querySelector('option[value=""]');
    subjectSelect.innerHTML = '';
    if (allOption) {
      subjectSelect.appendChild(allOption);
    }

    // Add subjects from API
    subjects.forEach(subject => {
      const option = document.createElement('option');
      option.value = subject.name;
      option.textContent = subject.name;
      subjectSelect.appendChild(option);
    });
  }

  // Setup event listeners
  setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Search form submission
    const searchForm = document.getElementById('tutor-search-form');
    if (searchForm) {
      console.log('Found search form, adding event listener');
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        console.log('Search form submitted');
        this.handleSearch();
      });
    } else {
      console.error('Search form not found!');
    }

    // Sort change
    const sortSelect = document.getElementById('sort');
    if (sortSelect) {
      console.log('Found sort select, adding event listener');
      sortSelect.addEventListener('change', (e) => {
        console.log('Sort changed to:', e.target.value);
        this.currentSort = e.target.value;
        this.currentPage = 1;
        this.searchTutors();
      });
    } else {
      console.error('Sort select not found!');
    }

    // Filter changes
    const filterInputs = document.querySelectorAll('#tutor-search-form select, #tutor-search-form input');
    console.log('Found filter inputs:', filterInputs.length);
    filterInputs.forEach((input, index) => {
      console.log(`Adding listener to filter input ${index}:`, input.name);
      input.addEventListener('change', () => {
        console.log('Filter changed:', input.name, '=', input.value);
        this.handleFilterChange();
      });
    });

    // View toggle buttons
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.handleViewChange(e.target.dataset.view);
      });
    });
  }

  // Handle search form submission
  handleSearch() {
    console.log('Handling search...');
    this.currentPage = 1;
    this.collectFilters();
    this.searchTutors();
  }

  // Handle filter changes
  handleFilterChange() {
    console.log('Handling filter change...');
    this.currentPage = 1;
    this.collectFilters();
    this.searchTutors();
  }

  // Collect filters from form
  collectFilters() {
    const form = document.getElementById('tutor-search-form');
    if (!form) return;

    const formData = new FormData(form);
    this.currentFilters = {};

    for (const [key, value] of formData.entries()) {
      if (value && value.trim() !== '') {
        this.currentFilters[key] = value.trim();
      }
    }

    console.log('Collected filters:', this.currentFilters);
  }

  // Main search function
  async searchTutors() {
    if (this.isLoading) return;

    console.log('Searching tutors with filters:', this.currentFilters);
    
    this.isLoading = true;
    this.showLoading();

    try {
      // Check if API is available
      if (typeof API === 'undefined') {
        console.warn('API service not available, showing demo data');
        this.showDemoData();
        return;
      }

      // Prepare search parameters
      const searchParams = {
        page: this.currentPage,
        limit: this.pageSize,
        sort: this.currentSort,
        ...this.currentFilters
      };

      // If there's a keyword, use it as search parameter
      if (this.currentFilters.keyword) {
        searchParams.search = this.currentFilters.keyword;
        delete searchParams.keyword;
      }

      console.log('API request params:', searchParams);

      // Make API request
      const response = await API.get('/tutors/search', searchParams);
      console.log('API response:', response);

      if (response.success) {
        this.tutors = response.data.tutors || [];
        this.updatePagination(response.data.pagination);
        this.renderTutors();
        this.updateResultsCount(response.data.pagination);
      } else {
        throw new Error(response.message || 'Failed to fetch tutors');
      }

    } catch (error) {
      console.error('Search error:', error);
      this.showDemoData(); // Show demo data as fallback
    } finally {
      this.isLoading = false;
      this.hideLoading();
    }
  }

  // Show demo data when API is not available
  showDemoData() {
    console.log('Showing demo data...');
    
    this.tutors = [
      {
        _id: 'demo1',
        fullName: 'Nguyễn Văn An',
        title: 'Giáo viên Toán học',
        bio: 'Có 5 năm kinh nghiệm giảng dạy Toán học THPT và luyện thi Đại học. Chuyên môn cao, phương pháp giảng dạy dễ hiểu.',
        subjects: [{ name: 'Toán học' }, { name: 'Vật lý' }],
        experience: 5,
        hourlyRate: 300000,
        rating: 4.8,
        reviewCount: 45,
        location: 'Hà Nội',
        isVerified: true,
        isOnline: true,
        completedSessions: 120,
        responseTime: 2,
        avatar: '../assets/images/default-avatar.png',
        gender: 'male'
      },
      {
        _id: 'demo2',
        fullName: 'Trần Thị Bình',
        title: 'Giáo viên Tiếng Anh',
        bio: 'Tốt nghiệp ngành Ngôn ngữ Anh, có chứng chỉ IELTS 8.0. Chuyên dạy giao tiếp và luyện thi IELTS.',
        subjects: [{ name: 'Tiếng Anh' }],
        experience: 3,
        hourlyRate: 250000,
        rating: 4.9,
        reviewCount: 67,
        location: 'TP. Hồ Chí Minh',
        isVerified: true,
        isOnline: false,
        completedSessions: 89,
        responseTime: 1,
        avatar: '../assets/images/default-avatar.png',
        gender: 'female'
      },
      {
        _id: 'demo3',
        fullName: 'Lê Minh Đức',
        title: 'Gia sư Hóa học',
        bio: 'Thạc sĩ Hóa học, có kinh nghiệm 4 năm dạy Hóa THPT. Chuyên về Hóa hữu cơ và Hóa vô cơ.',
        subjects: [{ name: 'Hóa học' }, { name: 'Sinh học' }],
        experience: 4,
        hourlyRate: 280000,
        rating: 4.7,
        reviewCount: 32,
        location: 'Đà Nẵng',
        isVerified: true,
        isOnline: true,
        completedSessions: 95,
        responseTime: 3,
        avatar: '../assets/images/default-avatar.png',
        gender: 'male'
      }
    ];

    this.updatePagination({
      page: 1,
      limit: 12,
      total: 3,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false
    });

    this.renderTutors();
    this.updateResultsCount({ total: 3 });
    this.hideLoading();
  }

  // Render tutors list
  renderTutors() {
    const container = document.getElementById('tutors-grid');
    const emptyState = document.getElementById('empty-state');
    
    if (!container) {
      console.error('Tutors grid container not found!');
      return;
    }

    // Clear existing content
    container.innerHTML = '';

    if (this.tutors.length === 0) {
      container.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    container.style.display = 'grid';
    if (emptyState) emptyState.style.display = 'none';

    // Render each tutor card
    this.tutors.forEach(tutor => {
      const tutorCard = this.createTutorCard(tutor);
      container.appendChild(tutorCard);
    });
  }

  // Create individual tutor card
  createTutorCard(tutor) {
    const card = document.createElement('div');
    card.className = 'tutor-card';
    card.onclick = () => this.viewTutorProfile(tutor._id);

    // Format subjects
    const subjectsHtml = tutor.subjects && tutor.subjects.length > 0 
      ? tutor.subjects.slice(0, 3).map(subject => 
          `<span class="subject-tag">${subject.name || subject}</span>`
        ).join('')
      : '<span class="subject-tag">Chưa có môn học</span>';

    // Format price
    const formattedPrice = this.formatPrice(tutor.hourlyRate);

    // Rating stars
    const ratingStars = this.generateRatingStars(tutor.rating || 0);

    card.innerHTML = `
      <div class="tutor-card-header">
        <div class="tutor-avatar">
          <img src="${tutor.avatar || '../assets/images/default-avatar.png'}" 
               alt="${tutor.fullName}" 
               onerror="this.src='../assets/images/default-avatar.png'">
          <div class="tutor-status ${tutor.isOnline ? 'online' : 'offline'}"></div>
        </div>
        <div class="tutor-info">
          <div class="tutor-name">
            ${tutor.fullName}
            ${tutor.isVerified ? '<i class="fas fa-check-circle verified-badge" title="Đã xác thực"></i>' : ''}
          </div>
          <div class="tutor-title">${tutor.title || 'Gia sư'}</div>
          <div class="tutor-rating">
            <span class="rating-stars">${ratingStars}</span>
            <span class="rating-count">(${tutor.reviewCount || 0} đánh giá)</span>
          </div>
        </div>
      </div>

      <div class="tutor-card-body">
        <div class="tutor-bio">${tutor.bio || 'Chưa có mô tả'}</div>
        
        <div class="tutor-subjects">
          ${subjectsHtml}
        </div>

        <div class="tutor-details">
          <div class="detail-item">
            <i class="fas fa-clock"></i>
            <span>${tutor.experience || 0} năm kinh nghiệm</span>
          </div>
          <div class="detail-item">
            <i class="fas fa-map-marker-alt"></i>
            <span>${tutor.location || 'Chưa có địa điểm'}</span>
          </div>
          <div class="detail-item">
            <i class="fas fa-users"></i>
            <span>${tutor.completedSessions || 0} buổi đã dạy</span>
          </div>
          <div class="detail-item">
            <i class="fas fa-reply"></i>
            <span>Phản hồi trong ${tutor.responseTime || 2}h</span>
          </div>
        </div>
      </div>

      <div class="tutor-card-footer">
        <div class="tutor-price">
          ${formattedPrice}
          <span class="price-unit">/giờ</span>
        </div>
        <div class="tutor-actions">
          <button class="action-btn" onclick="event.stopPropagation(); toggleFavorite('${tutor._id}', event)" title="Yêu thích">
            <i class="far fa-heart"></i>
          </button>
          <button class="contact-btn" onclick="event.stopPropagation(); contactTutor('${tutor._id}', event)">
            <i class="fas fa-comment"></i>
            Liên hệ
          </button>
        </div>
      </div>
    `;

    return card;
  }

  // Generate rating stars HTML
  generateRatingStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    let starsHtml = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
      starsHtml += '<i class="fas fa-star"></i>';
    }
    
    // Half star
    if (hasHalfStar) {
      starsHtml += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
      starsHtml += '<i class="far fa-star"></i>';
    }

    return starsHtml;
  }

  // Format price to Vietnamese currency
  formatPrice(price) {
    if (!price) return '0';
    return new Intl.NumberFormat('vi-VN').format(price);
  }

  // View tutor profile
  viewTutorProfile(tutorId) {
    console.log('Viewing tutor profile:', tutorId);
    // Navigate to tutor profile page
    window.location.href = `tutor-profile.html?id=${tutorId}`;
  }

  // Handle view change (grid/list)
  handleViewChange(view) {
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    const tutorsGrid = document.getElementById('tutors-grid');
    if (tutorsGrid) {
      tutorsGrid.className = view === 'list' ? 'tutors-list' : 'tutors-grid';
    }
  }

  // Update pagination
  updatePagination(pagination) {
    if (!pagination) return;

    this.currentPage = pagination.page;
    this.totalPages = pagination.totalPages;

    const paginationContainer = document.getElementById('pagination-container');
    if (!paginationContainer) return;

    if (pagination.totalPages <= 1) {
      paginationContainer.style.display = 'none';
      return;
    }

    paginationContainer.style.display = 'flex';
    
    // Update pagination numbers and buttons
    this.renderPaginationNumbers(pagination);
  }

  // Render pagination numbers
  renderPaginationNumbers(pagination) {
    const paginationNumbers = document.querySelector('.pagination-numbers');
    const prevButton = document.querySelector('.pagination-prev');
    const nextButton = document.querySelector('.pagination-next');

    if (!paginationNumbers) return;

    // Clear existing numbers
    paginationNumbers.innerHTML = '';

    // Update prev/next buttons
    if (prevButton) {
      prevButton.disabled = !pagination.hasPrevPage;
      prevButton.onclick = () => this.goToPage(pagination.page - 1);
    }

    if (nextButton) {
      nextButton.disabled = !pagination.hasNextPage;
      nextButton.onclick = () => this.goToPage(pagination.page + 1);
    }

    // Generate page numbers
    const { page, totalPages } = pagination;
    const maxVisiblePages = 7;

    let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // First page
    if (startPage > 1) {
      paginationNumbers.appendChild(this.createPageButton(1));
      if (startPage > 2) {
        const ellipsis = document.createElement('span');
        ellipsis.className = 'pagination-ellipsis';
        ellipsis.textContent = '...';
        paginationNumbers.appendChild(ellipsis);
      }
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      paginationNumbers.appendChild(this.createPageButton(i, i === page));
    }

    // Last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        const ellipsis = document.createElement('span');
        ellipsis.className = 'pagination-ellipsis';
        ellipsis.textContent = '...';
        paginationNumbers.appendChild(ellipsis);
      }
      paginationNumbers.appendChild(this.createPageButton(totalPages));
    }
  }

  // Create page button
  createPageButton(pageNumber, isActive = false) {
    const button = document.createElement('button');
    button.className = `pagination-number ${isActive ? 'active' : ''}`;
    button.textContent = pageNumber;
    button.onclick = () => this.goToPage(pageNumber);
    return button;
  }

  // Go to specific page
  goToPage(pageNumber) {
    if (pageNumber < 1 || pageNumber > this.totalPages || pageNumber === this.currentPage) {
      return;
    }

    this.currentPage = pageNumber;
    this.searchTutors();
  }

  // Update results count
  updateResultsCount(pagination) {
    const resultsCount = document.getElementById('results-count');
    if (!resultsCount || !pagination) return;

    const { total } = pagination;
    resultsCount.innerHTML = `
      <i class="fas fa-users"></i>
      Tìm thấy ${total} gia sư
    `;
  }

  // Show loading state
  showLoading() {
    const loadingState = document.getElementById('loading-state');
    const tutorsGrid = document.getElementById('tutors-grid');
    const emptyState = document.getElementById('empty-state');

    if (loadingState) loadingState.style.display = 'block';
    if (tutorsGrid) tutorsGrid.style.display = 'none';
    if (emptyState) emptyState.style.display = 'none';
  }

  // Hide loading state
  hideLoading() {
    const loadingState = document.getElementById('loading-state');
    if (loadingState) loadingState.style.display = 'none';
  }

  // Load URL parameters
  loadURLParams() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Set form values from URL parameters
    urlParams.forEach((value, key) => {
      const input = document.getElementById(key) || document.querySelector(`[name="${key}"]`);
      if (input) {
        input.value = value;
      }
    });

    // Collect filters after setting URL params
    this.collectFilters();
  }
}

// Global functions
function toggleAdvancedFilters() {
  const advancedFilters = document.getElementById('advanced-filters');
  const toggleBtn = document.querySelector('.advanced-toggle');
  const chevron = toggleBtn.querySelector('.fa-chevron-down, .fa-chevron-up');
  
  if (advancedFilters.style.display === 'none' || !advancedFilters.style.display) {
    advancedFilters.style.display = 'block';
    chevron.className = 'fas fa-chevron-up';
  } else {
    advancedFilters.style.display = 'none';
    chevron.className = 'fas fa-chevron-down';
  }
}

function clearFilters() {
  const form = document.getElementById('tutor-search-form');
  if (form) {
    form.reset();
    if (window.tutorsPage) {
      window.tutorsPage.handleSearch();
    }
  }
}

function handleSortChange() {
  const sortSelect = document.getElementById('sort');
  if (sortSelect && window.tutorsPage) {
    window.tutorsPage.currentSort = sortSelect.value;
    window.tutorsPage.currentPage = 1;
    window.tutorsPage.searchTutors();
  }
}

function removeFilter(filterKey) {
  const input = document.querySelector(`[name="${filterKey}"]`);
  if (input) {
    input.value = '';
    if (window.tutorsPage) {
      window.tutorsPage.handleFilterChange();
    }
  }
}

function showAllTutors() {
  clearFilters();
}

async function toggleFavorite(tutorId, event) {
  event.stopPropagation();
  
  try {
    // Check if user is logged in
    if (typeof Auth === 'undefined' || !Auth.isAuthenticated()) {
      if (typeof UI !== 'undefined' && UI.showToast) {
        UI.showToast('Vui lòng đăng nhập để sử dụng tính năng này', 'warning');
      }
      return;
    }

    // Toggle favorite logic here
    console.log('Toggling favorite for tutor:', tutorId);
    
    // For now, just toggle the visual state
    const heartIcon = event.target.closest('.action-btn').querySelector('i');
    if (heartIcon.classList.contains('far')) {
      heartIcon.className = 'fas fa-heart';
      event.target.closest('.action-btn').classList.add('favorited');
    } else {
      heartIcon.className = 'far fa-heart';
      event.target.closest('.action-btn').classList.remove('favorited');
    }
    
  } catch (error) {
    console.error('Error toggling favorite:', error);
  }
}

async function contactTutor(tutorId, event) {
  event.stopPropagation();
  
  try {
    // Check if user is logged in
    if (typeof Auth === 'undefined' || !Auth.isAuthenticated()) {
      if (typeof UI !== 'undefined' && UI.showToast) {
        UI.showToast('Vui lòng đăng nhập để liên hệ với gia sư', 'warning');
      }
      // Redirect to login page
      window.location.href = 'login.html';
      return;
    }

    console.log('Contacting tutor:', tutorId);
    
    // For demo purposes
    if (tutorId.startsWith('demo')) {
      alert('Đây là dữ liệu demo. Tính năng liên hệ sẽ được triển khai sau.');
      return;
    }
    
    // Navigate to chat or contact page
    window.location.href = `contact-tutor.html?id=${tutorId}`;
    
  } catch (error) {
    console.error('Error contacting tutor:', error);
  }
}

// Initialize tutors page when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize if we're on the tutors page
  if (document.getElementById('tutors-grid')) {
    console.log('Initializing TutorsPage...');
    window.tutorsPage = new TutorsPage();
  } else {
    console.log('Not on tutors page, skipping TutorsPage initialization');
  }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TutorsPage;
}