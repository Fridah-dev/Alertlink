<?php
session_start();
if(!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'agency') {
    header("Location: ../login.php");
    exit();
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Agency Dashboard | AlertLink</title>

<!-- Bootstrap & Icons -->
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" rel="stylesheet">

<!-- Custom CSS -->
<link rel="stylesheet" href="../css/agency_dashboard.css">
<style>
/* Sidebar */
.sidebar {
    width: 220px;
    position: fixed;
    top: 0; left: 0; bottom: 0;
    background: #1f2937;
    color: #fff;
    padding: 1rem;
}
.sidebar .logo { font-size: 1.5rem; font-weight: bold; margin-bottom: 2rem; }
.sidebar .nav-link { color: #cbd5e1; margin-bottom: 0.5rem; transition: 0.2s; }
.sidebar .nav-link.active, .sidebar .nav-link:hover { background: #4f46e5; color: #fff; border-radius: 6px; }

/* Main Content */
.main-content { margin-left: 240px; padding: 2rem; }

/* Stat Cards */
.stat-card { padding: 20px; border-radius: 12px; text-align: center; transition: transform 0.3s; cursor: pointer; }
.stat-card:hover { transform: scale(1.05); }
.stat-card i { font-size: 2.5rem; margin-bottom: 10px; }

/* Badge Pulse */
.pulse::after {
    content: '';
    position: absolute;
    top: -5px; right: -5px;
    width: 12px; height: 12px;
    background: red; border-radius: 50%;
    animation: pulse 1.5s infinite;
}
@keyframes pulse {
    0% { transform: scale(0.8); opacity: 0.7; }
    50% { transform: scale(1.2); opacity: 1; }
    100% { transform: scale(0.8); opacity: 0.7; }
}

/* Unread row highlight */
.unread { background-color: #fff3cd !important; }

/* Loading Spinner */
.spinner {
    display: none; margin: auto; border: 4px solid #f3f3f3;
    border-top: 4px solid #4f46e5; border-radius: 50%; width: 30px; height: 30px;
    animation: spin 1s linear infinite;
}
@keyframes spin { 100% { transform: rotate(360deg); } }

/* Table */
.table-hover tbody tr:hover { background-color: #e0e7ff; cursor: pointer; }

/* Toast notifications */
.toast-container { position: fixed; top: 1rem; right: 1rem; z-index: 9999; }
</style>
</head>
<body>

<!-- Sidebar -->
<div class="sidebar">
    <h2 class="logo">AlertLink</h2>
    <ul class="nav flex-column">
        <li class="nav-item">
            <a href="#" class="nav-link active position-relative">
                <i class="bi bi-speedometer2"></i> Dashboard
                <span id="unread-badge" class="badge bg-danger pulse position-absolute top-0 start-100 translate-middle">0</span>
            </a>
        </li>
        <li class="nav-item"><a href="#" class="nav-link"><i class="bi bi-flag"></i> Assigned Reports</a></li>
        <li class="nav-item"><a href="#" class="nav-link"><i class="bi bi-check2-circle"></i> Resolved Cases</a></li>
        <li class="nav-item"><a href="../logout.php" class="nav-link text-danger"><i class="bi bi-box-arrow-right"></i> Logout</a></li>
    </ul>
</div>

<!-- Main Content -->
<div class="main-content">
    <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm rounded-3 mb-4 px-4">
        <span class="navbar-brand fw-semibold">Welcome, <?php echo htmlspecialchars($_SESSION['user']); ?> 👋</span>
        <small id="last-update" class="text-muted ms-auto"></small>
    </nav>

    <!-- Stat Cards -->
    <div class="row g-4 mb-5">
        <div class="col-md-4">
            <div class="card stat-card bg-primary text-white">
                <i class="bi bi-list-task"></i>
                <h4 id="assigned-count">20</h4>
                <p>Assigned Reports</p>
            </div>
        </div>
        <div class="col-md-4">
            <div class="card stat-card bg-warning text-dark">
                <i class="bi bi-hourglass-split"></i>
                <h4 id="in-progress-count">8</h4>
                <p>In Progress</p>
            </div>
        </div>
        <div class="col-md-4">
            <div class="card stat-card bg-success text-white">
                <i class="bi bi-check-circle"></i>
                <h4 id="resolved-count">12</h4>
                <p>Resolved</p>
            </div>
        </div>
    </div>

    <!-- Recent Reports Table -->
    <div class="card shadow-sm rounded-4">
        <div class="card-header bg-primary text-white">
            <h5 class="mb-0">Recent Assigned Reports</h5>
        </div>
        <div class="card-body position-relative">
            <div class="spinner" id="loading-spinner"></div>
            <table class="table table-hover" id="reports-table">
                <thead class="table-light">
                    <tr>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Time Assigned</th>
                        <th>Coordinates</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    <tr class="unread">
                        <td>Fire Emergency</td>
                        <td><span class="badge bg-warning">In Progress</span></td>
                        <td>2025-10-21 10:30:00</td>
                        <td>Lat: -1.234, Lon: 36.789</td>
                        <td><button class="btn btn-sm btn-outline-primary">View</button></td>
                    </tr>
                    <tr>
                        <td>Road Blockage</td>
                        <td><span class="badge bg-success">Resolved</span></td>
                        <td>2025-10-20 15:00:00</td>
                        <td>Lat: -1.245, Lon: 36.790</td>
                        <td><button class="btn btn-sm btn-outline-primary">View</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>

</div>

<!-- Toast container -->
<div class="toast-container" id="toast-container"></div>

<!-- Bootstrap JS -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>

<script>
// Helper: Time ago
function timeAgo(dateStr){
    const date = new Date(dateStr);
    const seconds = Math.floor((new Date() - date)/1000);
    if(seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds/60);
    if(minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes/60);
    if(hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours/24);
    return `${days}d ago`;
}

// Refresh dashboard
const spinner = document.getElementById('loading-spinner');
const lastUpdate = document.getElementById('last-update');
const unreadBadge = document.getElementById('unread-badge');
const reportsTable = document.getElementById('reports-table').querySelector('tbody');

function refreshDashboard(){
    spinner.style.display = 'block';
    setTimeout(()=>{
        spinner.style.display = 'none';
        lastUpdate.textContent = 'Last updated: ' + new Date().toLocaleTimeString();

        // Update unread badge
        let unreadRows = reportsTable.querySelectorAll('tr.unread').length;
        unreadBadge.textContent = unreadRows;

        // Update "time ago" column
        reportsTable.querySelectorAll('tr').forEach(tr=>{
            let td = tr.cells[2];
            td.textContent = timeAgo(td.textContent);
        });

    }, 500);
}

// Click to mark read
reportsTable.querySelectorAll('tr.unread').forEach(tr=>{
    tr.addEventListener('click', ()=>{
        tr.classList.remove('unread');
        refreshDashboard();
    });
});

// Auto-refresh every 30s
refreshDashboard();
setInterval(refreshDashboard, 30000);
</script>
</body>
</html>
