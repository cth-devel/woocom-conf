// Main JavaScript functionality for WooCommerce Configuration Form

class WooCommerceForm {
    constructor() {
        this.currentSection = 1;
        this.totalSections = 16;
        this.formData = {};
        this.init();
    }

    init() {
        this.loadFormData();
        this.createNavigationTabs();
        this.bindEvents();
        this.updateProgress();
        this.setupFormValidation();
        this.setupColorPickers();
        this.setupConditionalFields();
    }

    // Create navigation tabs dynamically
    createNavigationTabs() {
        const navTabs = document.getElementById('navTabs');
        const sections = [
            { id: 1, title: 'Business', icon: 'fas fa-building' },
            { id: 2, title: 'Branding', icon: 'fas fa-palette' },
            { id: 3, title: 'Products', icon: 'fas fa-shopping-bag' },
            { id: 4, title: 'Homepage', icon: 'fas fa-home' },
            { id: 5, title: 'Pages', icon: 'fas fa-file-alt' },
            { id: 6, title: 'E-commerce', icon: 'fas fa-shopping-cart' },
            { id: 7, title: 'Marketing', icon: 'fas fa-bullhorn' },
            { id: 8, title: 'Images', icon: 'fas fa-images' },
            { id: 9, title: 'Content', icon: 'fas fa-edit' },
            { id: 10, title: 'Technical', icon: 'fas fa-cogs' },
            { id: 11, title: 'Goals', icon: 'fas fa-target' },
            { id: 12, title: 'Audience', icon: 'fas fa-users' },
            { id: 13, title: 'Timeline', icon: 'fas fa-calendar' },
            { id: 14, title: 'Budget', icon: 'fas fa-dollar-sign' },
            { id: 15, title: 'Additional', icon: 'fas fa-plus' },
            { id: 16, title: 'Checklist', icon: 'fas fa-check-circle' }
        ];

        sections.forEach(section => {
            const tab = document.createElement('div');
            tab.className = 'nav-tab';
            tab.id = `tab-${section.id}`;
            tab.innerHTML = `
                <i class="${section.icon}"></i>
                <span>${section.title}</span>
            `;
            tab.addEventListener('click', () => this.goToSection(section.id));
            navTabs.appendChild(tab);
        });

        this.updateTabStates();
    }

    // Bind event listeners
    bindEvents() {
        // Navigation buttons
        document.getElementById('prevBtn').addEventListener('click', () => this.previousSection());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextSection());
        document.getElementById('submitBtn').addEventListener('click', (e) => this.submitForm(e));

        // Form inputs
        const form = document.getElementById('woocommerceForm');
        form.addEventListener('input', (e) => this.handleInputChange(e));
        form.addEventListener('change', (e) => this.handleInputChange(e));

        // Auto-save on input
        form.addEventListener('input', () => this.saveFormData());
        form.addEventListener('change', () => this.saveFormData());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboardNavigation(e));
    }

    // Handle input changes
    handleInputChange(e) {
        const { name, value, type, checked } = e.target;
        
        if (type === 'radio' || type === 'checkbox') {
            if (checked) {
                this.formData[name] = value;
            }
        } else {
            this.formData[name] = value;
        }

        this.updateProgress();
        this.updateTabStates();
    }

    // Setup form validation
    setupFormValidation() {
        const requiredFields = document.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            field.addEventListener('blur', () => this.validateField(field));
            field.addEventListener('input', () => this.clearFieldError(field));
        });
    }

    // Validate individual field
    validateField(field) {
        const value = field.value.trim();
        const isValid = field.checkValidity();
        
        const inputGroup = field.closest('.input-group');
        if (inputGroup) {
            inputGroup.classList.remove('error', 'success');
            inputGroup.classList.add(isValid ? 'success' : 'error');
            
            // Remove existing error message
            const existingError = inputGroup.querySelector('.error-message');
            if (existingError) {
                existingError.remove();
            }
            
            // Add error message if invalid
            if (!isValid) {
                const errorMessage = document.createElement('div');
                errorMessage.className = 'error-message';
                errorMessage.innerHTML = `
                    <i class="fas fa-exclamation-circle"></i>
                    <span>${field.validationMessage}</span>
                `;
                inputGroup.appendChild(errorMessage);
            }
        }
        
        return isValid;
    }

    // Clear field error
    clearFieldError(field) {
        const inputGroup = field.closest('.input-group');
        if (inputGroup) {
            inputGroup.classList.remove('error');
            const errorMessage = inputGroup.querySelector('.error-message');
            if (errorMessage) {
                errorMessage.remove();
            }
        }
    }

    // Setup color pickers
    setupColorPickers() {
        const colorInputs = ['primaryColor', 'secondaryColor', 'accentColor'];
        
        colorInputs.forEach(colorId => {
            const colorInput = document.getElementById(colorId);
            const hexInput = document.getElementById(colorId + 'Hex');
            
            if (colorInput && hexInput) {
                colorInput.addEventListener('input', (e) => {
                    hexInput.value = e.target.value.toUpperCase();
                    this.formData[colorId] = e.target.value;
                });
                
                hexInput.addEventListener('input', (e) => {
                    const hexValue = e.target.value.replace('#', '');
                    if (/^[0-9A-F]{6}$/i.test(hexValue)) {
                        colorInput.value = '#' + hexValue;
                        this.formData[colorId] = '#' + hexValue;
                    }
                });
            }
        });
    }

    // Setup conditional fields
    setupConditionalFields() {
        // Business type other field
        const businessTypeRadios = document.querySelectorAll('input[name="businessType"]');
        const otherInput = document.getElementById('businessTypeOther');
        
        businessTypeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.value === 'other') {
                    otherInput.style.display = 'block';
                    otherInput.required = true;
                } else {
                    otherInput.style.display = 'none';
                    otherInput.required = false;
                    otherInput.value = '';
                }
            });
        });

        // Color scheme custom field
        const colorSchemeRadios = document.querySelectorAll('input[name="colorScheme"]');
        const customInput = document.getElementById('colorSchemeCustom');
        
        colorSchemeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.value === 'custom') {
                    customInput.style.display = 'block';
                    customInput.required = true;
                } else {
                    customInput.style.display = 'none';
                    customInput.required = false;
                    customInput.value = '';
                }
            });
        });

        // Product categories other field
        const productCategoryCheckboxes = document.querySelectorAll('input[name="productCategories"]');
        const productOtherInput = document.getElementById('productCategoriesOther');
        
        productCategoryCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                if (e.target.value === 'other' && e.target.checked) {
                    productOtherInput.style.display = 'block';
                    productOtherInput.required = true;
                } else if (e.target.value === 'other' && !e.target.checked) {
                    productOtherInput.style.display = 'none';
                    productOtherInput.required = false;
                    productOtherInput.value = '';
                }
            });
        });

        // Currency other field
        const currencySelect = document.getElementById('currency');
        const currencyOtherInput = document.getElementById('currencyOther');
        
        currencySelect.addEventListener('change', (e) => {
            if (e.target.value === 'other') {
                currencyOtherInput.style.display = 'block';
                currencyOtherInput.required = true;
            } else {
                currencyOtherInput.style.display = 'none';
                currencyOtherInput.required = false;
                currencyOtherInput.value = '';
            }
        });

        // Promotional banners custom field
        const promotionalCheckboxes = document.querySelectorAll('input[name="promotionalBanners"]');
        const promotionalOtherInput = document.getElementById('promotionalBannersCustom');
        
        promotionalCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                if (e.target.value === 'custom' && e.target.checked) {
                    promotionalOtherInput.style.display = 'block';
                    promotionalOtherInput.required = true;
                } else if (e.target.value === 'custom' && !e.target.checked) {
                    promotionalOtherInput.style.display = 'none';
                    promotionalOtherInput.required = false;
                    promotionalOtherInput.value = '';
                }
            });
        });

        // Payment methods other field
        const paymentCheckboxes = document.querySelectorAll('input[name="paymentMethods"]');
        const paymentOtherInput = document.getElementById('paymentMethodsOther');
        
        paymentCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                if (e.target.value === 'other' && e.target.checked) {
                    paymentOtherInput.style.display = 'block';
                    paymentOtherInput.required = true;
                } else if (e.target.value === 'other' && !e.target.checked) {
                    paymentOtherInput.style.display = 'none';
                    paymentOtherInput.required = false;
                    paymentOtherInput.value = '';
                }
            });
        });

        // Integrations other field
        const integrationCheckboxes = document.querySelectorAll('input[name="integrations"]');
        const integrationOtherInput = document.getElementById('integrationsOther');
        
        integrationCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                if (e.target.value === 'other' && e.target.checked) {
                    integrationOtherInput.style.display = 'block';
                    integrationOtherInput.required = true;
                } else if (e.target.value === 'other' && !e.target.checked) {
                    integrationOtherInput.style.display = 'none';
                    integrationOtherInput.required = false;
                    integrationOtherInput.value = '';
                }
            });
        });

        // Primary objectives other field
        const objectiveCheckboxes = document.querySelectorAll('input[name="primaryObjectives"]');
        const objectiveOtherInput = document.getElementById('primaryObjectivesOther');
        
        objectiveCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                if (e.target.value === 'other' && e.target.checked) {
                    objectiveOtherInput.style.display = 'block';
                    objectiveOtherInput.required = true;
                } else if (e.target.value === 'other' && !e.target.checked) {
                    objectiveOtherInput.style.display = 'none';
                    objectiveOtherInput.required = false;
                    objectiveOtherInput.value = '';
                }
            });
        });

        // Budget range custom field
        const budgetRadios = document.querySelectorAll('input[name="budgetRange"]');
        const budgetCustomInput = document.getElementById('budgetRangeCustom');
        
        budgetRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.value === 'custom') {
                    budgetCustomInput.style.display = 'block';
                    budgetCustomInput.required = true;
                } else {
                    budgetCustomInput.style.display = 'none';
                    budgetCustomInput.required = false;
                    budgetCustomInput.value = '';
                }
            });
        });
    }

    // Navigate to specific section
    goToSection(sectionNumber) {
        if (sectionNumber < 1 || sectionNumber > this.totalSections) return;
        
        // Hide current section
        const currentSection = document.querySelector('.form-section.active');
        if (currentSection) {
            currentSection.classList.remove('active');
        }
        
        // Show target section
        const targetSection = document.getElementById(`section-${sectionNumber}`);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionNumber;
            this.updateProgress();
            this.updateTabStates();
            this.updateNavigationButtons();
            
            // Scroll to top of form
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    // Go to next section
    nextSection() {
        if (this.validateCurrentSection()) {
            if (this.currentSection < this.totalSections) {
                this.goToSection(this.currentSection + 1);
            }
        }
    }

    // Go to previous section
    previousSection() {
        if (this.currentSection > 1) {
            this.goToSection(this.currentSection - 1);
        }
    }

    // Validate current section
    validateCurrentSection() {
        const currentSection = document.querySelector('.form-section.active');
        const requiredFields = currentSection.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        if (!isValid) {
            this.showToast('Please fill in all required fields', 'error');
        }
        
        return isValid;
    }

    // Update progress bar
    updateProgress() {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        const progress = (this.currentSection / this.totalSections) * 100;
        progressFill.style.width = `${progress}%`;
        progressText.textContent = `${Math.round(progress)}% Complete`;
    }

    // Update tab states
    updateTabStates() {
        for (let i = 1; i <= this.totalSections; i++) {
            const tab = document.getElementById(`tab-${i}`);
            if (tab) {
                tab.classList.remove('active', 'completed');
                
                if (i === this.currentSection) {
                    tab.classList.add('active');
                } else if (i < this.currentSection) {
                    tab.classList.add('completed');
                }
            }
        }
    }

    // Update navigation buttons
    updateNavigationButtons() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const submitBtn = document.getElementById('submitBtn');
        
        prevBtn.disabled = this.currentSection === 1;
        
        if (this.currentSection === this.totalSections) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'inline-flex';
        } else {
            nextBtn.style.display = 'inline-flex';
            submitBtn.style.display = 'none';
        }
    }

    // Handle keyboard navigation
    handleKeyboardNavigation(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.previousSection();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextSection();
                    break;
            }
        }
    }

    // Save form data to localStorage
    saveFormData() {
        const form = document.getElementById('woocommerceForm');
        const formData = new FormData(form);
        
        // Convert FormData to object
        const data = {};
        for (let [key, value] of formData.entries()) {
            if (data[key]) {
                // Handle multiple values (checkboxes)
                if (Array.isArray(data[key])) {
                    data[key].push(value);
                } else {
                    data[key] = [data[key], value];
                }
            } else {
                data[key] = value;
            }
        }
        
        // Merge with existing form data
        this.formData = { ...this.formData, ...data };
        
        // Save to localStorage
        localStorage.setItem('woocommerceFormData', JSON.stringify(this.formData));
    }

    // Load form data from localStorage
    loadFormData() {
        const savedData = localStorage.getItem('woocommerceFormData');
        if (savedData) {
            try {
                this.formData = JSON.parse(savedData);
                this.populateForm();
            } catch (e) {
                console.error('Error loading saved form data:', e);
            }
        }
    }

    // Populate form with saved data
    populateForm() {
        Object.keys(this.formData).forEach(key => {
            const element = document.querySelector(`[name="${key}"]`);
            if (element) {
                if (element.type === 'radio' || element.type === 'checkbox') {
                    element.checked = element.value === this.formData[key];
                } else {
                    element.value = this.formData[key];
                }
            }
        });
    }

    // Submit form
    async submitForm(e) {
        e.preventDefault();
        
        if (!this.validateCurrentSection()) {
            return;
        }
        
        // Show loading state
        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
        submitBtn.disabled = true;
        
        try {
            // Simulate form submission
            await this.simulateSubmission();
            
            this.showToast('Form submitted successfully!', 'success');
            
            // Clear saved data
            localStorage.removeItem('woocommerceFormData');
            
            // Reset form
            setTimeout(() => {
                document.getElementById('woocommerceForm').reset();
                this.formData = {};
                this.goToSection(1);
            }, 2000);
            
        } catch (error) {
            this.showToast('Error submitting form. Please try again.', 'error');
        } finally {
            // Restore button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    // Simulate form submission
    simulateSubmission() {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate success/failure
                if (Math.random() > 0.1) { // 90% success rate
                    resolve();
                } else {
                    reject(new Error('Simulated network error'));
                }
            }, 2000);
        });
    }

    // Show toast notification
    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                   type === 'error' ? 'exclamation-circle' : 
                   type === 'warning' ? 'exclamation-triangle' : 'info-circle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.remove();
        }, 5000);
    }

    // Export form data
    exportData(format = 'json') {
        const data = this.formData;
        
        if (format === 'json') {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            this.downloadFile(blob, 'woocommerce-config.json');
        } else if (format === 'csv') {
            const csv = this.convertToCSV(data);
            const blob = new Blob([csv], { type: 'text/csv' });
            this.downloadFile(blob, 'woocommerce-config.csv');
        }
    }

    // Convert data to CSV
    convertToCSV(data) {
        const headers = Object.keys(data);
        const values = Object.values(data);
        
        return [headers.join(','), values.join(',')].join('\n');
    }

    // Download file
    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Initialize form when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.wooForm = new WooCommerceForm();
});

// Handle page visibility change (auto-save)
document.addEventListener('visibilitychange', () => {
    if (document.hidden && window.wooForm) {
        window.wooForm.saveFormData();
    }
});

// Handle beforeunload (warn user about unsaved changes)
window.addEventListener('beforeunload', (e) => {
    if (window.wooForm && Object.keys(window.wooForm.formData).length > 0) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
    }
});
