// Form validation utilities for TutorMis application

class FormValidator {
  constructor() {
    this.validators = new Map();
    this.setupDefaultValidators();
  }

  // Setup default validation rules
  setupDefaultValidators() {
    // Email validation
    this.addValidator('email', {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Email không hợp lệ'
    });

    // Password validation
    this.addValidator('password', {
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      message: 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt'
    });

    // Phone validation
    this.addValidator('phone', {
      pattern: /^(0|(\+84))[1-9]\d{8,9}$/,
      message: 'Số điện thoại không hợp lệ'
    });

    // Required field validation
    this.addValidator('required', {
      test: (value) => value && value.trim().length > 0,
      message: 'Trường này là bắt buộc'
    });

    // Minimum length validation
    this.addValidator('minLength', {
      test: (value, minLength) => value && value.length >= minLength,
      message: (minLength) => `Tối thiểu ${minLength} ký tự`
    });

    // Maximum length validation
    this.addValidator('maxLength', {
      test: (value, maxLength) => !value || value.length <= maxLength,
      message: (maxLength) => `Tối đa ${maxLength} ký tự`
    });

    // Confirm password validation
    this.addValidator('confirmPassword', {
      test: (value, originalPassword) => value === originalPassword,
      message: 'Mật khẩu xác nhận không khớp'
    });

    // Numeric validation
    this.addValidator('numeric', {
      pattern: /^\d+$/,
      message: 'Chỉ được nhập số'
    });

    // Age validation
    this.addValidator('age', {
      test: (value) => {
        const age = parseInt(value);
        return age >= 16 && age <= 100;
      },
      message: 'Tuổi phải từ 16 đến 100'
    });

    // URL validation
    this.addValidator('url', {
      pattern: /^https?:\/\/.+\..+/,
      message: 'URL không hợp lệ'
    });
  }

  // Add custom validator
  addValidator(name, config) {
    this.validators.set(name, config);
  }

  // Validate single field
  validateField(value, rules) {
    const errors = [];

    for (const rule of rules) {
      const validator = this.validators.get(rule.type);
      if (!validator) continue;

      let isValid = false;
      let errorMessage = '';

      if (validator.pattern) {
        isValid = validator.pattern.test(value || '');
        errorMessage = validator.message;
      } else if (validator.test) {
        isValid = validator.test(value, rule.value);
        errorMessage = typeof validator.message === 'function' 
          ? validator.message(rule.value)
          : validator.message;
      }

      if (!isValid) {
        errors.push(rule.message || errorMessage);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Validate form
  validateForm(formData, validationRules) {
    const results = {};
    let isFormValid = true;

    for (const [fieldName, rules] of Object.entries(validationRules)) {
      const value = formData[fieldName];
      const result = this.validateField(value, rules);
      
      results[fieldName] = result;
      if (!result.isValid) {
        isFormValid = false;
      }
    }

    return {
      isValid: isFormValid,
      fields: results
    };
  }

  // Setup real-time validation for a form
  setupFormValidation(form, validationRules, options = {}) {
    const {
      validateOnBlur = true,
      validateOnInput = false,
      showErrorsImmediately = false
    } = options;

    const fields = form.querySelectorAll('input, select, textarea');
    
    fields.forEach(field => {
      const fieldName = field.name;
      const rules = validationRules[fieldName];
      
      if (!rules) return;

      // Create error display element
      this.createErrorDisplay(field);

      // Add event listeners
      if (validateOnBlur) {
        field.addEventListener('blur', () => {
          this.validateAndShowErrors(field, rules);
        });
      }

      if (validateOnInput) {
        field.addEventListener('input', () => {
          // Clear previous errors on input
          this.clearFieldErrors(field);
          
          // Debounced validation
          clearTimeout(field.validationTimeout);
          field.validationTimeout = setTimeout(() => {
            this.validateAndShowErrors(field, rules);
          }, 300);
        });
      }

      // Show errors immediately if specified
      if (showErrorsImmediately) {
        this.validateAndShowErrors(field, rules);
      }
    });

    // Form submission validation
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const dataObject = Object.fromEntries(formData.entries());
      
      const validationResult = this.validateForm(dataObject, validationRules);
      
      if (validationResult.isValid) {
        // Dispatch custom event with form data
        const submitEvent = new CustomEvent('formSubmit', {
          detail: { form, data: dataObject }
        });
        document.dispatchEvent(submitEvent);
      } else {
        // Show all field errors
        this.showFormErrors(form, validationResult.fields);
      }
    });
  }

  // Create error display element for a field
  createErrorDisplay(field) {
    const errorContainer = document.createElement('div');
    errorContainer.className = 'field-errors';
    errorContainer.style.display = 'none';
    
    // Insert after the field
    field.parentNode.insertBefore(errorContainer, field.nextSibling);
  }

  // Validate field and show errors
  validateAndShowErrors(field, rules) {
    const value = field.value;
    const result = this.validateField(value, rules);
    
    if (result.isValid) {
      this.clearFieldErrors(field);
      this.markFieldValid(field);
    } else {
      this.showFieldErrors(field, result.errors);
      this.markFieldInvalid(field);
    }
    
    return result.isValid;
  }

  // Show field errors
  showFieldErrors(field, errors) {
    const errorContainer = field.parentNode.querySelector('.field-errors');
    if (!errorContainer) return;

    errorContainer.innerHTML = errors.map(error => 
      `<div class="error-message">${error}</div>`
    ).join('');
    
    errorContainer.style.display = 'block';
  }

  // Clear field errors
  clearFieldErrors(field) {
    const errorContainer = field.parentNode.querySelector('.field-errors');
    if (errorContainer) {
      errorContainer.style.display = 'none';
      errorContainer.innerHTML = '';
    }
  }

  // Mark field as valid
  markFieldValid(field) {
    field.classList.remove('invalid');
    field.classList.add('valid');
  }

  // Mark field as invalid
  markFieldInvalid(field) {
    field.classList.remove('valid');
    field.classList.add('invalid');
  }

  // Show all form errors
  showFormErrors(form, fieldResults) {
    for (const [fieldName, result] of Object.entries(fieldResults)) {
      const field = form.querySelector(`[name="${fieldName}"]`);
      if (!field) continue;

      if (result.isValid) {
        this.clearFieldErrors(field);
        this.markFieldValid(field);
      } else {
        this.showFieldErrors(field, result.errors);
        this.markFieldInvalid(field);
      }
    }

    // Focus on first invalid field
    const firstInvalidField = form.querySelector('.invalid');
    if (firstInvalidField) {
      firstInvalidField.focus();
    }
  }

  // Clear all form errors
  clearFormErrors(form) {
    const fields = form.querySelectorAll('.invalid, .valid');
    fields.forEach(field => {
      this.clearFieldErrors(field);
      field.classList.remove('invalid', 'valid');
    });
  }

  // Mark form as dirty (has unsaved changes)
  markFormDirty(form) {
    form.classList.add('form-dirty');
    
    // Add warning for page unload
    window.addEventListener('beforeunload', this.beforeUnloadHandler);
  }

  // Mark form as clean (saved)
  markFormClean(form) {
    form.classList.remove('form-dirty');
    
    // Remove warning if no other dirty forms
    const dirtyForms = document.querySelectorAll('.form-dirty');
    if (dirtyForms.length === 0) {
      window.removeEventListener('beforeunload', this.beforeUnloadHandler);
    }
  }

  // Before unload handler
  beforeUnloadHandler(e) {
    e.preventDefault();
    e.returnValue = 'Bạn có thay đổi chưa được lưu. Bạn có chắc chắn muốn rời khỏi trang?';
  }
}

// Predefined validation rules for common forms
const VALIDATION_RULES = {
  // Login form validation
  login: {
    email: [
      { type: 'required' },
      { type: 'email' }
    ],
    password: [
      { type: 'required' }
    ]
  },

  // Registration form validation
  register: {
    fullName: [
      { type: 'required' },
      { type: 'minLength', value: 2 },
      { type: 'maxLength', value: 50 }
    ],
    email: [
      { type: 'required' },
      { type: 'email' }
    ],
    password: [
      { type: 'required' },
      { type: 'password' }
    ],
    confirmPassword: [
      { type: 'required' },
      { type: 'confirmPassword', value: 'password' }
    ],
    phone: [
      { type: 'required' },
      { type: 'phone' }
    ],
    role: [
      { type: 'required' }
    ]
  },

  // Tutor profile form validation
  tutorProfile: {
    bio: [
      { type: 'required' },
      { type: 'minLength', value: 50 },
      { type: 'maxLength', value: 1000 }
    ],
    experience: [
      { type: 'required' },
      { type: 'numeric' }
    ],
    hourlyRate: [
      { type: 'required' },
      { type: 'numeric' }
    ],
    education: [
      { type: 'required' },
      { type: 'maxLength', value: 200 }
    ]
  },

  // Contact form validation
  contact: {
    name: [
      { type: 'required' },
      { type: 'minLength', value: 2 },
      { type: 'maxLength', value: 50 }
    ],
    email: [
      { type: 'required' },
      { type: 'email' }
    ],
    subject: [
      { type: 'required' },
      { type: 'maxLength', value: 100 }
    ],
    message: [
      { type: 'required' },
      { type: 'minLength', value: 10 },
      { type: 'maxLength', value: 1000 }
    ]
  },

  // Booking form validation
  booking: {
    subject: [
      { type: 'required' }
    ],
    startDate: [
      { type: 'required' }
    ],
    duration: [
      { type: 'required' },
      { type: 'numeric' }
    ],
    notes: [
      { type: 'maxLength', value: 500 }
    ]
  }
};

// Initialize form validator
const formValidator = new FormValidator();

// Auto-setup validation for forms with data-validate attribute
document.addEventListener('DOMContentLoaded', () => {
  const forms = document.querySelectorAll('form[data-validate]');
  
  forms.forEach(form => {
    const validationType = form.dataset.validate;
    const validationRules = VALIDATION_RULES[validationType];
    
    if (validationRules) {
      formValidator.setupFormValidation(form, validationRules, {
        validateOnBlur: true,
        validateOnInput: false
      });

      // Mark form as dirty when user starts typing
      const fields = form.querySelectorAll('input, select, textarea');
      fields.forEach(field => {
        field.addEventListener('input', () => {
          formValidator.markFormDirty(form);
        });
      });
    }
  });
});

// Export for use in other modules
if (typeof module !== 'undefined') {
  module.exports = { FormValidator, VALIDATION_RULES };
}