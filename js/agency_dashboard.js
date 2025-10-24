// Agency Dashboard functionality
class AgencyDashboard {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        this.init();
    }

    init() {
        this.loadStats();
        this.loadReports();
        this.setupEventListeners();
        this.startAutoRefresh();
    }

    setupEventListeners() {
        // Click to mark read
        const reportsTable = document.getElementById('reports-table');
        if (reportsTable) {
            reportsTable.addEventListener('click', (e) => {
                const row = e.target.closest('tr');
                if (row && row.classList.contains('unread')) {
                    row.classList.remove('unread');
                    this.refreshDashboard();
                }
            });
        }
    }

    loadStats() {
        const stats = dataManager.getAgencyStats(this.currentUser.id);
        
        // Update stat cards
        const assignedCountEl = document.getElementById('assigned-count');
        const inProgressCountEl = document.getElementById('in-progress-count');
        const resolvedCountEl = document.getElementById('resolved-count');
        const unreadBadgeEl = document.getElementById('unread-badge');

        if (assignedCountEl) assignedCountEl.textContent = stats.assignedReports;
        if (inProgressCountEl) inProgressCountEl.textContent = stats.inProgressReports;
        if (resolvedCountEl) resolvedCountEl.textContent = stats.resolvedReports;
        if (unreadBadgeEl) unreadBadgeEl.textContent = stats.unreadNotifications;
    }

    loadReports() {
        const reports = dataManager.getReportsByAgency(this.currentUser.id);
        const users = dataManager.getUsers();
        
        // Get recent reports (last 10)
        const recentReports = reports
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 10);

        const tableBody = document.getElementById('reportsTableBody');
        if (tableBody) {
            tableBody.innerHTML = recentReports.map(report => {
                const user = users.find(u => u.id === report.user_id);
                const statusBadge = this.getStatusBadge(report.status);
                const timeAgo = this.getTimeAgo(report.created_at);
                const coordinates = `Lat: ${report.latitude.toFixed(3)}, Lon: ${report.longitude.toFixed(3)}`;
                
                return `
                    <tr class="${report.status === 'pending' ? 'unread' : ''}">
                        <td>${report.report_type}</td>
                        <td>${statusBadge}</td>
                        <td>${timeAgo}</td>
                        <td>${coordinates}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary" onclick="viewAgencyReportDetails(${report.id})">View</button>
                        </td>
                    </tr>
                `;
            }).join('');
        }
    }

    getStatusBadge(status) {
        const badges = {
            'pending': '<span class="badge bg-warning">Pending</span>',
            'in_progress': '<span class="badge bg-info">In Progress</span>',
            'resolved': '<span class="badge bg-success">Resolved</span>'
        };
        return badges[status] || '<span class="badge bg-secondary">Unknown</span>';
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

    refreshDashboard() {
        const spinner = document.getElementById('loading-spinner');
        const lastUpdate = document.getElementById('last-update');
        
        if (spinner) spinner.style.display = 'block';
        
        setTimeout(() => {
            if (spinner) spinner.style.display = 'none';
            if (lastUpdate) lastUpdate.textContent = 'Last updated: ' + new Date().toLocaleTimeString();
            
            this.loadStats();
            this.loadReports();
        }, 500);
    }

    startAutoRefresh() {
        // Auto-refresh every 30 seconds
        setInterval(() => {
            this.refreshDashboard();
        }, 30000);
    }
}

// Global function for viewing agency report details
function viewAgencyReportDetails(reportId) {
    const reports = dataManager.getReports();
    const users = dataManager.getUsers();
    const report = reports.find(r => r.id === reportId);
    
    if (report) {
        const user = users.find(u => u.id === report.user_id);
        const statusBadge = new AgencyDashboard().getStatusBadge(report.status);
        
        const details = `
            <div class="modal fade" id="agencyReportDetailsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Report Details #${report.id}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6>Report Information</h6>
                                    <table class="table table-sm">
                                        <tr><td><strong>Type:</strong></td><td>${report.report_type}</td></tr>
                                        <tr><td><strong>Status:</strong></td><td>${statusBadge}</td></tr>
                                        <tr><td><strong>Severity:</strong></td><td>${report.severity || 'Not specified'}</td></tr>
                                        <tr><td><strong>Created:</strong></td><td>${new Date(report.created_at).toLocaleString()}</td></tr>
                                        <tr><td><strong>Updated:</strong></td><td>${new Date(report.updated_at).toLocaleString()}</td></tr>
                                    </table>
                                </div>
                                <div class="col-md-6">
                                    <h6>Reporter Information</h6>
                                    <table class="table table-sm">
                                        <tr><td><strong>Name:</strong></td><td>${user ? user.username : 'Unknown'}</td></tr>
                                        <tr><td><strong>Email:</strong></td><td>${user ? user.email : 'Unknown'}</td></tr>
                                        <tr><td><strong>Latitude:</strong></td><td>${report.latitude}</td></tr>
                                        <tr><td><strong>Longitude:</strong></td><td>${report.longitude}</td></tr>
                                    </table>
                                </div>
                            </div>
                            <div class="mt-3">
                                <h6>Description</h6>
                                <p class="bg-light p-3 rounded">${report.description}</p>
                            </div>
                            <div class="mt-3">
                                <button class="btn btn-primary" onclick="openMap(${report.latitude}, ${report.longitude})">
                                    <i class="bi bi-map-fill"></i> View on Map
                                </button>
                                ${report.status === 'pending' ? `
                                    <button class="btn btn-info" onclick="updateAgencyReportStatus(${report.id}, 'in_progress')">
                                        <i class="bi bi-play-fill"></i> Start Working
                                    </button>
                                ` : ''}
                                ${report.status !== 'resolved' ? `
                                    <button class="btn btn-success" onclick="updateAgencyReportStatus(${report.id}, 'resolved')">
                                        <i class="bi bi-check-circle-fill"></i> Mark as Resolved
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Remove existing modal if any
        const existingModal = document.getElementById('agencyReportDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', details);
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('agencyReportDetailsModal'));
        modal.show();
    }
}

// Global function for updating agency report status
function updateAgencyReportStatus(reportId, newStatus) {
    if (confirm(`Are you sure you want to mark this report as ${newStatus.replace('_', ' ')}?`)) {
        const success = dataManager.updateReportStatus(reportId, newStatus);
        if (success) {
            alert('Status updated successfully!');
            location.reload();
        } else {
            alert('Error updating status');
        }
    }
}

// Initialize agency dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    new AgencyDashboard();
});
