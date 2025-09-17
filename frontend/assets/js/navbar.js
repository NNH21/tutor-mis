// Enhanced Navbar Management for TutorMis

class NavbarManager {
    constructor() {
        this.header = document.querySelector('.header');
        this.mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
        this.navMenu = document.querySelector('.nav-menu');
        this.dropdownToggle = document.querySelector('.dropdown-toggle');
        this.dropdown = document.querySelector('.dropdown');
        this.lastScrollY = window.scrollY;
        
        this.init();
    }

    init() {
        this.setupScrollEffect();
        this.setupMobileMenu();
        this.setupDropdown();
        this.setupActiveLink();
        this.setupSmoothAnimations();
    }

    // Enhanced scroll effect with glassmorphism
    setupScrollEffect() {
        let ticking = false;

        const updateHeader = () => {
            const currentScrollY = window.scrollY;
            
            if (currentScrollY > 50) {
                this.header.classList.add('scrolled');
            } else {
                this.header.classList.remove('scrolled');
            }

            // Hide/show navbar on scroll (optional)
            if (currentScrollY > this.lastScrollY && currentScrollY > 200) {
                this.header.style.transform = 'translateY(-100%)';
            } else {
                this.header.style.transform = 'translateY(0)';
            }

            this.lastScrollY = currentScrollY;
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateHeader);
                ticking = true;
            }
        });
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