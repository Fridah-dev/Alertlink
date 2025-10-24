// View Reports functionality for agencies
class ViewReportsManager {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.loadReports();
        this.updateFilterButtons();
    }

    loadReports() {
        const reports = dataManager.getReportsByAgency(this.currentUser.id);
        const users = dataManager.getUsers();
        
        // Filter reports based on current filter
        let filteredReports = reports;
        if (this.currentFilter !== 'all') {
            filteredReports = reports.filter(report => report.status === this.currentFilter);
        }

        // Sort by date (newest first)
        filteredReports.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        this.displayReports(filteredReports, users);
        this.updateCounts(reports);
    }

    displayReports(reports, users) {
        const container = document.getElementById('reportsContainer');
        const emptyState = document.getElementById('emptyState');
        
        if (reports.length === 0) {
            container.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        container.style.display = 'block';
        emptyState.style.display = 'none';

        container.innerHTML = reports.map(report => {
            const user = users.find(u => u.id === report.user_id);
            const statusBadge = this.getStatusBadge(report.status);
            const date = new Date(report.created_at).toLocaleDateString();
            const time = new Date(report.created_at).toLocaleTimeString();
            
            return `
                <div class="col-md-6">
                    <div class="card report-card ${report.status} shadow-sm">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="mb-0">
                                    <i class="bi bi-exclamation-triangle-fill text-danger"></i>
                                    ${report.report_type}
                                </h6>
                                <small class="text-muted">Report #${report.id}</small>
                            </div>
                            ${statusBadge}
                        </div>
                        <div class="card-body">
                            <p class="mb-2">
                                <strong>Description:</strong> 
                                ${report.description}
                            </p>
                            
                            <div class="row g-2 mb-3">
                                <div class="col-6">
                                    <small class="text-muted">
                                        <i class="bi bi-person-fill"></i> 
                                        ${user ? user.username : 'Unknown'}
                                    </small>
                                </div>
                                <div class="col-6">
                                    <small class="text-muted">
                                        <i class="bi bi-envelope-fill"></i> 
                                        ${user ? user.email : 'Unknown'}
                                    </small>
                                </div>
                                <div class="col-6">
                                    <small class="text-muted">
                                        <i class="bi bi-calendar-fill"></i> 
                                        ${date} ${time}
                                    </small>
                                </div>
                                <div class="col-6">
                                    <small class="text-muted">
                                        <i class="bi bi-geo-alt-fill"></i> 
                                        ${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}
                                    </small>
                                </div>
                            </div>

                            <div class="d-flex gap-2">
                                <button class="btn btn-sm btn-primary flex-fill" onclick="viewDetails(${report.id})">
                                    <i class="bi bi-eye-fill"></i> View Details
                                </button>
                                <button class="btn btn-sm btn-success" onclick="openMap(${report.latitude}, ${report.longitude})">
                                    <i class="bi bi-map-fill"></i> Map
                                </button>
                                ${report.status !== 'resolved' ? `
                                    <div class="dropdown">
                                        <button class="btn btn-sm btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                                            <i class="bi bi-gear-fill"></i>
                                        </button>
                                        <ul class="dropdown-menu">
                                            ${report.status === 'pending' ? `
                                                <li>
                                                    <a class="dropdown-item" href="#" onclick="updateStatus(${report.id}, 'in_progress')">
                                                        <i class="bi bi-play-fill"></i> Start Working
                                                    </a>
                                                </li>
                                            ` : ''}
                                            <li>
                                                <a class="dropdown-item" href="#" onclick="updateStatus(${report.id}, 'resolved')">
                                                    <i class="bi bi-check-circle-fill"></i> Mark as Resolved
                                                </a>
                                            </li>
                                        </ul>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    updateCounts(reports) {
        const counts = {
            all: reports.length,
            pending: reports.filter(r => r.status === 'pending').length,
            in_progress: reports.filter(r => r.status === 'in_progress').length,
            resolved: reports.filter(r => r.status === 'resolved').length
        };

        document.getElementById('allCount').textContent = counts.all;
        document.getElementById('pendingCount').textContent = counts.pending;
        document.getElementById('inProgressCount').textContent = counts.in_progress;
        document.getElementById('resolvedCount').textContent = counts.resolved;
    }

    updateFilterButtons() {
        // Reset all buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('btn-primary', 'btn-warning', 'btn-info', 'btn-success');
            btn.classList.add('btn-outline-primary', 'btn-outline-warning', 'btn-outline-info', 'btn-outline-success');
        });

        // Activate current filter button
        const activeBtn = document.querySelector(`[onclick="filterReports('${this.currentFilter}')"]`);
        if (activeBtn) {
            activeBtn.classList.remove('btn-outline-primary', 'btn-outline-warning', 'btn-outline-info', 'btn-outline-success');
            if (this.currentFilter === 'all') {
                activeBtn.classList.add('btn-primary');
            } else if (this.currentFilter === 'pending') {
                activeBtn.classList.add('btn-warning');
            } else if (this.currentFilter === 'in_progress') {
                activeBtn.classList.add('btn-info');
            } else if (this.currentFilter === 'resolved') {
                activeBtn.classList.add('btn-success');
            }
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

// Global functions
function filterReports(filter) {
    const manager = new ViewReportsManager();
    manager.currentFilter = filter;
    manager.loadReports();
    manager.updateFilterButtons();
}

function viewDetails(reportId) {
    const reports = dataManager.getReports();
    const users = dataManager.getUsers();
    const report = reports.find(r => r.id === reportId);
    
    if (report) {
        const user = users.find(u => u.id === report.user_id);
        const statusBadge = new ViewReportsManager().getStatusBadge(report.status);
        
        document.getElementById('modalContent').innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <h6 class="text-primary">Report Information</h6>
                    <table class="table table-sm">
                        <tr><td><strong>Report ID:</strong></td><td>#${report.id}</td></tr>
                        <tr><td><strong>Type:</strong></td><td>${report.report_type}</td></tr>
                        <tr>
                            <td><strong>Status:</strong></td>
                            <td>${statusBadge}</td>
                        </tr>
                        <tr><td><strong>Created:</strong></td><td>${new Date(report.created_at).toLocaleString()}</td></tr>
                        <tr><td><strong>Updated:</strong></td><td>${new Date(report.updated_at).toLocaleString()}</td></tr>
                    </table>
                </div>
                <div class="col-md-6">
                    <h6 class="text-primary">Reporter Information</h6>
                    <table class="table table-sm">
                        <tr><td><strong>Name:</strong></td><td>${user ? user.username : 'Unknown'}</td></tr>
                        <tr><td><strong>Email:</strong></td><td>${user ? user.email : 'Unknown'}</td></tr>
                        <tr><td><strong>Latitude:</strong></td><td>${report.latitude}</td></tr>
                        <tr><td><strong>Longitude:</strong></td><td>${report.longitude}</td></tr>
                    </table>
                </div>
            </div>
            <div class="mt-3">
                <h6 class="text-primary">Description</h6>
                <p class="bg-light p-3 rounded">${report.description}</p>
            </div>
            <div class="mt-3">
                <button class="btn btn-primary" onclick="openMap(${report.latitude}, ${report.longitude})">
                    <i class="bi bi-map-fill"></i> View on Map
                </button>
                ${report.status !== 'resolved' ? `
                    <button class="btn btn-success" onclick="updateStatus(${report.id}, 'resolved')">
                        <i class="bi bi-check-circle-fill"></i> Mark as Resolved
                    </button>
                ` : ''}
            </div>
        `;
        
        const modal = new bootstrap.Modal(document.getElementById('detailsModal'));
        modal.show();
    }
}

function openMap(lat, lng) {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
}

function updateStatus(reportId, newStatus) {
    if (confirm(`Are you sure you want to mark this report as ${newStatus.replace('_', ' ')}?`)) {
        const success = dataManager.updateReportStatus(reportId, newStatus);
        if (success) {
            alert('Status updated successfully!');
            location.reload();
        } else {
            alert('Error: Could not update status');
        }
    }
}

// Initialize view reports when page loads
document.addEventListener('DOMContentLoaded', function() {
    new ViewReportsManager();
});
