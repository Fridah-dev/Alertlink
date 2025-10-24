// API Client for AlertLink Backend
class APIClient {
    constructor() {
        this.baseURL = 'http://localhost/alertlink/api';
        this.token = localStorage.getItem('authToken');
        this.socket = null;
        // Note: WebSocket not available with PHP backend
    }

    // Initialize WebSocket connection (disabled for PHP backend)
    initSocket() {
        // WebSocket not available with PHP backend
        console.log('Using PHP backend - WebSocket not available');
    }

    // Handle new notifications
    handleNewNotification(data) {
        // Show toast notification
        this.showToast('New Notification', data.message, 'info');
        
        // Update notifications if on notifications page
        if (window.location.pathname.includes('notifications.html')) {
            if (window.notificationManager) {
                window.notificationManager.loadNotifications();
            }
        }
        
        // Update dashboard if on dashboard
        if (window.location.pathname.includes('dashboard')) {
            if (window.dashboardManager) {
                window.dashboardManager.refreshDashboard();
            }
        }
    }

    // Handle report status updates
    handleReportStatusUpdate(data) {
        this.showToast('Report Updated', `Report #${data.report_id} status changed to ${data.status}`, 'success');
        
        // Refresh current page if it's a reports page
        if (window.location.pathname.includes('reports') || window.location.pathname.includes('dashboard')) {
            setTimeout(() => location.reload(), 1000);
        }
    }

    // Generic API request method
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(this.token && { 'Authorization': `Bearer ${this.token}` })
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            // If it's a network error, try to provide a helpful message
            if (error.message.includes('fetch')) {
                throw new Error('Cannot connect to server. Please ensure the backend is running.');
            }
            throw error;
        }
    }

    // Authentication methods
    async register(userData) {
        const response = await this.request('/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        
        if (response.success) {
            this.token = response.token;
            localStorage.setItem('authToken', this.token);
            localStorage.setItem('currentUser', JSON.stringify(response.user));
        }
        
        return response;
    }

    async login(credentials) {
        const response = await this.request('/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        if (response.success) {
            this.token = response.token;
            localStorage.setItem('authToken', this.token);
            localStorage.setItem('currentUser', JSON.stringify(response.user));
        }
        
        return response;
    }

    logout() {
        this.token = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        if (this.socket) {
            this.socket.disconnect();
        }
    }

    // Report methods
    async submitReport(reportData) {
        return await this.request('/reports', {
            method: 'POST',
            body: JSON.stringify(reportData)
        });
    }

    async getReports() {
        const response = await this.request('/reports');
        return response.reports || [];
    }

    async updateReportStatus(reportId, status) {
        return await this.request(`/reports/${reportId}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    }

    // Notification methods
    async getNotifications() {
        const response = await this.request('/notifications');
        return response.notifications || [];
    }

    async markNotificationAsRead(notificationId) {
        return await this.request(`/notifications/${notificationId}/read`, {
            method: 'PUT'
        });
    }

    // Statistics methods
    async getStats() {
        const response = await this.request('/stats');
        return response.stats || {};
    }

    // Utility methods
    showToast(title, message, type = 'info') {
        // Create toast element
        const toastContainer = document.querySelector('.toast-container') || 
                              document.querySelector('#toastContainer') ||
                              this.createToastContainer();
        
        const toastEl = document.createElement('div');
        toastEl.className = `toast align-items-center text-white bg-${type} border-0`;
        toastEl.setAttribute('role', 'alert');
        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body"><strong>${title}:</strong> ${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>`;
        
        toastContainer.appendChild(toastEl);
        
        // Show toast
        if (typeof bootstrap !== 'undefined') {
            const toast = new bootstrap.Toast(toastEl);
            toast.show();
            toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
        }
    }

    createToastContainer() {
        const container = document.createElement('div');
        container.className = 'toast-container position-fixed top-0 end-0 p-3';
        container.style.zIndex = '1055';
        document.body.appendChild(container);
        return container;
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.token;
    }

    // Get current user
    getCurrentUser() {
        return JSON.parse(localStorage.getItem('currentUser') || '{}');
    }
}

// Initialize global API client
window.apiClient = new APIClient();
