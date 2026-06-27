/* ========================================
   CONTACT FORM VALIDATION & ACCESSIBILITY
   ======================================== */

document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contact-form');
    const messageTextarea = document.getElementById('message');
    const charCountDisplay = document.querySelector('.character-count');
    const formSuccess = document.getElementById('form-success');

    if (!contactForm) return;

    // Character count for textarea
    if (messageTextarea && charCountDisplay) {
        const maxChars = 1000;

        messageTextarea.addEventListener('input', function() {
            const currentLength = this.value.length;
            charCountDisplay.textContent = `${currentLength} / ${maxChars} characters`;
            
            if (currentLength >= maxChars) {
                messageTextarea.value = messageTextarea.value.substring(0, maxChars);
            }
        });
    }

    // Form Submission
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Clear previous error messages
        clearErrors();

        // Validate form
        if (validateForm()) {
            // Show success message
            formSuccess.setAttribute('aria-hidden', 'false');
            formSuccess.focus();

            // Announce to screen readers
            announceToScreenReader('Your message has been sent successfully. We will get back to you soon.');

            // Reset form
            contactForm.reset();
            charCountDisplay.textContent = '0 / 1000 characters';

            // Hide success message after 5 seconds
            setTimeout(() => {
                formSuccess.setAttribute('aria-hidden', 'true');
            }, 5000);
        }
    });

    /**
     * Validate all form fields
     */
    function validateForm() {
        const name = document.getElementById('name');
        const email = document.getElementById('email');
        const subject = document.getElementById('subject');
        const message = document.getElementById('message');
        const agreeTerms = document.getElementById('agree-terms');

        let isValid = true;

        // Name validation
        if (!name.value.trim()) {
            showError('name', 'Please enter your full name');
            isValid = false;
        } else if (name.value.trim().length < 2) {
            showError('name', 'Name must be at least 2 characters long');
            isValid = false;
        }

        // Email validation
        if (!email.value.trim()) {
            showError('email', 'Please enter your email address');
            isValid = false;
        } else if (!isValidEmail(email.value)) {
            showError('email', 'Please enter a valid email address');
            isValid = false;
        }

        // Subject validation
        if (!subject.value) {
            showError('subject', 'Please select a subject');
            isValid = false;
        }

        // Message validation
        if (!message.value.trim()) {
            showError('message', 'Please enter your message');
            isValid = false;
        } else if (message.value.trim().length < 10) {
            showError('message', 'Message must be at least 10 characters long');
            isValid = false;
        }

        // Terms agreement validation
        if (!agreeTerms.checked) {
            showError('agree-terms', 'Please agree to the privacy policy');
            isValid = false;
        }

        return isValid;
    }

    /**
     * Email validation helper
     */
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Display error message for a field
     */
    function showError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}-error`);

        if (!field || !errorElement) return;

        // Set error message
        errorElement.textContent = message;
        
        // Add error state to field
        field.setAttribute('aria-invalid', 'true');
        
        // Announce error to screen readers
        announceToScreenReader(`Error in ${field.labels?.[0]?.textContent || fieldId}: ${message}`);
    }

    /**
     * Clear all error messages
     */
    function clearErrors() {
        const errorElements = document.querySelectorAll('[id$="-error"]');
        const formFields = contactForm.querySelectorAll('input, select, textarea');

        errorElements.forEach(elem => {
            elem.textContent = '';
        });

        formFields.forEach(field => {
            field.removeAttribute('aria-invalid');
        });
    }

    /**
     * Announce message to screen readers
     */
    function announceToScreenReader(message) {
        // Create a temporary live region if it doesn't exist
        let liveRegion = document.getElementById('form-announcements');
        if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.id = 'form-announcements';
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
            liveRegion.className = 'sr-only';
            document.body.appendChild(liveRegion);
        }
        
        liveRegion.textContent = message;
    }

    // Add focus styles for keyboard navigation
    const formInputs = contactForm.querySelectorAll('input, select, textarea, button');
    
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', function() {
            this.parentElement.classList.remove('focused');
        });

        // Real-time validation on blur
        if (input.type !== 'button' && input.type !== 'submit') {
            input.addEventListener('blur', function() {
                validateField(this);
            });
        }
    });

    /**
     * Validate individual field on blur
     */
    function validateField(field) {
        const fieldId = field.id;
        const errorElement = document.getElementById(`${fieldId}-error`);

        if (!errorElement) return;

        let error = '';

        switch(fieldId) {
            case 'name':
                if (!field.value.trim()) {
                    error = 'Please enter your full name';
                } else if (field.value.trim().length < 2) {
                    error = 'Name must be at least 2 characters long';
                }
                break;

            case 'email':
                if (!field.value.trim()) {
                    error = 'Please enter your email address';
                } else if (!isValidEmail(field.value)) {
                    error = 'Please enter a valid email address';
                }
                break;

            case 'subject':
                if (!field.value) {
                    error = 'Please select a subject';
                }
                break;

            case 'message':
                if (!field.value.trim()) {
                    error = 'Please enter your message';
                } else if (field.value.trim().length < 10) {
                    error = 'Message must be at least 10 characters long';
                }
                break;

            case 'agree-terms':
                if (!field.checked) {
                    error = 'Please agree to the privacy policy';
                }
                break;
        }

        if (error) {
            errorElement.textContent = error;
            field.setAttribute('aria-invalid', 'true');
        } else {
            errorElement.textContent = '';
            field.removeAttribute('aria-invalid');
        }
    }

    // Phone number formatting (optional)
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            // Allow numbers and common phone formatting characters
            let value = e.target.value.replace(/\D/g, '');
            
            // Format as +91-XXXXXXXXXX
            if (value.length > 0) {
                if (!value.startsWith('91')) {
                    value = '91' + value;
                }
                value = '+' + value.substring(0, 2) + '-' + value.substring(2, 12);
            }
            
            e.target.value = value;
        });
    }
});

/**
 * Keyboard Navigation Help
 * Demonstrates keyboard accessibility features
 */
function showKeyboardHelp() {
    const helpText = `
    Keyboard Navigation Guide:
    - Tab: Move to next element
    - Shift+Tab: Move to previous element
    - Enter/Space: Activate buttons and checkboxes
    - Arrow Keys: Navigate select options
    - Escape: Close dialogs
    `;
    
    console.log(helpText);
}

// Make help function available globally if needed
window.showKeyboardHelp = showKeyboardHelp;
