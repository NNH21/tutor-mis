// Tutors page functionality

class TutorsPage {
  constructor() {
    this.currentPage = 1;
    this.pageSize = 12;
    this.totalPages = 0;
    this.currentFilters = {};
    this.currentSort = 'relevance';
    this.tutors = [];
    this.isLoading = false;
    
    this.init();
  }

  // Initialize the tutors page
  init() {
    // Setup event listeners
    this.setupEventListeners();
    
    // Load URL parameters
    this.loadURLParams();
    
    // Initial search
    this.searchTutors();
  }

  // Setup event listeners
  setupEventListeners() {
    // Search form submission
    document.getElementById('tutor-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSearch();
    });

    // Sort change
    document.getElementById('sort').addEventListener('change', (e) => {
      this.currentSort = e.target.value;
      this.currentPage = 1;
      this.searchTutors();
    });

    // Filter changes
    const filterInputs = document.querySelectorAll('#tutor-search-form select, #tutor-search-form input');
    filterInputs.forEach(input => {
      input.addEventListener('change', () => {
        this.handleFilterChange();
      });
    });
  }

  // Load URL parameters
  loadURLParams() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Set form values from URL params
    urlParams.forEach((value, key) => {
      const input = document.querySelector(`[name="${key}"]`);
      if (input) {
        input.value = value;
      }
    });
    
    // Update filters object
    this.updateFiltersFromForm();
  }

  // Handle search form submission
  handleSearch() {
    this.currentPage = 1;
    this.updateFiltersFromForm();
    this.updateURL();
    this.searchTutors();
  }

  // Handle filter changes
  handleFilterChange() {
    this.currentPage = 1;
    this.updateFiltersFromForm();
    this.searchTutors();
  }

  // Update filters from form
  updateFiltersFromForm() {
    const form = document.getElementById('tutor-search-form');
    const formData = new FormData(form);
    
    this.currentFilters = {};
    
    for (let [key, value] of formData.entries()) {
      if (value.trim() !== '') {
        this.currentFilters[key] = value;
      }
    }
  }

  // Update URL with current filters
  updateURL() {
    const params = new URLSearchParams(this.currentFilters);
    const newURL = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newURL);
  }

  // Search tutors
  async searchTutors() {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.showLoading();
    
    try {
      const searchParams = {
        ...this.currentFilters,
        page: this.currentPage,
        limit: this.pageSize,
        sort: this.currentSort
      };

      const response = await API.tutors.search(searchParams);
      
      if (response.success) {
        this.tutors = response.data.tutors;
        this.totalPages = response.data.pagination.totalPages;
        
        this.renderTutors();
        this.renderPagination();
        this.updateResultsCount(response.data.pagination.total);
        this.renderActiveFilters();
      } else {
        throw new Error(response.message);
      }
      
    } catch (error) {
      console.error('Search error:', error);
      UI.showToast('Có lỗi xảy ra khi tìm kiếm gia sư', 'error');
      this.showEmptyState();
    } finally {
      this.isLoading = false;
      this.hideLoading();
    }
  }

  // Show loading state
  showLoading() {
    document.getElementById('loading-state').style.display = 'block';
    document.getElementById('tutors-grid').style.display = 'none';
    document.getElementById('empty-state').style.display = 'none';
    document.getElementById('pagination-container').style.display = 'none';
  }

  // Hide loading state
  hideLoading() {
    document.getElementById('loading-state').style.display = 'none';
  }

  // Show empty state
  showEmptyState() {
    document.getElementById('tutors-grid').style.display = 'none';
    document.getElementById('empty-state').style.display = 'block';
    document.getElementById('pagination-container').style.display = 'none';
  }

  // Render tutors
  renderTutors() {
    const container = document.getElementById('tutors-grid');
    
    if (this.tutors.length === 0) {
      this.showEmptyState();
      return;
    }

    container.style.display = 'grid';
    container.innerHTML = this.tutors.map(tutor => this.createTutorCard(tutor)).join('');
    
    // Add click listeners to tutor cards
    container.querySelectorAll('.tutor-card').forEach((card, index) => {
      card.addEventListener('click', () => {
        this.openTutorDetail(this.tutors[index]);
      });
    });
  }

  // Create tutor card HTML
  createTutorCard(tutor) {
    const subjects = tutor.subjects.slice(0, 3).map(subject => 
      `<span class="subject-tag">${subject.name}</span>`
    ).join('');
    
    const moreSubjects = tutor.subjects.length > 3 ? 
      `<span class="subject-tag">+${tutor.subjects.length - 3}</span>` : '';

    const stars = this.generateStars(tutor.rating);
    
    return `
      <div class="tutor-card" data-tutor-id="${tutor._id}">
        <button class="favorite-btn" onclick="toggleFavorite('${tutor._id}', event)">
          <i class="fas fa-heart"></i>
        </button>
        
        <div class="tutor-header">
          <div class="tutor-status ${tutor.isOnline ? 'online' : 'offline'}">
            <img src="${tutor.avatar || '../assets/images/default-avatar.jpg'}" 
                 alt="${tutor.fullName}" class="tutor-avatar">
          </div>
          
          <div class="tutor-info">
            <h3>${tutor.fullName}</h3>
            <div class="tutor-rating">
              <span class="stars">${stars}</span>
              <span class="rating-score">${tutor.rating.toFixed(1)}</span>
              <span class="rating-count">(${tutor.reviewCount} đánh giá)</span>
            </div>
            ${tutor.isVerified ? '<span class="tutor-badge"><i class="fas fa-check-circle"></i> Đã xác minh</span>' : ''}
          </div>
        </div>
        
        <div class="tutor-subjects">
          ${subjects}
          ${moreSubjects}
        </div>
        
        <div class="tutor-details">
          ${tutor.bio.length > 100 ? tutor.bio.substring(0, 100) + '...' : tutor.bio}
        </div>
        
        <div class="tutor-stats">
          <div class="stat-item">
            <span class="stat-value">${tutor.experience}</span>
            <span class="stat-label">Năm KN</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${tutor.completedSessions}</span>
            <span class="stat-label">Buổi học</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${tutor.responseTime}h</span>
            <span class="stat-label">Phản hồi</span>
          </div>
        </div>
        
        <div class="tutor-footer">
          <div class="tutor-price">
            <span class="price-amount">${UI.formatCurrency(tutor.hourlyRate)}</span>
            <span class="price-unit">VNĐ/giờ</span>
          </div>
          
          <button class="contact-btn" onclick="contactTutor('${tutor._id}', event)">
            <i class="fas fa-message"></i>
            Liên hệ
          </button>
        </div>
      </div>
    `;
  }

  // Generate star rating HTML
  generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let starsHTML = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
      starsHTML += '<i class="fas fa-star"></i>';
    }
    
    // Half star
    if (hasHalfStar) {
      starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
      starsHTML += '<i class="far fa-star"></i>';
    }
    
    return starsHTML;
  }

  // Update results count
  updateResultsCount(total) {
    const resultsCount = document.getElementById('results-count');
    resultsCount.textContent = `Tìm thấy ${total} gia sư`;
  }

  // Render pagination
  renderPagination() {
    const container = document.getElementById('pagination-container');
    
    if (this.totalPages <= 1) {
      container.style.display = 'none';
      return;
    }
    
    container.style.display = 'flex';
    container.innerHTML = this.createPaginationHTML();
    
    // Add click listeners
    container.querySelectorAll('button[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const page = parseInt(btn.dataset.page);
        this.goToPage(page);
      });
    });
  }

  // Create pagination HTML
  createPaginationHTML() {
    let html = '<div class="pagination">';
    
    // Previous button
    html += `
      <button ${this.currentPage === 1 ? 'disabled' : ''} data-page="${this.currentPage - 1}">
        <i class="fas fa-chevron-left"></i>
      </button>
    `;
    
    // Page numbers
    const startPage = Math.max(1, this.currentPage - 2);
    const endPage = Math.min(this.totalPages, this.currentPage + 2);
    
    if (startPage > 1) {
      html += `<button data-page="1">1</button>`;
      if (startPage > 2) {
        html += `<span class="page-info">...</span>`;
      }
    }
    
    for (let i = startPage; i <= endPage; i++) {
      html += `
        <button data-page="${i}" ${i === this.currentPage ? 'class="active"' : ''}>
          ${i}
        </button>
      `;
    }
    
    if (endPage < this.totalPages) {
      if (endPage < this.totalPages - 1) {
        html += `<span class="page-info">...</span>`;
      }
      html += `<button data-page="${this.totalPages}">${this.totalPages}</button>`;
    }
    
    // Next button
    html += `
      <button ${this.currentPage === this.totalPages ? 'disabled' : ''} data-page="${this.currentPage + 1}">
        <i class="fas fa-chevron-right"></i>
      </button>
    `;
    
    html += '</div>';
    
    return html;
  }

  // Go to specific page
  goToPage(page) {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.searchTutors();
      
      // Scroll to top of results
      document.querySelector('.results-section').scrollIntoView({ 
        behavior: 'smooth' 
      });
    }
  }

  // Render active filters
  renderActiveFilters() {
    const container = document.querySelector('.active-filters');
    if (!container) return;
    
    const filterNames = {
      subject: 'Môn học',
      location: 'Khu vực',
      level: 'Cấp độ',
      priceRange: 'Mức giá',
      gender: 'Giới tính',
      experience: 'Kinh nghiệm',
      rating: 'Đánh giá',
      availability: 'Lịch dạy'
    };
    
    const filterTags = Object.entries(this.currentFilters)
      .filter(([key, value]) => value && value.trim() !== '')
      .map(([key, value]) => {
        const label = filterNames[key] || key;
        return `
          <div class="filter-tag">
            <span>${label}: ${value}</span>
            <button onclick="removeFilter('${key}')">
              <i class="fas fa-times"></i>
            </button>
          </div>
        `;
      })
      .join('');
    
    container.innerHTML = filterTags;
    container.style.display = filterTags ? 'flex' : 'none';
  }

  // Remove specific filter
  removeFilter(filterKey) {
    // Clear the form input
    const input = document.querySelector(`[name="${filterKey}"]`);
    if (input) {
      input.value = '';
    }
    
    // Update filters and search
    this.updateFiltersFromForm();
    this.currentPage = 1;
    this.searchTutors();
  }

  // Open tutor detail page
  openTutorDetail(tutor) {
    window.location.href = `tutor-detail.html?id=${tutor._id}`;
  }
}

// Global functions
function toggleAdvancedFilters() {
  const filters = document.getElementById('advanced-filters');
  const toggle = document.querySelector('.advanced-toggle');
  
  if (filters.style.display === 'none') {
    filters.style.display = 'block';
    toggle.classList.add('active');
  } else {
    filters.style.display = 'none';
    toggle.classList.remove('active');
  }
}

function clearFilters() {
  // Clear all form inputs
  const form = document.getElementById('tutor-search-form');
  const inputs = form.querySelectorAll('input, select');
  inputs.forEach(input => {
    input.value = '';
  });
  
  // Reset filters and search
  if (window.tutorsPage) {
    window.tutorsPage.currentPage = 1;
    window.tutorsPage.updateFiltersFromForm();
    window.tutorsPage.updateURL();
    window.tutorsPage.searchTutors();
  }
}

function handleSortChange() {
  if (window.tutorsPage) {
    const sortSelect = document.getElementById('sort');
    window.tutorsPage.currentSort = sortSelect.value;
    window.tutorsPage.currentPage = 1;
    window.tutorsPage.searchTutors();
  }
}

function removeFilter(filterKey) {
  if (window.tutorsPage) {
    window.tutorsPage.removeFilter(filterKey);
  }
}

async function toggleFavorite(tutorId, event) {
  event.stopPropagation();
  
  if (!Auth.getIsAuthenticated()) {
    UI.showToast('Vui lòng đăng nhập để sử dụng tính năng này', 'warning');
    return;
  }
  
  try {
    const response = await API.users.toggleFavorite(tutorId);
    if (response.success) {
      const btn = event.target.closest('.favorite-btn');
      btn.classList.toggle('active');
      
      const message = btn.classList.contains('active') 
        ? 'Đã thêm vào danh sách yêu thích' 
        : 'Đã xóa khỏi danh sách yêu thích';
      
      UI.showToast(message, 'success');
    }
  } catch (error) {
    console.error('Toggle favorite error:', error);
    UI.showToast('Có lỗi xảy ra', 'error');
  }
}

async function contactTutor(tutorId, event) {
  event.stopPropagation();
  
  if (!Auth.getIsAuthenticated()) {
    UI.showToast('Vui lòng đăng nhập để liên hệ gia sư', 'warning');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
    return;
  }
  
  // Redirect to booking page with tutor pre-selected
  window.location.href = `booking.html?tutor=${tutorId}`;
}

// Initialize tutors page when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize if we're on the tutors page
  if (document.getElementById('tutor-search-form')) {
    window.tutorsPage = new TutorsPage();
  }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TutorsPage;
}