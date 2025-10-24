// Data Management System for AlertLink
class DataManager {
    constructor() {
        this.init();
    }

    init() {
        // Initialize default data if not exists
        this.initializeDefaultData();
    }

    // Initialize default data
    initializeDefaultData() {
        // Initialize users if not exists
        if (!localStorage.getItem('users')) {
            const defaultUsers = [
                {
                    id: 1,
                    username: 'admin',
                    email: 'admin@alertlink.com',
                    password: btoa('admin123'),
                    role: 'admin',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    username: 'agency1',
                    email: 'agency@alertlink.com',
                    password: btoa('agency123'),
                    role: 'agency',
                    agency_type: 'fire',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 3,
                    username: 'user1',
                    email: 'user@alertlink.com',
                    password: btoa('user123'),
                    role: 'user',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('users', JSON.stringify(defaultUsers));
        }

        // Initialize reports if not exists
        if (!localStorage.getItem('reports')) {
            const defaultReports = [
                {
                    id: 1,
                    user_id: 3,
                    report_type: 'Fire Emergency',
                    description: 'Fire reported in downtown area',
                    latitude: -1.2921,
                    longitude: 36.8219,
                    status: 'pending',
                    severity: 'High',
                    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: 2,
                    user_id: 3,
                    report_type: 'Power Outage',
                    description: 'Power outage in residential area',
                    latitude: -1.3000,
                    longitude: 36.8000,
                    status: 'in_progress',
                    severity: 'Medium',
                    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
                    updated_at: new Date(Date.now() - 30 * 60 * 1000).toISOString()
                }
            ];
            localStorage.setItem('reports', JSON.stringify(defaultReports));
        }

        // Initialize notifications if not exists
        if (!localStorage.getItem('notifications')) {
            const defaultNotifications = [
                {
                    id: 1,
                    report_id: 1,
                    recipient_id: 2,
                    message: 'New Fire Emergency reported by user at Lat: -1.2921, Lon: 36.8219',
                    is_read: false,
                    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: 2,
                    report_id: 2,
                    recipient_id: 2,
                    message: 'New Power Outage reported',
                    is_read: true,
                    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
                }
            ];
            localStorage.setItem('notifications', JSON.stringify(defaultNotifications));
        }
    }

    // Get all reports
    getReports() {
        const reports = localStorage.getItem('reports');
        return reports ? JSON.parse(reports) : [];
    }

    // Get reports by user ID
    getReportsByUser(userId) {
        const reports = this.getReports();
        return reports.filter(report => report.user_id === userId);
    }

    // Get reports by agency
    getReportsByAgency(agencyId) {
        const reports = this.getReports();
        const notifications = this.getNotifications();
        const agencyNotifications = notifications.filter(n => n.recipient_id === agencyId);
        const reportIds = agencyNotifications.map(n => n.report_id);
        return reports.filter(report => reportIds.includes(report.id));
    }

    // Add new report
    addReport(reportData) {
        const reports = this.getReports();
        const newReport = {
            id: Date.now(),
            user_id: reportData.user_id,
            report_type: reportData.report_type,
            description: reportData.description,
            latitude: reportData.latitude,
            longitude: reportData.longitude,
            status: 'pending',
            severity: reportData.severity,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        reports.push(newReport);
        localStorage.setItem('reports', JSON.stringify(reports));

        // Create notifications for relevant agencies
        this.createNotificationsForReport(newReport);

        return newReport;
    }

    // Create notifications for a report
    createNotificationsForReport(report) {
        const notifications = this.getNotifications();
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Map report types to agency types
        const agencyTypeMap = {
            'Fire Emergency': 'fire',
            'Power Outage': 'power',
            'Water Outage': 'water',
            'Road Blockage': 'road_maintenance',
            'Medical Emergency': 'medical'
        };

        const agencyType = agencyTypeMap[report.report_type];
        
        // Find relevant agencies
        const relevantAgencies = users.filter(user => 
            user.role === 'agency' && user.agency_type === agencyType
        );

        // Create notifications for agencies
        relevantAgencies.forEach(agency => {
            const notification = {
                id: Date.now() + Math.random(),
                report_id: report.id,
                recipient_id: agency.id,
                message: `New ${report.report_type} reported by user at Lat: ${report.latitude}, Lon: ${report.longitude}`,
                is_read: false,
                created_at: new Date().toISOString()
            };
            notifications.push(notification);
        });

        // Also notify all admins
        const admins = users.filter(user => user.role === 'admin');
        admins.forEach(admin => {
            const notification = {
                id: Date.now() + Math.random(),
                report_id: report.id,
                recipient_id: admin.id,
                message: `New ${report.report_type} reported`,
                is_read: false,
                created_at: new Date().toISOString()
            };
            notifications.push(notification);
        });

        localStorage.setItem('notifications', JSON.stringify(notifications));
    }

    // Get notifications
    getNotifications() {
        const notifications = localStorage.getItem('notifications');
        return notifications ? JSON.parse(notifications) : [];
    }

    // Get notifications by user ID
    getNotificationsByUser(userId) {
        const notifications = this.getNotifications();
        return notifications.filter(n => n.recipient_id === userId);
    }

    // Mark notification as read
    markNotificationAsRead(notificationId) {
        const notifications = this.getNotifications();
        const notification = notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.is_read = true;
            localStorage.setItem('notifications', JSON.stringify(notifications));
        }
    }

    // Update report status
    updateReportStatus(reportId, newStatus) {
        const reports = this.getReports();
        const report = reports.find(r => r.id === reportId);
        if (report) {
            report.status = newStatus;
            report.updated_at = new Date().toISOString();
            localStorage.setItem('reports', JSON.stringify(reports));
            return true;
        }
        return false;
    }

    // Get users
    getUsers() {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    }

    // Get statistics
    getStats() {
        const reports = this.getReports();
        const users = this.getUsers();
        
        return {
            totalUsers: users.length,
            totalAgencies: users.filter(u => u.role === 'agency').length,
            pendingReports: reports.filter(r => r.status === 'pending').length,
            inProgressReports: reports.filter(r => r.status === 'in_progress').length,
            resolvedReports: reports.filter(r => r.status === 'resolved').length,
            totalReports: reports.length
        };
    }

    // Get agency statistics
    getAgencyStats(agencyId) {
        const reports = this.getReportsByAgency(agencyId);
        const notifications = this.getNotificationsByUser(agencyId);
        
        return {
            assignedReports: reports.length,
            inProgressReports: reports.filter(r => r.status === 'in_progress').length,
            resolvedReports: reports.filter(r => r.status === 'resolved').length,
            unreadNotifications: notifications.filter(n => !n.is_read).length
        };
    }
}

// Initialize data manager
const dataManager = new DataManager();
