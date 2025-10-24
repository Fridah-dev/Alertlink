// Notifications functionality
class NotificationManager {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.loadNotifications();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Filter buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('[onclick*="filterNotifications"]')) {
                const filter = e.target.getAttribute('onclick').match(/'([^']+)'/)[1];
                this.filterNotifications(filter);
            }
        });

        // Mark as read on click
        document.addEventListener('click', (e) => {
            if (e.target.closest('.notification-item')) {
                const notification = e.target.closest('.notification-item');
                const notificationId = parseInt(notification.dataset.id);
                this.markAsRead(notificationId);
            }
        });
    }

    loadNotifications() {
        const notifications = dataManager.getNotificationsByUser(this.currentUser.id);
        const reports = dataManager.getReports();
        const users = dataManager.getUsers();
        
        // Filter notifications based on current filter
        let filteredNotifications = notifications;
        if (this.currentFilter === 'unread') {
            filteredNotifications = notifications.filter(n => !n.is_read);
        } else if (this.currentFilter === 'resolved') {
            const resolvedReportIds = reports.filter(r => r.status === 'resolved').map(r => r.id);
            filteredNotifications = notifications.filter(n => resolvedReportIds.includes(n.report_id));
        }

        // Sort by date (newest first)
        filteredNotifications.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        this.displayNotifications(filteredNotifications, reports, users);
    }

    displayNotifications(notifications, reports, users) {
        const container = document.getElementById('notificationsContainer');
        const emptyState = document.getElementById('emptyState');
        
        if (notifications.length === 0) {
            container.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        container.style.display = 'block';
        emptyState.style.display = 'none';

        container.innerHTML = notifications.map(notification => {
            const report = reports.find(r => r.id === notification.report_id);
            const reporter = users.find(u => u.id === report?.user_id);
            const isRead = notification.is_read;
            const isEmergency = report?.report_type?.includes('Emergency') || report?.severity === 'Critical';
            const isResolved = report?.status === 'resolved';
            
            let cardClass = 'notification-item';
            if (!isRead) cardClass += ' unread';
            if (isEmergency) cardClass += ' emergency';
            if (isResolved) cardClass += ' resolved';

            return `
                <div class="card ${cardClass} mb-3" data-id="${notification.id}">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div class="flex-grow-1">
                                <h6 class="card-title mb-2">
                                    <i class="bi ${isEmergency ? 'bi-exclamation-triangle-fill text-danger' : 'bi-info-circle-fill text-primary'}"></i>
                                    ${notification.message}
                                </h6>
                                <p class="card-text text-muted mb-2">
                                    <small>
                                        <i class="bi bi-clock"></i> ${this.getTimeAgo(notification.created_at)}
                                        ${reporter ? ` • <i class="bi bi-person"></i> ${reporter.username}` : ''}
                                        ${report ? ` • <i class="bi bi-flag"></i> ${report.report_type}` : ''}
                                    </small>
                                </p>
                                ${report ? `
                                    <div class="mt-2">
                                        <span class="badge bg-${this.getStatusColor(report.status)}">${report.status.replace('_', ' ')}</span>
                                        ${report.severity ? `<span class="badge bg-secondary ms-1">${report.severity}</span>` : ''}
                                    </div>
                                ` : ''}
                            </div>
                            <div class="ms-3">
                                ${!isRead ? '<span class="badge bg-danger">New</span>' : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    filterNotifications(filter) {
        this.currentFilter = filter;
        
        // Update filter buttons
        document.querySelectorAll('[onclick*="filterNotifications"]').forEach(btn => {
            btn.classList.remove('active');
            btn.classList.add('btn-outline-primary', 'btn-outline-warning', 'btn-outline-success');
            btn.classList.remove('btn-primary', 'btn-warning', 'btn-success');
        });
        
        const activeBtn = document.querySelector(`[onclick="filterNotifications('${filter}')"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
            if (filter === 'all') {
                activeBtn.classList.add('btn-primary');
                activeBtn.classList.remove('btn-outline-primary');
            } else if (filter === 'unread') {
                activeBtn.classList.add('btn-warning');
                activeBtn.classList.remove('btn-outline-warning');
            } else if (filter === 'resolved') {
                activeBtn.classList.add('btn-success');
                activeBtn.classList.remove('btn-outline-success');
            }
        }
        
        this.loadNotifications();
    }

    markAsRead(notificationId) {
        dataManager.markNotificationAsRead(notificationId);
        this.loadNotifications();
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
}

// Initialize notification manager when page loads
document.addEventListener('DOMContentLoaded', function() {
    new NotificationManager();
});
