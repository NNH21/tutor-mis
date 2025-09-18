// Enhanced Navbar Management for TutorMis with Role-based Navigation

class NavbarManager {
    constructor() {
        this.user = null;
        this.navItems = {
            guest: [
                { href: '../index.html', icon: 'fas fa-home', text: 'Trang chủ' },
                { href: '../pages/find-tutors.html', icon: 'fas fa-search', text: 'Tìm gia sư' },
                { href: '../pages/login.html', icon: 'fas fa-sign-in-alt', text: 'Đăng nhập' },
                { href: '../pages/register.html', icon: 'fas fa-user-plus', text: 'Đăng ký' }
            ],
            student: [
                { href: '../index.html', icon: 'fas fa-home', text: 'Trang chủ' },
                { href: '../pages/dashboard.html', icon: 'fas fa-tachometer-alt', text: 'Dashboard' },
                { href: '../pages/find-tutors.html', icon: 'fas fa-search', text: 'Tìm gia sư' },
                { href: '../pages/my-bookings.html', icon: 'fas fa-calendar-check', text: 'Lịch học' }
            ],
            parent: [
                { href: '../index.html', icon: 'fas fa-home', text: 'Trang chủ' },
                { href: '../pages/dashboard.html', icon: 'fas fa-tachometer-alt', text: 'Dashboard' },
                { href: '../pages/find-tutors.html', icon: 'fas fa-search', text: 'Tìm gia sư' },
                { href: '../pages/my-bookings.html', icon: 'fas fa-calendar-check', text: 'Lịch học con' }
            ],
            tutor: [
                { href: '../index.html', icon: 'fas fa-home', text: 'Trang chủ' },
                { href: '../pages/dashboard.html', icon: 'fas fa-tachometer-alt', text: 'Dashboard' },
                { href: '../pages/tutor-profile.html', icon: 'fas fa-user-tie', text: 'Hồ sơ gia sư' },
                { href: '../pages/my-classes.html', icon: 'fas fa-chalkboard-teacher', text: 'Lớp học' }
            ],
            admin: [
                { href: '../index.html', icon: 'fas fa-home', text: 'Trang chủ' },
                { href: '../pages/dashboard.html', icon: 'fas fa-tachometer-alt', text: 'Dashboard' },
                { href: '../pages/admin.html', icon: 'fas fa-cogs', text: 'Quản lý' },
                { href: '../pages/find-tutors.html', icon: 'fas fa-search', text: 'Tìm gia sư' }
            ]
        };
    }

    init() {
        this.loadUserData();
        this.renderNavigation();
        this.setupEventListeners();
        this.handleActiveStates();
        this.setupScrollEffect();
    }

    loadUserData() {
        try {
            if (typeof Auth !== 'undefined') {
                this.user = Auth.getCurrentUser();
            } else {
                const userData = localStorage.getItem('user');
                this.user = userData ? JSON.parse(userData) : null;
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            this.user = null;
        }
    }

    getUserRole() {
        return this.user?.role || 'guest';
    }

    renderNavigation() {
        const userRole = this.getUserRole();
        const navLinksContainer = document.querySelector('.nav-links');
        const userSection = document.querySelector('.nav-user');
        
        if (!navLinksContainer) return;

        // Clear existing nav links
        navLinksContainer.innerHTML = '';

        // Get nav items for current role
        const roleNavItems = this.navItems[userRole] || this.navItems.guest;

        // Render navigation items
        roleNavItems.forEach(item => {
            const navLink = document.createElement('a');
            navLink.href = item.href;
            navLink.className = 'nav-link';
            navLink.innerHTML = `
                <i class="${item.icon}"></i>
                <span>${item.text}</span>
            `;
            navLinksContainer.appendChild(navLink);
        });

        // Handle user section
        if (userSection) {
            this.renderUserSection(userSection);
        }
    }

    renderUserSection(userSection) {
        if (this.user) {
            const userName = this.user.displayName || this.user.fullName || this.user.email || 'User';
            const userAvatar = this.user.avatar || '../assets/images/default-avatar.svg';
            const userRole = this.getUserRole();

            userSection.innerHTML = `
                <div class="user-dropdown">
                    <button class="user-btn" id="userBtn">
                        <img src="${userAvatar}" alt="Avatar" class="user-avatar" id="userAvatar">
                        <span class="user-name" id="userName">${userName}</span>
                        <span class="user-role">${this.translateRole(userRole)}</span>
                        <i class="fas fa-chevron-down"></i>
                    </button>
                    <div class="dropdown-menu" id="userDropdown">
                        ${this.generateDropdownItems(userRole)}
                    </div>
                </div>
            `;
            this.setupDropdownListeners();
        } else {
            userSection.innerHTML = `
                <div class="auth-buttons">
                    <a href="../pages/login.html" class="btn btn-outline">
                        <i class="fas fa-sign-in-alt"></i>
                        Đăng nhập
                    </a>
                    <a href="../pages/register.html" class="btn btn-primary">
                        <i class="fas fa-user-plus"></i>
                        Đăng ký
                    </a>
                </div>
            `;
        }
    }

    generateDropdownItems(userRole) {
        const commonItems = [
            { href: '../pages/profile.html', icon: 'fas fa-user', text: 'Hồ sơ cá nhân' },
            { href: '../pages/settings.html', icon: 'fas fa-cog', text: 'Cài đặt' }
        ];

        const roleSpecificItems = {
            student: [
                { href: '../pages/my-bookings.html', icon: 'fas fa-calendar-check', text: 'Lịch học của tôi' },
                { href: '../pages/favorites.html', icon: 'fas fa-heart', text: 'Gia sư yêu thích' }
            ],
            parent: [
                { href: '../pages/my-bookings.html', icon: 'fas fa-calendar-check', text: 'Lịch học con' },
                { href: '../pages/children.html', icon: 'fas fa-child', text: 'Quản lý con' }
            ],
            tutor: [
                { href: '../pages/tutor-profile.html', icon: 'fas fa-user-tie', text: 'Hồ sơ gia sư' },
                { href: '../pages/my-classes.html', icon: 'fas fa-chalkboard-teacher', text: 'Lớp học' },
                { href: '../pages/earnings.html', icon: 'fas fa-dollar-sign', text: 'Thu nhập' }
            ],
            admin: [
                { href: '../pages/admin.html', icon: 'fas fa-cogs', text: 'Quản lý hệ thống' },
                { href: '../pages/admin-users.html', icon: 'fas fa-users', text: 'Quản lý người dùng' }
            ]
        };

        const items = [...(roleSpecificItems[userRole] || []), ...commonItems];
        
        return items.map(item => `
            <a href="${item.href}" class="dropdown-item">
                <i class="${item.icon}"></i>
                ${item.text}
            </a>
        `).join('') + `
            <div class="dropdown-divider"></div>
            <a href="#" class="dropdown-item" onclick="navbarManager.handleLogout()">
                <i class="fas fa-sign-out-alt"></i>
                Đăng xuất
            </a>
        `;
    }

    translateRole(role) {
        const roleTranslations = {
            student: 'Học sinh',
            parent: 'Phụ huynh',
            tutor: 'Gia sư',
            admin: 'Quản trị viên',
            guest: 'Khách'
        };
        return roleTranslations[role] || role;
    }

    setupDropdownListeners() {
        const userBtn = document.getElementById('userBtn');
        const dropdown = document.getElementById('userDropdown');

        if (userBtn && dropdown) {
            userBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropdown.classList.toggle('show');
            });

            document.addEventListener('click', (e) => {
                if (!userBtn.contains(e.target) && !dropdown.contains(e.target)) {
                    dropdown.classList.remove('show');
                }
            });
        }
    }

    setupEventListeners() {
        // Mobile menu toggle
        const mobileToggle = document.querySelector('.mobile-toggle');
        const navMenu = document.querySelector('.nav-menu');

        if (mobileToggle && navMenu) {
            mobileToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                mobileToggle.classList.toggle('active');
            });
        }

        // Close mobile menu when clicking on links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                if (navMenu) navMenu.classList.remove('active');
                if (mobileToggle) mobileToggle.classList.remove('active');
            });
        });

        // Listen for auth state changes
        document.addEventListener('authStateChanged', (e) => {
            this.user = e.detail.user;
            this.renderNavigation();
        });
    }

    setupScrollEffect() {
        const header = document.querySelector('.header');
        if (!header) return;

        window.addEventListener('scroll', () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            header.classList.toggle('scrolled', scrollTop > 100);
        });
    }

    handleActiveStates() {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.nav-link');

        navLinks.forEach(link => {
            const linkPath = new URL(link.href).pathname;
            if (currentPath === linkPath || 
                (currentPath.endsWith('/') && linkPath === currentPath.slice(0, -1)) ||
                (linkPath.endsWith('/') && currentPath === linkPath.slice(0, -1))) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    handleLogout() {
        if (typeof Auth !== 'undefined') {
            Auth.logout();
        } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '../pages/login.html';
        }
    }

    refresh() {
        this.loadUserData();
        this.renderNavigation();
        this.handleActiveStates();
    }
}

    // Enhanced mobile menu with stagger animation
    setupMobileMenu() {
        if (!this.mobileMenuToggle || !this.navMenu) return;

        this.mobileMenuToggle.addEventListener('click', () => {
            this.toggleMobileMenu();
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.header.contains(e.target) && this.navMenu.classList.contains('active')) {
                this.closeMobileMenu();
            }
        });

        // Close mobile menu on window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth >= 768) {
                this.closeMobileMenu();
            }
        });
    }

    toggleMobileMenu() {
        this.mobileMenuToggle.classList.toggle('active');
        this.navMenu.classList.toggle('active');
        
        // Animate menu items with stagger effect
        const navLinks = this.navMenu.querySelectorAll('.nav-link');
        if (this.navMenu.classList.contains('active')) {
            navLinks.forEach((link, index) => {
                link.style.animationDelay = `${index * 0.1}s`;
                link.classList.add('animate-in');
            });
        } else {
            navLinks.forEach(link => {
                link.classList.remove('animate-in');
            });
        }

        // Prevent body scroll when menu is open
        document.body.style.overflow = this.navMenu.classList.contains('active') ? 'hidden' : '';
    }

    closeMobileMenu() {
        this.mobileMenuToggle.classList.remove('active');
        this.navMenu.classList.remove('active');
        document.body.style.overflow = '';
        
        const navLinks = this.navMenu.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.classList.remove('animate-in');
        });
    }

    // Enhanced dropdown with smooth animations
    setupDropdown() {
        if (!this.dropdownToggle || !this.dropdown) return;

        this.dropdownToggle.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleDropdown();
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.dropdown.contains(e.target)) {
                this.closeDropdown();
            }
        });

        // Close dropdown on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeDropdown();
            }
        });
    }

    toggleDropdown() {
        this.dropdown.classList.toggle('active');
        
        // Animate dropdown items
        if (this.dropdown.classList.contains('active')) {
            const dropdownItems = this.dropdown.querySelectorAll('.dropdown-item');
            dropdownItems.forEach((item, index) => {
                item.style.animationDelay = `${index * 0.05}s`;
                item.classList.add('animate-in');
            });
        }
    }

    closeDropdown() {
        this.dropdown.classList.remove('active');
        const dropdownItems = this.dropdown.querySelectorAll('.dropdown-item');
        dropdownItems.forEach(item => {
            item.classList.remove('animate-in');
        });
    }

    // Set active link based on current page
    setupActiveLink() {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            
            const linkPath = link.getAttribute('href');
            if (currentPath.includes(linkPath) || 
                (currentPath === '/' && linkPath === 'index.html') ||
                (currentPath.includes('index.html') && linkPath === 'index.html')) {
                link.classList.add('active');
            }
        });
    }

    // Add smooth animations and micro-interactions
    setupSmoothAnimations() {
        // Add ripple effect to buttons
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(button => {
            button.addEventListener('click', this.createRipple);
        });

        // Add hover sound effect (optional)
        const interactiveElements = document.querySelectorAll('.nav-link, .btn, .dropdown-item');
        interactiveElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                element.style.transform = element.style.transform || '';
            });
        });
    }

    // Ripple effect for buttons
    createRipple(event) {
        const button = event.currentTarget;
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        button.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    // Public methods for external use
    showNotification(message, type = 'info') {
        // This can be used to show navbar notifications
        console.log(`Navbar notification: ${message} (${type})`);
    }

    updateUserInfo(user) {
        const userName = document.querySelector('#user-name');
        const userAvatar = document.querySelector('#user-avatar');
        
        if (userName && user.name) {
            userName.textContent = user.name;
        }
        
        if (userAvatar && user.avatar) {
            userAvatar.src = user.avatar;
        }
    }
}

// CSS for animations (will be added to main.css)
const navbarAnimationCSS = `
@keyframes slideInDown {
    from {
        opacity: 0;
        transform: translateY(-20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.nav-link.animate-in {
    animation: slideInDown 0.3s ease-out forwards;
}

.dropdown-item.animate-in {
    animation: fadeInUp 0.2s ease-out forwards;
}

.ripple {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.6);
    transform: scale(0);
    animation: ripple-animation 0.6s linear;
    pointer-events: none;
}

@keyframes ripple-animation {
    to {
        transform: scale(4);
        opacity: 0;
    }
}
`;

// Initialize navbar when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Add animation CSS
    const style = document.createElement('style');
    style.textContent = navbarAnimationCSS;
    document.head.appendChild(style);
    
    // Initialize navbar manager
    window.navbarManager = new NavbarManager();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NavbarManager;
}