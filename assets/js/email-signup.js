// Email Signup Functionality for SPY Dashboard

class EmailSignup {
    constructor() {
        this.modal = null;
        this.hasShown = false;
        this.init();
    }

    init() {
        // Check if user has already signed up
        if (localStorage.getItem('spyDashboardSignup')) {
            return;
        }

        // Show modal after 10 seconds or when user tries to leave
        setTimeout(() => this.showModal(), 10000);
        
        // Show modal on exit intent (desktop only)
        if (!this.isMobile()) {
            document.addEventListener('mouseleave', (e) => {
                if (e.clientY <= 0 && !this.hasShown) {
                    this.showModal();
                }
            });
        }

        // Create modal HTML
        this.createModal();
    }

    isMobile() {
        return window.innerWidth <= 768;
    }

    createModal() {
        const modalHTML = `
            <div id="emailSignupModal" class="email-signup-modal">
                <div class="email-signup-content">
                    <span class="email-signup-close">&times;</span>
                    
                    <div class="email-signup-header">
                        <h2>📈 Stay Updated!</h2>
                        <p>Get notified about new features, market insights, and updates to the SPY Dashboard</p>
                    </div>

                    <form class="email-signup-form" id="emailSignupForm">
                        <input 
                            type="text" 
                            class="email-signup-input" 
                            placeholder="Your Name" 
                            id="signupName"
                            required
                        >
                        <input 
                            type="email" 
                            class="email-signup-input" 
                            placeholder="Your Email Address" 
                            id="signupEmail"
                            required
                        >
                        <button type="submit" class="email-signup-button" id="signupButton">
                            Sign Up for Updates
                        </button>
                    </form>

                    <div class="email-signup-success" id="signupSuccess">
                        ✅ Thank you! You'll receive updates about SPY Dashboard improvements.
                    </div>

                    <div class="email-signup-error" id="signupError">
                        ❌ Something went wrong. Please try again later.
                    </div>

                    <div class="email-signup-disclaimer">
                        We respect your privacy. No spam, just valuable updates about the dashboard.
                        You can unsubscribe at any time.
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.modal = document.getElementById('emailSignupModal');
        this.setupEventListeners();
    }

    setupEventListeners() {
        const closeBtn = document.querySelector('.email-signup-close');
        const form = document.getElementById('emailSignupForm');
        
        // Close modal events
        closeBtn.addEventListener('click', () => this.hideModal());
        
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hideModal();
            }
        });

        // Form submission
        form.addEventListener('submit', (e) => this.handleSubmit(e));

        // ESC key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.style.display === 'block') {
                this.hideModal();
            }
        });
    }

    showModal() {
        if (this.hasShown || localStorage.getItem('spyDashboardSignup')) {
            return;
        }

        this.hasShown = true;
        this.modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    hideModal() {
        this.modal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Restore scrolling
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const button = document.getElementById('signupButton');
        const successDiv = document.getElementById('signupSuccess');
        const errorDiv = document.getElementById('signupError');

        if (!name || !email) {
            this.showError('Please fill in all fields.');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showError('Please enter a valid email address.');
            return;
        }

        // Disable button and show loading
        button.disabled = true;
        button.textContent = 'Signing up...';

        try {
            // Store signup locally (since this is a demo)
            const signupData = {
                name: name,
                email: email,
                timestamp: new Date().toISOString(),
                source: 'SPY Dashboard'
            };

            localStorage.setItem('spyDashboardSignup', JSON.stringify(signupData));

            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Show success message
            successDiv.style.display = 'block';
            errorDiv.style.display = 'none';
            
            // Hide form
            document.getElementById('emailSignupForm').style.display = 'none';

            // Auto-close modal after 3 seconds
            setTimeout(() => {
                this.hideModal();
            }, 3000);

            // Track signup event (you can replace this with your analytics)
            this.trackSignup(name, email);

        } catch (error) {
            console.error('Signup error:', error);
            this.showError('Something went wrong. Please try again later.');
        } finally {
            button.disabled = false;
            button.textContent = 'Sign Up for Updates';
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('signupError');
        const successDiv = document.getElementById('signupSuccess');
        
        errorDiv.textContent = `❌ ${message}`;
        errorDiv.style.display = 'block';
        successDiv.style.display = 'none';
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    trackSignup(name, email) {
        // Simple analytics tracking - you can replace with Google Analytics, etc.
        console.log('New signup:', { name, email, timestamp: new Date().toISOString() });
        
        // If you want to use Google Analytics:
        // gtag('event', 'signup', {
        //     'method': 'email',
        //     'value': 1
        // });
    }

    // Public method to manually show the modal
    static show() {
        const instance = window.emailSignup;
        if (instance && !instance.hasShown) {
            instance.showModal();
        }
    }

    // Public method to check if user has signed up
    static hasSignedUp() {
        return !!localStorage.getItem('spyDashboardSignup');
    }

    // Public method to get signup data
    static getSignupData() {
        const data = localStorage.getItem('spyDashboardSignup');
        return data ? JSON.parse(data) : null;
    }
}

// Initialize email signup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.emailSignup = new EmailSignup();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EmailSignup;
}
