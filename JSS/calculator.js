// js/calculator.js - Complete working calculator

class FeesCalculator {
    constructor() {
        this.selectedCourses = [];
        this.courses = {
            'First Aid': { fee: 1500, duration: '6-month' },
            'Sewing': { fee: 1500, duration: '6-month' },
            'Landscaping': { fee: 1500, duration: '6-month' },
            'Life Skills': { fee: 1500, duration: '6-month' },
            'Child Minding': { fee: 750, duration: '6-week' },
            'Cooking': { fee: 750, duration: '6-week' },
            'Garden Maintenance': { fee: 750, duration: '6-week' }
        };
        this.init();
    }
    
    init() {
        console.log('Initializing calculator...');
        this.loadStoredCourses();
        this.initializeEventListeners();
        this.updateDisplay();
    }
    
    loadStoredCourses() {
        const storedCourse = sessionStorage.getItem('selectedCourse');
        if (storedCourse && this.courses[storedCourse]) {
            this.addCourse(storedCourse);
            sessionStorage.removeItem('selectedCourse');
        }
    }
    
    initializeEventListeners() {
        console.log('Setting up event listeners...');
        
        // Add course button
        const addCourseBtn = document.getElementById('add-course-btn');
        if (addCourseBtn) {
            addCourseBtn.addEventListener('click', () => this.handleAddCourse());
        }
        
        // Course select enter key
        const courseSelect = document.getElementById('course-select');
        if (courseSelect) {
            courseSelect.addEventListener('change', () => {
                if (courseSelect.value) {
                    this.handleAddCourse();
                }
            });
        }
        
        // Checkboxes
        document.querySelectorAll('.course-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const courseName = e.target.value;
                if (e.target.checked) {
                    this.addCourse(courseName);
                } else {
                    this.removeCourseByName(courseName);
                }
            });
        });
        
        // Clear button
        const clearBtn = document.getElementById('clear-calculator');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearAllCourses());
        }
    }
    
    handleAddCourse() {
        const courseSelect = document.getElementById('course-select');
        if (courseSelect && courseSelect.value) {
            this.addCourse(courseSelect.value);
            courseSelect.selectedIndex = 0; // Reset selection
        }
    }
    
    addCourse(courseName) {
        console.log('Adding course:', courseName);
        
        // Check if course already exists
        const existingIndex = this.selectedCourses.findIndex(course => course.name === courseName);
        
        if (existingIndex !== -1) {
            // Increase quantity if course already exists
            this.selectedCourses[existingIndex].quantity += 1;
        } else {
            // Add new course
            this.selectedCourses.push({
                id: Date.now() + Math.random(),
                name: courseName,
                price: this.courses[courseName].fee,
                quantity: 1
            });
        }
        
        this.updateDisplay();
        this.showNotification(`"${courseName}" added to calculation`, 'success');
    }
    
    removeCourseByName(courseName) {
        const courseIndex = this.selectedCourses.findIndex(course => course.name === courseName);
        if (courseIndex !== -1) {
            this.selectedCourses.splice(courseIndex, 1);
            this.updateDisplay();
        }
    }
    
    removeCourse(courseId) {
        this.selectedCourses = this.selectedCourses.filter(course => course.id !== courseId);
        this.updateDisplay();
    }
    
    updateCourseQuantity(courseId, quantity) {
        const course = this.selectedCourses.find(c => c.id === courseId);
        if (course) {
            course.quantity = Math.max(1, Math.min(10, parseInt(quantity) || 1));
            this.updateDisplay();
        }
    }
    
    calculateTotal() {
        return this.selectedCourses.reduce((total, course) => {
            return total + (course.price * course.quantity);
        }, 0);
    }
    
    calculateDiscount() {
        const courseCount = this.selectedCourses.length;
        let discountRate = 0;
        
        if (courseCount === 2) discountRate = 0.05;
        else if (courseCount === 3) discountRate = 0.10;
        else if (courseCount >= 4) discountRate = 0.15;
        
        const grossTotal = this.calculateTotal();
        const discountAmount = grossTotal * discountRate;
        const netTotal = grossTotal - discountAmount;
        
        return {
            courseCount,
            grossTotal,
            discountRate: discountRate * 100,
            discountAmount,
            netTotal
        };
    }
    
    updateDisplay() {
        console.log('Updating display...', this.selectedCourses);
        
        const calculation = this.calculateDiscount();
        
        // Update summary elements
        document.getElementById('course-count').textContent = calculation.courseCount;
        document.getElementById('gross-fee').textContent = this.formatCurrency(calculation.grossTotal);
        document.getElementById('discount-rate').textContent = calculation.discountRate + '%';
        document.getElementById('net-fee').textContent = this.formatCurrency(calculation.netTotal);
        
        // Update main total
        const totalElement = document.getElementById('total-cost');
        if (totalElement) {
            totalElement.textContent = this.formatCurrency(calculation.netTotal);
        }
        
        // Update payment options
        this.updatePaymentOptions(calculation.netTotal);
        
        // Update course list
        this.updateCourseList();
        
        // Update checkbox states
        this.updateCheckboxStates();
    }
    
    updateCourseList() {
        const courseList = document.getElementById('course-list');
        if (!courseList) return;
        
        if (this.selectedCourses.length === 0) {
            courseList.innerHTML = `
                <div class="no-courses text-gray-500 text-center py-12 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                    <i class="fas fa-calculator text-5xl mb-4 text-gray-400"></i>
                    <p class="text-lg mb-2">No courses selected yet</p>
                    <p class="text-sm">Use the dropdown above or checkboxes below to add courses</p>
                </div>
            `;
            return;
        }
        
        courseList.innerHTML = `
            <h4 class="text-xl font-semibold mb-4 text-dark-blue border-b pb-2">Selected Courses</h4>
            ${this.selectedCourses.map(course => `
                <div class="course-list-item bg-white p-4 rounded-lg border border-gray-200 mb-3 shadow-sm" data-course-id="${course.id}">
                    <div class="flex justify-between items-center">
                        <div class="flex-1">
                            <div class="font-semibold text-dark-blue text-lg">${course.name}</div>
                            <div class="text-sm text-gray-600">${this.courses[course.name].duration} • ${this.formatCurrency(course.price)} each</div>
                        </div>
                        <div class="flex items-center space-x-4">
                            <div class="flex items-center border border-gray-300 rounded-lg">
                                <button class="quantity-btn decrease bg-gray-100 w-8 h-8 flex items-center justify-center hover:bg-gray-200 transition-colors" data-course-id="${course.id}">-</button>
                                <input type="number" class="course-quantity w-12 h-8 text-center border-x border-gray-300" value="${course.quantity}" min="1" max="10" data-course-id="${course.id}">
                                <button class="quantity-btn increase bg-gray-100 w-8 h-8 flex items-center justify-center hover:bg-gray-200 transition-colors" data-course-id="${course.id}">+</button>
                            </div>
                            <div class="font-semibold text-dark-green text-lg min-w-24 text-right">
                                ${this.formatCurrency(course.price * course.quantity)}
                            </div>
                            <button class="btn-remove text-red-500 hover:text-red-700 ml-2 transition-colors" data-course-id="${course.id}" title="Remove course">
                                <i class="fas fa-times text-lg"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')}
        `;
        
        // Attach events to dynamic elements
        this.attachCourseListEvents();
    }
    
    attachCourseListEvents() {
        // Quantity inputs
        document.querySelectorAll('.course-quantity').forEach(input => {
            input.addEventListener('change', (e) => {
                const courseId = e.target.getAttribute('data-course-id');
                const quantity = e.target.value;
                this.updateCourseQuantity(courseId, quantity);
            });
        });
        
        // Quantity buttons
        document.querySelectorAll('.quantity-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const courseId = e.target.closest('.quantity-btn').getAttribute('data-course-id');
                const isIncrease = e.target.closest('.quantity-btn').classList.contains('increase');
                const course = this.selectedCourses.find(c => c.id === courseId);
                
                if (course) {
                    if (isIncrease && course.quantity < 10) {
                        course.quantity += 1;
                    } else if (!isIncrease && course.quantity > 1) {
                        course.quantity -= 1;
                    }
                    this.updateDisplay();
                }
            });
        });
        
        // Remove buttons
        document.querySelectorAll('.btn-remove').forEach(button => {
            button.addEventListener('click', (e) => {
                const courseId = e.target.closest('.btn-remove').getAttribute('data-course-id');
                this.removeCourse(courseId);
            });
        });
    }
    
    updatePaymentOptions(totalAmount) {
        const paymentOptions = document.getElementById('payment-options');
        if (!paymentOptions) return;
        
        if (totalAmount > 0) {
            paymentOptions.style.display = 'block';
            document.getElementById('payment-single').textContent = this.formatCurrency(totalAmount);
            document.getElementById('payment-three').textContent = this.formatCurrency(totalAmount / 3);
            document.getElementById('payment-six').textContent = this.formatCurrency(totalAmount / 6);
        } else {
            paymentOptions.style.display = 'none';
        }
    }
    
    updateCheckboxStates() {
        document.querySelectorAll('.course-checkbox').forEach(checkbox => {
            const courseName = checkbox.value;
            const isSelected = this.selectedCourses.some(course => course.name === courseName);
            checkbox.checked = isSelected;
            
            // Update label styling
            const label = checkbox.closest('.course-checkbox-label');
            if (label) {
                label.classList.toggle('checked', isSelected);
            }
        });
    }
    
    clearAllCourses() {
        this.selectedCourses = [];
        this.updateDisplay();
        this.showNotification('All courses cleared', 'info');
    }
    
    formatCurrency(amount) {
        return 'R' + amount.toLocaleString('en-ZA', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }
    
    showNotification(message, type = 'info') {
        // Remove existing notifications
        document.querySelectorAll('.calculator-notification').forEach(el => el.remove());
        
        const notification = document.createElement('div');
        notification.className = `calculator-notification calculator-notification-${type}`;
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} mr-2"></i>
                ${message}
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
}

// Initialize when DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing calculator...');
    window.feesCalculator = new FeesCalculator();
});



// CODE ATTRIBUTION 
// TITLE: Responsive Navigation Bar Example 
// AUTHOR: W3Schools Online Web Tutorials 
// DATE: Accessed on 31 October 2025 
// VERSION: Example available on W3Schools Responsive Navigation Bar Tutorial 
// AVAILABLE: https://www.w3schools.com/howto/howto_js_topnav_responsive.asp 