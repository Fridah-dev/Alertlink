// Authentication and User Management System
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.apiClient = window.apiClient;
        this.init();
    }

    init() {
        // Check if user is already logged in
        this.currentUser = this.getCurrentUser();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }
    }

    // User Registration
    async handleRegister(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;

        // Validate inputs
        if (!username || !email || !password || !role) {
            this.showError('Please fill in all fields');
            return;
        }

        try {
            const response = await this.apiClient.register({
                username,
                email,
                password,
                role,
                agency_type: role === 'agency' ? 'fire' : null
            });

            if (response.success) {
                this.currentUser = response.user;
                this.showSuccess('Registration successful! Redirecting...');
                setTimeout(() => {
                    this.redirectToDashboard(response.user.role);
                }, 1500);
            } else {
                this.showError(response.message);
            }
        } catch (error) {
            this.showError(error.message);
        }
    }

    // User Login
    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Validate inputs
        if (!email || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        try {
            const response = await this.apiClient.login({ email, password });

            if (response.success) {
                this.currentUser = response.user;
                this.showSuccess('Login successful! Redirecting...');
                setTimeout(() => {
                    this.redirectToDashboard(response.user.role);
                }, 1500);
            } else {
                this.showError(response.message);
            }
        } catch (error) {
            this.showError(error.message);
        }
    }

    // Logout
    logout() {
        this.apiClient.logout();
        this.currentUser = null;
        window.location.href = 'index.html';
    }

    // Get current user
    getCurrentUser() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }

    // Get all users
    getUsers() {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    }

    // Hash password (simple hash for demo)
    hashPassword(password) {
        return btoa(password); // Base64 encoding for demo
    }

    // Verify password
    verifyPassword(password, hashedPassword) {
        return this.hashPassword(password) === hashedPassword;
    }

    // Redirect to appropriate dashboard
    redirectToDashboard(role) {
        switch (role) {
            case 'user':
                window.location.href = 'user_dashboard.html';
                break;
            case 'agency':
                window.location.href = 'agency_dashboard.html';
                break;
            case 'admin':
                window.location.href = 'admin_dashboard.html';
                break;
            default:
                window.location.href = 'index.html';
        }
    }

    // Show error message
    showError(message) {
        const errorAlert = document.getElementById('errorAlert');
        if (errorAlert) {
            errorAlert.textContent = message;
            errorAlert.style.display = 'block';
            setTimeout(() => {
                errorAlert.style.display = 'none';
            }, 5000);
        } else {
            alert(message);
        }
    }

    // Show success message
    showSuccess(message) {
        const errorAlert = document.getElementById('errorAlert');
        if (errorAlert) {
            errorAlert.className = 'alert alert-success text-center';
            errorAlert.textContent = message;
            errorAlert.style.display = 'block';
        } else {
            alert(message);
        }
    }

    // Check if user is authenticated
    isAuthenticated() {
        return this.currentUser !== null;
    }

    // Get user role
    getUserRole() {
        return this.currentUser ? this.currentUser.role : null;
    }

    // Require authentication for protected pages
    requireAuth(requiredRole = null) {
        if (!this.isAuthenticated()) {
            window.location.href = 'login.html';
            return false;
        }

        if (requiredRole && this.currentUser.role !== requiredRole) {
            window.location.href = 'index.html';
            return false;
        }

        return true;
    }
}

// Initialize auth manager
const authManager = new AuthManager();

// Global logout function
function logout() {
    authManager.logout();
}

// Check authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname.split('/').pop();
    
    // Pages that require authentication
    const protectedPages = ['user_dashboard.html', 'admin_dashboard.html', 'agency_dashboard.html'];
    
    if (protectedPages.includes(currentPage)) {
        if (!authManager.requireAuth()) {
            return;
        }
        
        // Set user name in dashboard
        const userNameElement = document.getElementById('userName');
        if (userNameElement && authManager.currentUser) {
            userNameElement.textContent = authManager.currentUser.username;
        }
    }
});
