// js/navigation.js - Updated with course data integration

class NavigationManager {
    constructor() {
        this.currentPage = this.getCurrentPage();
        this.init();
    }
    
    // Get current page name
    getCurrentPage() {
        const path = window.location.pathname;
        return path.split('/').pop() || 'index.html';
    }
    
    // Set active navigation link
    setActiveNavLink() {
        const navLinks = document.querySelectorAll('.nav-link');
        const currentPage = this.currentPage;
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            
            // Remove file extension for comparison
            const linkHref = link.getAttribute('href').replace('.html', '');
            const currentPageNoExt = currentPage.replace('.html', '');
            
            // Handle index page specially
            if (currentPageNoExt === 'index' && (linkHref === 'index' || linkHref === '')) {
                link.classList.add('active');
            } 
            // Handle other pages
            else if (currentPageNoExt !== 'index' && linkHref === currentPageNoExt) {
                link.classList.add('active');
            }
            // Handle course summary pages
            else if (currentPageNoExt === 'courses' && linkHref === 'courses') {
                link.classList.add('active');
            }
        });
    }
    
    // Initialize navigation
    init() {
        this.setActiveNavLink();
        console.log('Navigation manager initialized');
    }
}

// Course navigation functions
const courseNavigation = {
    // Navigate to calculator with pre-selected course
    navigateToCalculatorWithCourse: (courseName) => {
        // Store course in sessionStorage for calculator page
        sessionStorage.setItem('selectedCourse', courseName);
        
        // Show confirmation
        const confirmation = document.createElement('div');
        confirmation.className = 'course-selection-confirmation';
        confirmation.innerHTML = `
            <div class="confirmation-message">
                <p>"${courseName}" has been added to calculator</p>
                <button class="btn-confirm">Go to Calculator</button>
                <button class="btn-cancel">Continue Browsing</button>
            </div>
        `;
        
        // Add styles
        if (!document.querySelector('#confirmation-styles')) {
            const styles = document.createElement('style');
            styles.id = 'confirmation-styles';
            styles.textContent = `
                .course-selection-confirmation {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.7);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 10000;
                }
                .confirmation-message {
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    text-align: center;
                    max-width: 400px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                }
                .confirmation-message p {
                    margin-bottom: 20px;
                    font-size: 18px;
                }
                .btn-confirm, .btn-cancel {
                    padding: 10px 20px;
                    margin: 0 10px;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-weight: 600;
                }
                .btn-confirm {
                    background: var(--color-dark-green);
                    color: white;
                }
                .btn-cancel {
                    background: #e5e7eb;
                    color: var(--color-gray-dark);
                }
            `;
            document.head.appendChild(styles);
        }
        
        document.body.appendChild(confirmation);
        
        // Handle button clicks
        confirmation.querySelector('.btn-confirm').addEventListener('click', () => {
            window.location.href = 'calculator.html';
        });
        
        confirmation.querySelector('.btn-cancel').addEventListener('click', () => {
            document.body.removeChild(confirmation);
        });
    },
    
    // Initialize course buttons
    initializeCourseButtons: () => {
        const courseButtons = document.querySelectorAll('.course-btn[data-course]');
        
        courseButtons.forEach(button => {
            button.addEventListener('click', function() {
                const courseName = this.getAttribute('data-course');
                courseNavigation.navigateToCalculatorWithCourse(courseName);
            });
        });
    }
};

// Initialize navigation when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const navManager = new NavigationManager();
    
    // Initialize course navigation if on courses page
    if (document.querySelector('.course-btn[data-course]')) {
        courseNavigation.initializeCourseButtons();
    }
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NavigationManager, courseNavigation };
}


// CODE ATTRIBUTION 
// TITLE: Responsive Navigation Bar Example 
// AUTHOR: W3Schools Online Web Tutorials 
// DATE: Accessed on 31 October 2025 
// VERSION: Example available on W3Schools Responsive Navigation Bar Tutorial 
// AVAILABLE: https://www.w3schools.com/howto/howto_js_topnav_responsive.asp 