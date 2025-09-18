/**
 * Tutor Profile Page Handler
 * Handles display and interaction for individual tutor profiles
 */

class TutorProfilePage {
    constructor() {
        this.tutorId = null;
        this.tutorData = null;
        this.currentUser = null;
        this.isLoading = false;
        this.favoriteStatus = false;
        
        this.init();
    }

    /**
     * Initialize the profile page
     */
    async init() {
        try {
            // Get tutor ID from URL parameters
            this.tutorId = this.getTutorIdFromUrl();
            
            if (!this.tutorId) {
                this.showError('Không tìm thấy ID gia sư');
                return;
            }

            // Check authentication status
            this.currentUser = Auth.getCurrentUser();
            
            // Load tutor data
            await this.loadTutorProfile();
            
            // Setup event listeners
            this.setupEventListeners();
            
        } catch (error) {
            console.error('Error initializing tutor profile:', error);
            this.showError('Có lỗi xảy ra khi tải trang');
        }
    }

    /**
     * Get tutor ID from URL parameters
     */
    getTutorIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    /**
     * Load tutor profile data
     */
    async loadTutorProfile() {
        this.setLoading(true);
        
        try {
            // Load tutor data from API
            const response = await API.request('GET', `/api/tutors/${this.tutorId}`);
            
            if (response.success) {
                this.tutorData = response.data;
                await this.renderTutorProfile();
                await this.loadTutorReviews();
                
                // Check favorite status if user is logged in
                if (this.currentUser) {
                    await this.checkFavoriteStatus();
                }
            } else {
                throw new Error(response.message || 'Không thể tải thông tin gia sư');
            }
            
        } catch (error) {
            console.error('Error loading tutor profile:', error);
            this.showError('Không tìm thấy gia sư hoặc có lỗi xảy ra');
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * Render tutor profile information
     */
    async renderTutorProfile() {
        const tutor = this.tutorData;
        
        // Basic info
        document.getElementById('tutor-name').querySelector('span').textContent = tutor.fullName || 'Chưa cập nhật';
        document.getElementById('tutor-title').textContent = tutor.title || 'Gia sư';
        
        // Avatar
        const avatar = document.getElementById('tutor-avatar');
        if (tutor.avatar) {
            avatar.src = tutor.avatar;
        }
        
        // Verification badge
        if (tutor.isVerified) {
            document.getElementById('verified-badge').style.display = 'inline';
        }
        
        // Rating
        this.renderRating(tutor.averageRating || 0, tutor.totalReviews || 0);
        
        // Stats
        document.getElementById('completed-sessions').textContent = tutor.completedSessions || 0;
        document.getElementById('response-time').textContent = this.formatResponseTime(tutor.responseTime);
        document.getElementById('experience-years').textContent = tutor.experienceYears || 0;
        
        // Hourly rate
        document.getElementById('hourly-rate').textContent = this.formatPrice(tutor.hourlyRate);
        
        // Bio
        document.getElementById('bio-content').innerHTML = this.formatBio(tutor.bio);
        
        // Subjects
        this.renderSubjects(tutor.subjects || []);
        
        // Education
        this.renderEducation(tutor.education || []);
        
        // Teaching methods
        this.renderTeachingMethods(tutor.teachingMethods || []);
        
        // Quick info
        this.renderQuickInfo(tutor);
        
        // Availability
        this.renderAvailability(tutor.availability || {});
        
        // Reviews summary
        this.renderReviewsSummary(tutor);
        
        // Status indicator
        this.updateStatusIndicator(tutor.isOnline);
    }

    /**
     * Render rating stars
     */
    renderRating(rating, totalReviews) {
        const starsContainer = document.getElementById('rating-stars');
        const ratingText = document.getElementById('rating-text');
        
        // Clear existing stars
        starsContainer.innerHTML = '';
        
        // Create star elements
        for (let i = 1; i <= 5; i++) {
            const star = document.createElement('i');
            if (i <= Math.floor(rating)) {
                star.className = 'fas fa-star';
            } else if (i - 0.5 <= rating) {
                star.className = 'fas fa-star-half-alt';
            } else {
                star.className = 'far fa-star';
            }
            starsContainer.appendChild(star);
        }
        
        // Update rating text
        if (totalReviews > 0) {
            ratingText.textContent = `${rating.toFixed(1)} (${totalReviews} đánh giá)`;
        } else {
            ratingText.textContent = 'Chưa có đánh giá';
        }
    }

    /**
     * Format bio with proper HTML
     */
    formatBio(bio) {
        if (!bio) {
            return '<p>Gia sư chưa cập nhật thông tin giới thiệu.</p>';
        }
        
        // Simple formatting: convert line breaks to paragraphs
        const paragraphs = bio.split('\n').filter(p => p.trim())
            .map(p => `<p>${this.escapeHtml(p.trim())}</p>`);
        
        return paragraphs.join('');
    }

    /**
     * Render subjects list
     */
    renderSubjects(subjects) {
        const container = document.getElementById('subjects-list');
        
        if (!subjects || subjects.length === 0) {
            container.innerHTML = '<p>Chưa có thông tin môn học.</p>';
            return;
        }
        
        container.innerHTML = subjects.map(subject => `
            <div class="subject-item">
                <div class="subject-header">
                    <span class="subject-name">${this.escapeHtml(subject.name)}</span>
                    <span class="subject-price">${this.formatPrice(subject.price)}/giờ</span>
                </div>
                <div class="subject-levels">
                    ${subject.levels.map(level => 
                        `<span class="level-tag">${this.escapeHtml(level)}</span>`
                    ).join('')}
                </div>
            </div>
        `).join('');
    }

    /**
     * Render education list
     */
    renderEducation(education) {
        const container = document.getElementById('education-list');
        
        if (!education || education.length === 0) {
            container.innerHTML = '<p>Chưa có thông tin học vấn.</p>';
            return;
        }
        
        container.innerHTML = education.map(edu => `
            <div class="education-item">
                <div class="education-degree">${this.escapeHtml(edu.degree)}</div>
                <div class="education-school">${this.escapeHtml(edu.school)}</div>
                <div class="education-year">${edu.startYear} - ${edu.endYear || 'Hiện tại'}</div>
            </div>
        `).join('');
    }

    /**
     * Render teaching methods
     */
    renderTeachingMethods(methods) {
        const container = document.getElementById('teaching-methods');
        
        if (!methods || methods.length === 0) {
            container.innerHTML = '<p>Chưa có thông tin phương pháp giảng dạy.</p>';
            return;
        }
        
        container.innerHTML = methods.map(method => 
            `<span class="method-tag">${this.escapeHtml(method)}</span>`
        ).join('');
    }

    /**
     * Render quick info section
     */
    renderQuickInfo(tutor) {
        document.getElementById('location').textContent = tutor.location || 'Chưa cập nhật';
        document.getElementById('gender').textContent = this.formatGender(tutor.gender);
        document.getElementById('experience').textContent = `${tutor.experienceYears || 0} năm`;
        document.getElementById('join-date').textContent = this.formatDate(tutor.createdAt);
    }

    /**
     * Render availability schedule
     */
    renderAvailability(availability) {
        const container = document.getElementById('availability-grid');
        const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        const timeSlots = ['Sáng', 'Chiều', 'Tối'];
        
        let html = '';
        
        // Day headers
        days.forEach(day => {
            html += `<div class="day-header">${day}</div>`;
        });
        
        // Time slots
        timeSlots.forEach(slot => {
            days.forEach((day, dayIndex) => {
                const isAvailable = this.isTimeSlotAvailable(availability, dayIndex, slot);
                html += `<div class="time-slot ${isAvailable ? 'available' : ''}">${slot}</div>`;
            });
        });
        
        container.innerHTML = html;
        
        // Add legend
        container.insertAdjacentHTML('afterend', `
            <div class="availability-legend">
                <div class="legend-item">
                    <span class="legend-color" style="background: var(--success-color);"></span>
                    <span>Có thể dạy</span>
                </div>
                <div class="legend-item">
                    <span class="legend-color" style="background: var(--bg-secondary);"></span>
                    <span>Không có lịch</span>
                </div>
            </div>
        `);
    }

    /**
     * Check if time slot is available
     */
    isTimeSlotAvailable(availability, dayIndex, timeSlot) {
        if (!availability || !availability.schedule) return false;
        
        const daySchedule = availability.schedule[dayIndex];
        if (!daySchedule) return false;
        
        const slotMap = {
            'Sáng': 'morning',
            'Chiều': 'afternoon', 
            'Tối': 'evening'
        };
        
        return daySchedule[slotMap[timeSlot]] === true;
    }

    /**
     * Render reviews summary
     */
    renderReviewsSummary(tutor) {
        const container = document.getElementById('reviews-summary');
        const rating = tutor.averageRating || 0;
        const reviews = tutor.ratingBreakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        const total = tutor.totalReviews || 0;
        
        container.innerHTML = `
            <div class="rating-overview">
                <div class="overall-rating">${rating.toFixed(1)}</div>
                <div class="rating-stars">
                    ${this.generateStarHTML(rating)}
                </div>
                <p>${total} đánh giá</p>
            </div>
            <div class="rating-breakdown">
                ${[5, 4, 3, 2, 1].map(star => {
                    const count = reviews[star] || 0;
                    const percentage = total > 0 ? (count / total) * 100 : 0;
                    return `
                        <div class="rating-row">
                            <span class="rating-label">${star}</span>
                            <div class="rating-bar">
                                <div class="rating-fill" style="width: ${percentage}%"></div>
                            </div>
                            <span class="rating-count">${count}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    /**
     * Load and render reviews
     */
    async loadTutorReviews() {
        try {
            const response = await API.request('GET', `/api/tutors/${this.tutorId}/reviews?limit=10`);
            
            if (response.success) {
                this.renderReviews(response.data.reviews || []);
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
        }
    }

    /**
     * Render reviews list
     */
    renderReviews(reviews) {
        const container = document.getElementById('reviews-list');
        
        if (!reviews || reviews.length === 0) {
            container.innerHTML = `
                <div class="no-reviews">
                    <p>Chưa có đánh giá nào.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = reviews.map(review => `
            <div class="review-item">
                <div class="review-header">
                    <div class="reviewer-info">
                        <img src="${review.user.avatar || '../assets/images/default-avatar.png'}" 
                             alt="Avatar" class="reviewer-avatar">
                        <div class="reviewer-details">
                            <h4>${this.escapeHtml(review.user.fullName || 'Người dùng')}</h4>
                            <span class="subject">${this.escapeHtml(review.subject || '')}</span>
                        </div>
                    </div>
                    <div class="review-meta">
                        <div class="review-rating">
                            ${this.generateStarHTML(review.rating)}
                        </div>
                        <div class="review-date">${this.formatDate(review.createdAt)}</div>
                    </div>
                </div>
                <div class="review-content">
                    ${this.escapeHtml(review.comment)}
                </div>
            </div>
        `).join('');
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Reviews filter
        const reviewsFilter = document.getElementById('reviews-filter');
        if (reviewsFilter) {
            reviewsFilter.addEventListener('change', (e) => {
                this.filterReviews(e.target.value);
            });
        }
    }

    /**
     * Filter reviews by rating
     */
    async filterReviews(rating) {
        try {
            const url = rating === 'all' 
                ? `/api/tutors/${this.tutorId}/reviews?limit=10`
                : `/api/tutors/${this.tutorId}/reviews?rating=${rating}&limit=10`;
                
            const response = await API.request('GET', url);
            
            if (response.success) {
                this.renderReviews(response.data.reviews || []);
            }
        } catch (error) {
            console.error('Error filtering reviews:', error);
        }
    }

    /**
     * Check favorite status
     */
    async checkFavoriteStatus() {
        try {
            const response = await API.request('GET', `/api/users/favorites`);
            
            if (response.success) {
                const favorites = response.data || [];
                this.favoriteStatus = favorites.some(fav => fav.tutorId === this.tutorId);
                this.updateFavoriteButton();
            }
        } catch (error) {
            console.error('Error checking favorite status:', error);
        }
    }

    /**
     * Update favorite button appearance
     */
    updateFavoriteButton() {
        const button = document.getElementById('favorite-btn');
        const icon = button.querySelector('i');
        
        if (this.favoriteStatus) {
            button.classList.add('active');
            icon.className = 'fas fa-heart';
            button.querySelector('span') ? button.querySelector('span').textContent = 'Đã yêu thích' : null;
        } else {
            button.classList.remove('active');
            icon.className = 'far fa-heart';
            button.querySelector('span') ? button.querySelector('span').textContent = 'Yêu thích' : null;
        }
    }

    /**
     * Update status indicator
     */
    updateStatusIndicator(isOnline) {
        const indicator = document.getElementById('status-indicator');
        const dot = indicator.querySelector('.status-dot');
        const text = indicator.querySelector('.status-text');
        
        if (isOnline) {
            dot.style.background = '#10b981';
            text.textContent = 'Đang hoạt động';
        } else {
            dot.style.background = '#6b7280';
            text.textContent = 'Không hoạt động';
        }
    }

    /**
     * Set loading state
     */
    setLoading(loading) {
        this.isLoading = loading;
        const loadingState = document.getElementById('loading-state');
        const profileContent = document.getElementById('profile-content');
        
        if (loading) {
            loadingState.style.display = 'flex';
            profileContent.style.display = 'none';
        } else {
            loadingState.style.display = 'none';
            profileContent.style.display = 'block';
        }
    }

    /**
     * Show error state
     */
    showError(message) {
        const loadingState = document.getElementById('loading-state');
        const profileContent = document.getElementById('profile-content');
        const errorState = document.getElementById('error-state');
        
        loadingState.style.display = 'none';
        profileContent.style.display = 'none';
        errorState.style.display = 'flex';
        
        // Update error message if needed
        const errorText = errorState.querySelector('p');
        if (errorText) {
            errorText.textContent = message;
        }
    }

    /**
     * Utility Functions
     */
    
    formatPrice(price) {
        if (!price) return '0 VNĐ';
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    }

    formatGender(gender) {
        const genderMap = {
            'male': 'Nam',
            'female': 'Nữ',
            'other': 'Khác'
        };
        return genderMap[gender] || 'Chưa cập nhật';
    }

    formatDate(dateString) {
        if (!dateString) return 'Chưa cập nhật';
        
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(date);
    }

    formatResponseTime(responseTime) {
        if (!responseTime) return 'Chưa có dữ liệu';
        
        if (responseTime < 60) {
            return `${responseTime} phút`;
        } else if (responseTime < 1440) {
            return `${Math.round(responseTime / 60)} giờ`;
        } else {
            return `${Math.round(responseTime / 1440)} ngày`;
        }
    }

    generateStarHTML(rating) {
        let html = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= Math.floor(rating)) {
                html += '<i class="fas fa-star"></i>';
            } else if (i - 0.5 <= rating) {
                html += '<i class="fas fa-star-half-alt"></i>';
            } else {
                html += '<i class="far fa-star"></i>';
            }
        }
        return html;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

/**
 * Global Functions for Button Actions
 */

// Toggle favorite status
async function toggleFavorite() {
    if (!window.tutorProfilePage) return;
    
    const currentUser = Auth.getCurrentUser();
    if (!currentUser) {
        UI.showToast('Vui lòng đăng nhập để sử dụng tính năng này', 'warning');
        return;
    }

    try {
        const method = window.tutorProfilePage.favoriteStatus ? 'DELETE' : 'POST';
        const response = await API.request(method, `/api/users/favorites/${window.tutorProfilePage.tutorId}`);
        
        if (response.success) {
            window.tutorProfilePage.favoriteStatus = !window.tutorProfilePage.favoriteStatus;
            window.tutorProfilePage.updateFavoriteButton();
            
            const message = window.tutorProfilePage.favoriteStatus 
                ? 'Đã thêm vào danh sách yêu thích'
                : 'Đã xóa khỏi danh sách yêu thích';
            UI.showToast(message, 'success');
        }
    } catch (error) {
        console.error('Error toggling favorite:', error);
        UI.showToast('Có lỗi xảy ra, vui lòng thử lại', 'error');
    }
}

// Contact tutor
async function contactTutor() {
    if (!window.tutorProfilePage) return;
    
    const currentUser = Auth.getCurrentUser();
    if (!currentUser) {
        UI.showToast('Vui lòng đăng nhập để liên hệ gia sư', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }

    // For now, redirect to messaging or show contact info
    UI.showToast('Tính năng nhắn tin đang được phát triển', 'info');
    
    // Could open a modal with contact form or redirect to messaging page
    // window.location.href = `messaging.html?tutor=${window.tutorProfilePage.tutorId}`;
}

/**
 * Initialize when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    window.tutorProfilePage = new TutorProfilePage();
});