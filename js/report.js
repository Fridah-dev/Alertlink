// Report functionality
class ReportManager {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        this.init();
    }

    init() {
        this.loadEmergencyTypes();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Emergency type selection
        document.addEventListener('click', (e) => {
            if (e.target.closest('.emergency-type-card')) {
                const card = e.target.closest('.emergency-type-card');
                const type = card.dataset.type;
                this.selectEmergencyType(type);
            }
        });

        // Form submission
        const reportForm = document.getElementById('reportForm');
        if (reportForm) {
            reportForm.addEventListener('submit', (e) => this.handleReportSubmission(e));
        }
    }

    loadEmergencyTypes() {
        const emergencyTypes = [
            {
                type: 'Fire Emergency',
                icon: 'bi-fire',
                color: 'danger',
                description: 'Fire, smoke, or burning incidents'
            },
            {
                type: 'Power Outage',
                icon: 'bi-lightning',
                color: 'warning',
                description: 'Electrical power failures'
            },
            {
                type: 'Water Outage',
                icon: 'bi-droplet',
                color: 'info',
                description: 'Water supply interruptions'
            },
            {
                type: 'Road Blockage',
                icon: 'bi-sign-stop',
                color: 'secondary',
                description: 'Road obstructions or accidents'
            },
            {
                type: 'Medical Emergency',
                icon: 'bi-heart-pulse',
                color: 'danger',
                description: 'Health emergencies requiring immediate attention'
            },
            {
                type: 'Flood Emergency',
                icon: 'bi-cloud-rain',
                color: 'primary',
                description: 'Flooding or water-related emergencies'
            }
        ];

        const container = document.getElementById('emergencyTypes');
        if (container) {
            container.innerHTML = emergencyTypes.map(emergency => `
                <div class="col-md-4 col-sm-6">
                    <div class="card emergency-type-card h-100" data-type="${emergency.type}" style="cursor: pointer;">
                        <div class="card-body text-center">
                            <i class="bi ${emergency.icon} fs-1 text-${emergency.color} mb-3"></i>
                            <h5 class="card-title">${emergency.type}</h5>
                            <p class="card-text text-muted">${emergency.description}</p>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    selectEmergencyType(type) {
        // Hide emergency types
        document.getElementById('emergencyTypes').style.display = 'none';
        
        // Show form
        const reportForm = document.getElementById('reportForm');
        if (reportForm) {
            reportForm.style.display = 'block';
            document.getElementById('reportType').value = type;
        }
    }

    async handleReportSubmission(e) {
        e.preventDefault();
        
        const reportType = document.getElementById('reportType').value;
        const severity = document.getElementById('severity').value;
        const description = document.getElementById('description').value;
        const location = document.getElementById('location').value;
        const shareLocation = document.getElementById('shareLocation').checked;
        
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Submitting...';

        try {
            let latitude = 0;
            let longitude = 0;

            if (shareLocation) {
                const position = await this.getCurrentPosition();
                latitude = position.coords.latitude;
                longitude = position.coords.longitude;
            }

            const reportData = {
                report_type: reportType,
                description: description + (location ? `\n\nLocation: ${location}` : ''),
                latitude: latitude,
                longitude: longitude,
                severity: severity
            };

            // Check if API client is available
            if (!window.apiClient) {
                // Fallback to localStorage if backend is not available
                this.handleOfflineSubmission(reportData);
                return;
            }

            const response = await window.apiClient.submitReport(reportData);
            
            if (response.success) {
                // Show success message
                document.getElementById('reportForm').style.display = 'none';
                document.getElementById('successMessage').style.display = 'block';
                document.getElementById('reportId').textContent = response.report_id;
                
                this.showToast('Success', 'Emergency report submitted successfully!', 'success');
            } else {
                throw new Error(response.message);
            }

        } catch (error) {
            // If it's a network error, try offline mode
            if (error.message.includes('fetch') || error.message.includes('Network')) {
                this.handleOfflineSubmission({
                    report_type: reportType,
                    description: description + (location ? `\n\nLocation: ${location}` : ''),
                    latitude: latitude,
                    longitude: longitude,
                    severity: severity
                });
            } else {
                this.showToast('Error', error.message || 'Please allow location access to submit the report.', 'danger');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="bi bi-send-fill"></i> Submit Emergency Report';
            }
        }
    }

    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
        });
    }

    // Handle offline submission (fallback to localStorage)
    handleOfflineSubmission(reportData) {
        try {
            // Get current user
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            
            // Create report with offline ID
            const offlineReport = {
                id: Date.now(),
                user_id: currentUser.id || 0,
                report_type: reportData.report_type,
                description: reportData.description,
                latitude: reportData.latitude,
                longitude: reportData.longitude,
                status: 'pending',
                severity: reportData.severity,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                offline: true // Mark as offline report
            };

            // Save to localStorage
            const reports = JSON.parse(localStorage.getItem('reports') || '[]');
            reports.push(offlineReport);
            localStorage.setItem('reports', JSON.stringify(reports));

            // Show success message
            document.getElementById('reportForm').style.display = 'none';
            document.getElementById('successMessage').style.display = 'block';
            document.getElementById('reportId').textContent = offlineReport.id;
            
            this.showToast('Success', 'Emergency report saved offline! Will sync when server is available.', 'warning');
            
        } catch (error) {
            this.showToast('Error', 'Failed to save report offline: ' + error.message, 'danger');
            document.getElementById('submitBtn').disabled = false;
            document.getElementById('submitBtn').innerHTML = '<i class="bi bi-send-fill"></i> Submit Emergency Report';
        }
    }

    showToast(title, message, type = 'info') {
        const container = document.querySelector('.toast-container');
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

// Initialize report manager when page loads
document.addEventListener('DOMContentLoaded', function() {
    new ReportManager();
});
