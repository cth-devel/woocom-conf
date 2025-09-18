// Advanced form validation for WooCommerce Configuration Form

class FormValidator {
    constructor() {
        this.validationRules = {
            businessName: { required: true, minLength: 2, maxLength: 100 },
            email: { required: true, type: 'email' },
            phone: { required: true, type: 'phone' },
            address: { required: true, minLength: 5 },
            city: { required: true, minLength: 2 },
            state: { required: true, minLength: 2 },
            country: { required: true },
            postalCode: { required: true, type: 'postalCode' },
            websiteUrl: { required: false, type: 'url' },
            description: { required: true, minLength: 20, maxLength: 500 },
            targetAudience: { required: true, minLength: 10 },
            uniqueSellingPoints: { required: true, minLength: 10 },
            businessType: { required: true },
            primaryColor: { required: true, type: 'color' },
            secondaryColor: { required: true, type: 'color' },
            accentColor: { required: true, type: 'color' },
            designStyle: { required: true },
            colorScheme: { required: true }
        };
        
        this.customValidators = {
            email: this.validateEmail,
            phone: this.validatePhone,
            url: this.validateURL,
            postalCode: this.validatePostalCode,
            color: this.validateColor
        };
        
        this.init();
    }

    init() {
        this.setupRealTimeValidation();
        this.setupCustomValidationMessages();
    }

    // Setup real-time validation
    setupRealTimeValidation() {
        const form = document.getElementById('woocommerceForm');
        if (!form) return;

        // Validate on input
        form.addEventListener('input', (e) => {
            if (e.target.matches('input, select, textarea')) {
                this.validateField(e.target);
            }
        });

        // Validate on blur
        form.addEventListener('blur', (e) => {
            if (e.target.matches('input, select, textarea')) {
                this.validateField(e.target, true);
            }
        }, true);

        // Validate radio buttons and checkboxes
        form.addEventListener('change', (e) => {
            if (e.target.matches('input[type="radio"], input[type="checkbox"]')) {
                this.validateField(e.target);
            }
        });
    }

    // Setup custom validation messages
    setupCustomValidationMessages() {
        const form = document.getElementById('woocommerceForm');
        if (!form) return;

        // Override default validation messages
        form.addEventListener('invalid', (e) => {
            e.preventDefault();
            this.showCustomValidationMessage(e.target);
        }, true);
    }

    // Validate individual field
    validateField(field, showErrors = false) {
        const fieldName = field.name;
        const value = field.value.trim();
        const rules = this.validationRules[fieldName];
        
        if (!rules) return true;

        const inputGroup = field.closest('.input-group');
        if (!inputGroup) return true;

        // Clear previous validation states
        this.clearFieldValidation(inputGroup);

        let isValid = true;
        let errorMessage = '';

        // Required validation
        if (rules.required && !value) {
            isValid = false;
            errorMessage = this.getRequiredMessage(fieldName);
        }

        // Type-specific validation
        if (isValid && value && rules.type && this.customValidators[rules.type]) {
            const typeValidation = this.customValidators[rules.type](value, field);
            if (!typeValidation.valid) {
                isValid = false;
                errorMessage = typeValidation.message;
            }
        }

        // Length validation
        if (isValid && value) {
            if (rules.minLength && value.length < rules.minLength) {
                isValid = false;
                errorMessage = this.getMinLengthMessage(fieldName, rules.minLength);
            }
            
            if (rules.maxLength && value.length > rules.maxLength) {
                isValid = false;
                errorMessage = this.getMaxLengthMessage(fieldName, rules.maxLength);
            }
        }

        // Radio button validation
        if (field.type === 'radio' && rules.required) {
            const radioGroup = document.querySelectorAll(`input[name="${fieldName}"]`);
            const isChecked = Array.from(radioGroup).some(radio => radio.checked);
            if (!isChecked) {
                isValid = false;
                errorMessage = this.getRequiredMessage(fieldName);
            }
        }

        // Update field appearance
        this.updateFieldAppearance(inputGroup, isValid, errorMessage, showErrors);

        return isValid;
    }

    // Clear field validation state
    clearFieldValidation(inputGroup) {
        inputGroup.classList.remove('error', 'success');
        const errorMessage = inputGroup.querySelector('.error-message');
        if (errorMessage) {
            errorMessage.remove();
        }
    }

    // Update field appearance based on validation
    updateFieldAppearance(inputGroup, isValid, errorMessage, showErrors) {
        if (isValid) {
            inputGroup.classList.add('success');
            inputGroup.classList.remove('error');
        } else {
            inputGroup.classList.add('error');
            inputGroup.classList.remove('success');
            
            if (showErrors && errorMessage) {
                this.showErrorMessage(inputGroup, errorMessage);
            }
        }
    }

    // Show error message
    showErrorMessage(inputGroup, message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        `;
        inputGroup.appendChild(errorDiv);
    }

    // Show custom validation message
    showCustomValidationMessage(field) {
        const fieldName = field.name;
        const rules = this.validationRules[fieldName];
        
        if (!rules) return;

        let message = '';
        
        if (field.validity.valueMissing) {
            message = this.getRequiredMessage(fieldName);
        } else if (field.validity.typeMismatch) {
            message = this.getTypeMismatchMessage(fieldName, field.type);
        } else if (field.validity.tooShort) {
            message = this.getMinLengthMessage(fieldName, field.minLength);
        } else if (field.validity.tooLong) {
            message = this.getMaxLengthMessage(fieldName, field.maxLength);
        } else if (field.validity.patternMismatch) {
            message = this.getPatternMismatchMessage(fieldName);
        }

        if (message) {
            const inputGroup = field.closest('.input-group');
            if (inputGroup) {
                this.showErrorMessage(inputGroup, message);
            }
        }
    }

    // Custom validators
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return {
            valid: emailRegex.test(email),
            message: 'Please enter a valid email address'
        };
    }

    validatePhone(phone) {
        // Remove all non-digit characters
        const digits = phone.replace(/\D/g, '');
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        
        return {
            valid: phoneRegex.test(digits) && digits.length >= 10,
            message: 'Please enter a valid phone number'
        };
    }

    validateURL(url) {
        if (!url) return { valid: true }; // Optional field
        
        try {
            new URL(url);
            return { valid: true };
        } catch {
            return {
                valid: false,
                message: 'Please enter a valid URL (e.g., https://example.com)'
            };
        }
    }

    validatePostalCode(postalCode) {
        const postalRegex = /^[A-Za-z0-9\s-]{3,10}$/;
        return {
            valid: postalRegex.test(postalCode),
            message: 'Please enter a valid postal code'
        };
    }

    validateColor(color) {
        const colorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        return {
            valid: colorRegex.test(color),
            message: 'Please enter a valid hex color code'
        };
    }

    // Validation messages
    getRequiredMessage(fieldName) {
        const fieldLabels = {
            businessName: 'Business name',
            email: 'Email address',
            phone: 'Phone number',
            address: 'Address',
            city: 'City',
            state: 'State/Province',
            country: 'Country',
            postalCode: 'Postal code',
            description: 'Business description',
            targetAudience: 'Target audience',
            uniqueSellingPoints: 'Unique selling points',
            businessType: 'Business type',
            primaryColor: 'Primary brand color',
            secondaryColor: 'Secondary brand color',
            accentColor: 'Accent color',
            designStyle: 'Design style',
            colorScheme: 'Color scheme'
        };
        
        const label = fieldLabels[fieldName] || fieldName;
        return `${label} is required`;
    }

    getMinLengthMessage(fieldName, minLength) {
        const fieldLabels = {
            businessName: 'Business name',
            description: 'Business description',
            targetAudience: 'Target audience',
            uniqueSellingPoints: 'Unique selling points'
        };
        
        const label = fieldLabels[fieldName] || fieldName;
        return `${label} must be at least ${minLength} characters long`;
    }

    getMaxLengthMessage(fieldName, maxLength) {
        const fieldLabels = {
            businessName: 'Business name',
            description: 'Business description',
            targetAudience: 'Target audience',
            uniqueSellingPoints: 'Unique selling points'
        };
        
        const label = fieldLabels[fieldName] || fieldName;
        return `${label} must be no more than ${maxLength} characters long`;
    }

    getTypeMismatchMessage(fieldName, type) {
        const typeMessages = {
            email: 'Please enter a valid email address',
            url: 'Please enter a valid URL',
            tel: 'Please enter a valid phone number'
        };
        
        return typeMessages[type] || 'Please enter a valid value';
    }

    getPatternMismatchMessage(fieldName) {
        return 'Please enter a valid format';
    }

    // Validate entire section
    validateSection(sectionNumber) {
        const section = document.getElementById(`section-${sectionNumber}`);
        if (!section) return true;

        const fields = section.querySelectorAll('input, select, textarea');
        let isValid = true;

        fields.forEach(field => {
            if (!this.validateField(field, true)) {
                isValid = false;
            }
        });

        return isValid;
    }

    // Validate entire form
    validateForm() {
        const form = document.getElementById('woocommerceForm');
        if (!form) return false;

        const fields = form.querySelectorAll('input, select, textarea');
        let isValid = true;

        fields.forEach(field => {
            if (!this.validateField(field, true)) {
                isValid = false;
            }
        });

        return isValid;
    }

    // Get validation summary
    getValidationSummary() {
        const errors = [];
        const form = document.getElementById('woocommerceForm');
        
        if (!form) return errors;

        const errorFields = form.querySelectorAll('.input-group.error');
        
        errorFields.forEach(field => {
            const errorMessage = field.querySelector('.error-message span');
            const fieldLabel = field.querySelector('label');
            
            if (errorMessage && fieldLabel) {
                errors.push({
                    field: fieldLabel.textContent,
                    message: errorMessage.textContent
                });
            }
        });

        return errors;
    }

    // Clear all validation states
    clearAllValidation() {
        const form = document.getElementById('woocommerceForm');
        if (!form) return;

        const inputGroups = form.querySelectorAll('.input-group');
        inputGroups.forEach(group => {
            this.clearFieldValidation(group);
        });
    }

    // Add custom validation rule
    addValidationRule(fieldName, rules) {
        this.validationRules[fieldName] = { ...this.validationRules[fieldName], ...rules };
    }

    // Add custom validator
    addCustomValidator(type, validator) {
        this.customValidators[type] = validator;
    }
}

// Initialize form validator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.formValidator = new FormValidator();
});

// Export for use in main form
window.FormValidator = FormValidator;
