// User Dashboard functionality
class UserDashboard {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        this.apiClient = window.apiClient;
        this.init();
    }

    init() {
        this.loadAlerts();
        this.loadNotifications();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Modal event listeners
        const reportModal = document.getElementById('reportModal');
        if (reportModal) {
            reportModal.addEventListener('show.bs.modal', (event) => {
                const button = event.relatedTarget;
                const outageType = button.getAttribute('data-outage');
                document.getElementById('modalOutageType').value = outageType;
                document.getElementById('reportModalLabel').innerText = `${outageType} Emergency Report`;
            });
        }

        // Form submission
        const emergencyForm = document.getElementById('emergencyForm');
        if (emergencyForm) {
            emergencyForm.addEventListener('submit', (e) => this.handleEmergencyReport(e));
        }
    }

    async loadNotifications() {
        const container = document.getElementById('notificationsContainer');
        if (!container) return;

        try {
            // Check if API client is available
            if (!this.apiClient) {
                this.showOfflineNotifications(container);
                return;
            }

            const notifications = await this.apiClient.getNotifications();
            this.displayNotifications(notifications, container);

        } catch (error) {
            console.error('Error loading notifications:', error);
            this.showOfflineNotifications(container);
        }
    }

    displayNotifications(notifications, container) {
        if (notifications.length === 0) {
            container.innerHTML = `
                <div class="text-center py-4">
                    <i class="bi bi-bell-slash fs-1 text-muted"></i>
                    <h5 class="mt-3 text-muted">No Notifications</h5>
                    <p class="text-muted">You don't have any notifications at the moment.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = notifications.map(notification => {
            const isRead = notification.is_read;
            const timeAgo = this.getTimeAgo(notification.created_at);
            const statusColor = this.getStatusColor(notification.status);
            
            return `
                <div class="notification-item mb-3 p-3 border rounded ${!isRead ? 'bg-light border-warning' : ''}" 
                     data-id="${notification.id}" style="cursor: pointer;">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h6 class="mb-2 ${!isRead ? 'fw-bold' : ''}">
                                <i class="bi bi-info-circle-fill text-primary"></i>
                                ${notification.message}
                            </h6>
                            <div class="d-flex justify-content-between align-items-center">
                                <small class="text-muted">
                                    <i class="bi bi-clock"></i> ${timeAgo}
                                    ${notification.report_type ? ` • <i class="bi bi-flag"></i> ${notification.report_type}` : ''}
                                </small>
                                <div>
                                    ${notification.status ? `<span class="badge bg-${statusColor}">${notification.status}</span>` : ''}
                                    ${!isRead ? '<span class="badge bg-warning ms-1">New</span>' : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Add click handlers for marking as read
        container.querySelectorAll('.notification-item').forEach(item => {
            item.addEventListener('click', () => {
                const notificationId = item.dataset.id;
                this.markAsRead(notificationId);
                item.classList.remove('bg-light', 'border-warning');
                item.querySelector('h6').classList.remove('fw-bold');
                item.querySelector('.badge.bg-warning')?.remove();
            });
        });
    }

    showOfflineNotifications(container) {
        container.innerHTML = `
            <div class="text-center py-4">
                <i class="bi bi-wifi-off fs-1 text-muted"></i>
                <h5 class="mt-3 text-muted">Offline Mode</h5>
                <p class="text-muted">Notifications will be available when connected to the server.</p>
            </div>
        `;
    }

    async markAsRead(notificationId) {
        try {
            if (this.apiClient) {
                await this.apiClient.markNotificationAsRead(notificationId);
            }
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    }

    getTimeAgo(dateStr) {
        const date = new Date(dateStr);
        const seconds = Math.floor((new Date() - date) / 1000);
        
        if (seconds < 60) return `${seconds}s ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    }

    getStatusColor(status) {
        const colors = {
            'pending': 'warning',
            'in_progress': 'info',
            'resolved': 'success'
        };
        return colors[status] || 'secondary';
    }

    loadAlerts() {
        const alerts = [
            {
                title: 'Power Outage',
                img: 'images/electricity.jpg',
                desc: 'Widespread blackout reported in your area.'
            },
            {
                title: 'Water Outage',
                img: 'images/water.jpg',
                desc: 'Low water pressure or no supply in the area.'
            },
            {
                title: 'Road Blockage',
                img: 'images/road.jpg',
                desc: 'Major road obstruction due to accident or debris.'
            },
            {
                title: 'Disease Outbreak',
                img: 'images/disease.jpg',
                desc: 'Reports of health hazards or contagious disease.'
            },
            {
                title: 'Floods',
                img: 'images/floods.jpg',
                desc: 'Heavy rains causing flooding in certain areas.'
            },
            {
                title: 'Network Issues',
                img: 'images/network.jpg',
                desc: 'Internet or mobile network disruptions.'
            }
        ];

        const container = document.getElementById('alertsContainer');
        if (container) {
            container.innerHTML = alerts.map(alert => `
                <div class="col-md-4">
                    <div class="card outage-card shadow-sm">
                        <img src="${alert.img}" class="card-img-top" alt="${alert.title}">
                        <div class="card-body">
                            <h5 class="card-title">${alert.title}</h5>
                            <p class="card-text text-muted">${alert.desc}</p>
                            <button class="btn btn-danger w-100" data-bs-toggle="modal" data-bs-target="#reportModal" data-outage="${alert.title}">
                                <i class="bi bi-geo-alt-fill"></i> Emergency & Share Location
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    async handleEmergencyReport(e) {
        e.preventDefault();
        
        const outage = document.getElementById('modalOutageType').value;
        const severity = document.getElementById('severity').value;
        const description = document.getElementById('descriptionModal').value;
        const button = document.getElementById('submitEmergencyBtn');

        if (!navigator.geolocation) {
            this.showToast('Error', 'Geolocation not supported by your browser.', 'danger');
            return;
        }

        button.disabled = true;
        button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';

        try {
            const position = await this.getCurrentPosition();
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            const reportData = {
                report_type: outage,
                description: description,
                latitude: lat,
                longitude: lon,
                severity: severity
            };

            // Check if API client is available
            if (!this.apiClient) {
                throw new Error('API client not available. Please ensure the backend server is running.');
            }

            const response = await this.apiClient.submitReport(reportData);
            
            if (response.success) {
                this.showToast('Success', `${outage} reported successfully! Report ID: ${response.report_id}`, 'success');
                document.getElementById('emergencyForm').reset();
                bootstrap.Modal.getInstance(document.getElementById('reportModal')).hide();
                
                // Reload notifications to show new ones
                this.loadNotifications();
            } else {
                throw new Error(response.message);
            }

        } catch (error) {
            this.showToast('Error', error.message || 'Please allow location access to report this emergency.', 'danger');
        } finally {
            button.disabled = false;
            button.innerHTML = '<i class="bi bi-send-fill"></i> Submit';
        }
    }

    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
        });
    }

    showToast(title, message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toastEl = document.createElement('div');
        toastEl.className = `toast align-items-center text-white bg-${type} border-0`;
        toastEl.setAttribute('role', 'alert');
        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body"><strong>${title}:</strong> ${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>`;
        container.appendChild(toastEl);
        const toast = new bootstrap.Toast(toastEl);
        toast.show();
        toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    }
}

// Global function for refreshing notifications
function refreshNotifications() {
    if (window.userDashboard) {
        window.userDashboard.loadNotifications();
    }
}

// Initialize user dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    window.userDashboard = new UserDashboard();
});
