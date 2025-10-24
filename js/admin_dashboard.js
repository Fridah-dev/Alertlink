// Admin Dashboard functionality
class AdminDashboard {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        this.init();
    }

    init() {
        this.loadStats();
        this.loadReports();
    }

    loadStats() {
        const stats = dataManager.getStats();
        
        // Update stat cards
        const totalUsersEl = document.getElementById('totalUsers');
        const totalAgenciesEl = document.getElementById('totalAgencies');
        const pendingReportsEl = document.getElementById('pendingReports');
        const resolvedReportsEl = document.getElementById('resolvedReports');

        if (totalUsersEl) totalUsersEl.textContent = stats.totalUsers;
        if (totalAgenciesEl) totalAgenciesEl.textContent = stats.totalAgencies;
        if (pendingReportsEl) pendingReportsEl.textContent = stats.pendingReports;
        if (resolvedReportsEl) resolvedReportsEl.textContent = stats.resolvedReports;
    }

    loadReports() {
        const reports = dataManager.getReports();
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
                const date = new Date(report.created_at).toLocaleDateString();
                
                return `
                    <tr>
                        <td>${user ? user.username : 'Unknown'}</td>
                        <td>${report.report_type}</td>
                        <td>${statusBadge}</td>
                        <td>${date}</td>
                        <td><button class="btn btn-sm btn-outline-primary" onclick="viewReportDetails(${report.id})">View</button></td>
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
}

// Global function for viewing report details
function viewReportDetails(reportId) {
    const reports = dataManager.getReports();
    const users = dataManager.getUsers();
    const report = reports.find(r => r.id === reportId);
    
    if (report) {
        const user = users.find(u => u.id === report.user_id);
        const statusBadge = new AdminDashboard().getStatusBadge(report.status);
        
        const details = `
            <div class="modal fade" id="reportDetailsModal" tabindex="-1">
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
                                ${report.status !== 'resolved' ? `
                                    <button class="btn btn-success" onclick="updateReportStatus(${report.id}, 'resolved')">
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
        const existingModal = document.getElementById('reportDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', details);
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('reportDetailsModal'));
        modal.show();
    }
}

// Global function for opening map
function openMap(lat, lng) {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
}

// Global function for updating report status
function updateReportStatus(reportId, newStatus) {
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

// Initialize admin dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    new AdminDashboard();
});
