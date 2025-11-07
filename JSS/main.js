// js/main.js - Updated with Firebase integration and course data

// Course data from your provided logic
const courses = {
    'First Aid': { 
        id: 'fa', 
        duration: '6-month', 
        fee: 1500, 
        purpose: 'To provide first aid awareness and basic life support', 
        content: ['Wounds and bleeding', 'Burns and fractures', 'Emergency scene management', 'Cardio-Pulmonary Resuscitation (CPR)', 'Respiratory distress e.g., Choking, blocked airway'] 
    },
    'Sewing': { 
        id: 'se', 
        duration: '6-month', 
        fee: 1500, 
        purpose: 'To provide alterations and new garment tailoring services', 
        content: ['Types of stitches', 'Threading a sewing machine', 'Sewing buttons, zips, hems and seams', 'Alterations', 'Designing and sewing new garments'] 
    },
    'Landscaping': { 
        id: 'la', 
        duration: '6-month', 
        fee: 1500, 
        purpose: 'To provide landscaping services for new and established gardens', 
        content: ['Indigenous and exotic plants and trees', 'Fixed structures (fountains, statues, benches, tables, built-in braai)', 'Balancing of plants and trees in a garden', 'Aesthetics of plant shapes and colours', 'Garden layout'] 
    },
    'Life Skills': { 
        id: 'ls', 
        duration: '6-month', 
        fee: 1500, 
        purpose: 'To provide skills to navigate basic life necessities', 
        content: ['Opening a bank account', 'Basic labour law (know your rights)', 'Basic reading and writing literacy', 'Basic numeric literacy'] 
    },
    'Child Minding': { 
        id: 'cm', 
        duration: '6-week', 
        fee: 750, 
        purpose: 'To provide basic child and baby care', 
        content: ['birth to six-month old baby needs', 'seven-month to one year old needs', 'Toddler needs', 'Educational toys'] 
    },
    'Cooking': { 
        id: 'co', 
        duration: '6-week', 
        fee: 750, 
        purpose: 'To prepare and cook nutritious family meals', 
        content: ['Nutritional requirements for a healthy body', 'Types of protein, carbohydrates and vegetables', 'Planning meals', 'Tasty and nutritious recipes', 'Preparation and cooking of meals'] 
    },
    'Garden Maintenance': { 
        id: 'gm', 
        duration: '6-week', 
        fee: 750, 
        purpose: 'To provide basic knowledge of watering, pruning and planting in a domestic garden', 
        content: ['Pruning and propagation of plants', 'Planting techniques for different plant types'] 
    },
};

// Filter courses by duration
const sixMonthCourses = Object.keys(courses).filter(key => courses[key].duration === '6-month');
const sixWeekCourses = Object.keys(courses).filter(key => courses[key].duration === '6-week');

// Firebase initialization
let db, auth, userId = null;
let isFirebaseActive = false;

async function initializeFirebase() {
    try {
        // Import Firebase config
        const { firebaseConfig } = await import('../firebase/config.js');
        
        if (!firebaseConfig.projectId) {
            console.warn("Firebase Config Missing. Forms will work in demo mode only.");
            return;
        }

        // Dynamically import Firebase modules
        const { initializeApp } = await import('https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js');
        const { getAuth, signInAnonymously, onAuthStateChanged } = await import('https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js');
        const { getFirestore, addDoc, collection } = await import('https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js');

        const app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);

        onAuthStateChanged(auth, async (user) => {
            if (user) {
                userId = user.uid;
                isFirebaseActive = true;
                console.log("Firebase connected successfully");
                
                // Enable quote buttons if they exist
                const quoteBtn = document.getElementById('saveQuoteBtn');
                if (quoteBtn) quoteBtn.disabled = false;
            } else {
                // Sign in anonymously if no user is found
                await signInAnonymously(auth);
            }
        });

    } catch (error) {
        console.error("Firebase initialization failed:", error);
    }
}

// Quote submission function
async function saveQuoteRequest(requestData) {
    if (!db || !userId || !isFirebaseActive) {
        displayMessage("Note: Database not active. This is a demo submission.", 'info');
        // Simulate successful submission for demo
        setTimeout(() => {
            displayMessage("Quote request submitted successfully! We will contact you shortly.", 'success');
            document.getElementById('quote-form')?.reset();
        }, 1000);
        return;
    }

    try {
        requestData.userId = userId;
        requestData.timestamp = new Date();

        const quoteRef = collection(db, 'quote_requests');
        await addDoc(quoteRef, requestData);
        displayMessage("Quote request submitted successfully! We will contact you shortly.", 'success');
        document.getElementById('quote-form').reset();
    } catch (e) {
        console.error("Error saving document: ", e);
        displayMessage("Error submitting quote request. Please try again.", 'error');
    }
}

function displayMessage(message, type) {
    const statusDiv = document.getElementById('apiMessage') || createMessageElement();
    statusDiv.textContent = message;
    statusDiv.className = `p-3 mt-4 text-sm font-medium rounded-lg ${
        type === 'success' ? 'bg-green-100 text-green-800' : 
        type === 'error' ? 'bg-red-100 text-red-800' :
        'bg-blue-100 text-blue-800'
    }`;
    statusDiv.classList.remove('hidden');
    
    setTimeout(() => {
        statusDiv.classList.add('hidden');
    }, 5000);
}

function createMessageElement() {
    const div = document.createElement('div');
    div.id = 'apiMessage';
    div.className = 'hidden';
    document.body.appendChild(div);
    return div;
}

// Mobile Menu Toggle Functionality
function initializeMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            // Change icon based on state
            const icon = this.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
}

// Smooth Scrolling for Navigation Links
function initializeSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Tab Functionality
function initializeTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked button
            btn.classList.add('active');
            
            // Show corresponding content
            const tabId = btn.getAttribute('data-tab');
            const targetContent = document.getElementById(`${tabId}-content`);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}

// Form Submission Handler
function initializeForms() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Basic form validation
            const inputs = this.querySelectorAll('input[required], textarea[required]');
            let isValid = true;
            
            inputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#ef4444';
                } else {
                    input.style.borderColor = '';
                }
            });
            
            if (isValid) {
                // For contact forms, use the saveQuoteRequest function
                if (this.id === 'quote-form') {
                    const formData = new FormData(this);
                    const requestData = {
                        name: formData.get('name') || document.getElementById('name')?.value,
                        email: formData.get('email') || document.getElementById('email')?.value,
                        phone: formData.get('phone') || document.getElementById('phone')?.value,
                        message: formData.get('message') || document.getElementById('message')?.value
                    };
                    saveQuoteRequest(requestData);
                } else {
                    // For other forms, show success message
                    displayMessage('Form submitted successfully!', 'success');
                    this.reset();
                }
            } else {
                displayMessage('Please fill in all required fields.', 'error');
            }
        });
    });
}

// Animation on scroll
function initializeAnimations() {
    const animateOnScroll = () => {
        const elements = document.querySelectorAll('.course-card, .about-content, .calculator-container');
        
        elements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const elementVisible = 150;
            
            if (elementTop < window.innerHeight - elementVisible) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };
    
    // Set initial styles for animated elements
    const animatedElements = document.querySelectorAll('.course-card, .about-content, .calculator-container');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    
    // Run on load and scroll
    window.addEventListener('load', animateOnScroll);
    window.addEventListener('scroll', animateOnScroll);
}

// Course card interaction
function initializeCourseInteractions() {
    const courseCards = document.querySelectorAll('.course-card');
    
    courseCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeMobileMenu();
    initializeSmoothScrolling();
    initializeTabs();
    initializeForms();
    initializeAnimations();
    initializeCourseInteractions();
    
    // Initialize Firebase
    initializeFirebase();
    
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();
    
    console.log('Empowering Nations website initialized');
});

// Utility functions
const utils = {
    // Format currency (South African Rand)
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('en-ZA', {
            style: 'currency',
            currency: 'ZAR'
        }).format(amount);
    },
    
    // Get course data
    getCourses: () => courses,
    getSixMonthCourses: () => sixMonthCourses,
    getSixWeekCourses: () => sixWeekCourses,
    
    // Calculate fees with discount
    calculateFees: (selectedCourses) => {
        const count = selectedCourses.length;
        let grossFee = 0;

        selectedCourses.forEach(courseName => {
            grossFee += courses[courseName].fee;
        });

        let discountRate = 0;
        if (count === 2) {
            discountRate = 0.05; // 5%
        } else if (count === 3) {
            discountRate = 0.10; // 10%
        } else if (count >= 4) {
            discountRate = 0.15; // 15%
        }

        const discountAmount = grossFee * discountRate;
        const netFee = grossFee - discountAmount;

        return {
            count,
            grossFee,
            discountRate: discountRate * 100,
            discountAmount,
            netFee
        };
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { utils, saveQuoteRequest, courses, sixMonthCourses, sixWeekCourses };
}



// CODE ATTRIBUTION 
// TITLE: Responsive Navigation Bar Example 
// AUTHOR: W3Schools Online Web Tutorials 
// DATE: Accessed on 31 October 2025 
// VERSION: Example available on W3Schools Responsive Navigation Bar Tutorial 
// AVAILABLE: https://www.w3schools.com/howto/howto_js_topnav_responsive.asp 