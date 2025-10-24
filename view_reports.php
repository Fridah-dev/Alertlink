<?php
session_start();
if(!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'agency') {
  header("Location: ../login.php");
  exit();
}

include '../includes/config.php';

$agency_id = $_SESSION['user_id'];

// Get filter from URL
$status_filter = isset($_GET['status']) ? $_GET['status'] : 'all';

// Build query based on filter
$where_clause = "WHERE (n.recipient_id = ? OR r.assigned_agency_id = ?)";
$params = [$agency_id, $agency_id];

if ($status_filter !== 'all') {
  $where_clause .= " AND r.status = ?";
  $params[] = $status_filter;
}

$query = "
  SELECT DISTINCT
    r.id,
    r.report_type,
    r.description,
    r.status,
    r.latitude,
    r.longitude,
    r.created_at,
    r.updated_at,
    u.username as reporter_name,
    u.email as reporter_email
  FROM reports r
  JOIN users u ON r.user_id = u.id
  LEFT JOIN notifications n ON r.id = n.report_id
  $where_clause
  ORDER BY r.created_at DESC
";

$stmt = $pdo->prepare($query);
$stmt->execute($params);
$reports = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Get counts for each status
$count_query = "
  SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN r.status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
    SUM(CASE WHEN r.status = 'resolved' THEN 1 ELSE 0 END) as resolved
  FROM reports r
  LEFT JOIN notifications n ON r.id = n.report_id
  WHERE (n.recipient_id = ? OR r.assigned_agency_id = ?)
";
$count_stmt = $pdo->prepare($count_query);
$count_stmt->execute([$agency_id, $agency_id]);
$counts = $count_stmt->fetch(PDO::FETCH_ASSOC);
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>View Reports | AlertLink</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" rel="stylesheet">
  <link rel="stylesheet" href="../css/agency_dashboard.css">
  <style>
    .filter-btn {
      transition: all 0.3s;
    }
    .filter-btn:hover {
      transform: translateY(-2px);
    }
    .report-card {
      transition: all 0.3s;
      border-left: 4px solid #0d6efd;
    }
    .report-card:hover {
      transform: translateX(5px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .report-card.pending {
      border-left-color: #ffc107;
    }
    .report-card.in_progress {
      border-left-color: #0dcaf0;
    }
    .report-card.resolved {
      border-left-color: #198754;
    }
  </style>
</head>
<body>

<div class="sidebar">
  <h2 class="logo">AlertLink</h2>
  <ul class="nav flex-column">
    <li class="nav-item">
      <a href="agency_dashboard.php" class="nav-link">
        <i class="bi bi-speedometer2"></i> Dashboard
      </a>
    </li>
    <li class="nav-item">
      <a href="view_reports.php" class="nav-link active">
        <i class="bi bi-flag"></i> All Reports
      </a>
    </li>
    <li class="nav-item">
      <a href="agency_dashboard.php#notificationsSection" class="nav-link">
        <i class="bi bi-bell-fill"></i> Notifications
      </a>
    </li>
    <li class="nav-item">
      <a href="view_reports.php?status=resolved" class="nav-link">
        <i class="bi bi-check2-circle"></i> Resolved Cases
      </a>
    </li>
    <li class="nav-item">
      <a href="../logout.php" class="nav-link text-danger">
        <i class="bi bi-box-arrow-right"></i> Logout
      </a>
    </li>
  </ul>
</div>

<div class="main-content">
  <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-4">
    <span class="navbar-brand fw-semibold">
      <i class="bi bi-folder2-open"></i> View Reports
    </span>
    <a href="agency_dashboard.php" class="btn btn-outline-primary btn-sm ms-auto">
      <i class="bi bi-arrow-left"></i> Back to Dashboard
    </a>
  </nav>

  <div class="container mt-4">
    
    <!-- Filter Buttons -->
    <div class="row g-3 mb-4">
      <div class="col-md-3">
        <a href="view_reports.php?status=all" class="btn filter-btn w-100 <?= $status_filter === 'all' ? 'btn-primary' : 'btn-outline-primary' ?>">
          <i class="bi bi-list-ul"></i> All Reports
          <span class="badge bg-light text-dark ms-2"><?= $counts['total'] ?></span>
        </a>
      </div>
      <div class="col-md-3">
        <a href="view_reports.php?status=pending" class="btn filter-btn w-100 <?= $status_filter === 'pending' ? 'btn-warning' : 'btn-outline-warning' ?>">
          <i class="bi bi-clock-fill"></i> Pending
          <span class="badge bg-light text-dark ms-2"><?= $counts['pending'] ?></span>
        </a>
      </div>
      <div class="col-md-3">
        <a href="view_reports.php?status=in_progress" class="btn filter-btn w-100 <?= $status_filter === 'in_progress' ? 'btn-info' : 'btn-outline-info' ?>">
          <i class="bi bi-hourglass-split"></i> In Progress
          <span class="badge bg-light text-dark ms-2"><?= $counts['in_progress'] ?></span>
        </a>
      </div>
      <div class="col-md-3">
        <a href="view_reports.php?status=resolved" class="btn filter-btn w-100 <?= $status_filter === 'resolved' ? 'btn-success' : 'btn-outline-success' ?>">
          <i class="bi bi-check-circle-fill"></i> Resolved
          <span class="badge bg-light text-dark ms-2"><?= $counts['resolved'] ?></span>
        </a>
      </div>
    </div>

    <!-- Reports Display -->
    <?php if (count($reports) > 0): ?>
      <div class="row g-4">
        <?php foreach ($reports as $report): ?>
          <div class="col-md-6">
            <div class="card report-card <?= $report['status'] ?> shadow-sm">
              <div class="card-header d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="mb-0">
                    <i class="bi bi-exclamation-triangle-fill text-danger"></i>
                    <?= htmlspecialchars($report['report_type']) ?>
                  </h6>
                  <small class="text-muted">Report #<?= $report['id'] ?></small>
                </div>
                <span class="badge bg-<?= $report['status'] === 'pending' ? 'warning' : ($report['status'] === 'resolved' ? 'success' : 'info') ?>">
                  <?= ucfirst(str_replace('_', ' ', $report['status'])) ?>
                </span>
              </div>
              <div class="card-body">
                <p class="mb-2">
                  <strong>Description:</strong> 
                  <?= htmlspecialchars($report['description']) ?>
                </p>
                
                <div class="row g-2 mb-3">
                  <div class="col-6">
                    <small class="text-muted">
                      <i class="bi bi-person-fill"></i> 
                      <?= htmlspecialchars($report['reporter_name']) ?>
                    </small>
                  </div>
                  <div class="col-6">
                    <small class="text-muted">
                      <i class="bi bi-envelope-fill"></i> 
                      <?= htmlspecialchars($report['reporter_email']) ?>
                    </small>
                  </div>
                  <div class="col-6">
                    <small class="text-muted">
                      <i class="bi bi-calendar-fill"></i> 
                      <?= date('M d, Y H:i', strtotime($report['created_at'])) ?>
                    </small>
                  </div>
                  <div class="col-6">
                    <small class="text-muted">
                      <i class="bi bi-geo-alt-fill"></i> 
                      <?= round($report['latitude'], 4) ?>, <?= round($report['longitude'], 4) ?>
                    </small>
                  </div>
                </div>

                <div class="d-flex gap-2">
                  <button class="btn btn-sm btn-primary flex-fill" onclick="viewDetails(<?= $report['id'] ?>)">
                    <i class="bi bi-eye-fill"></i> View Details
                  </button>
                  <button class="btn btn-sm btn-success" onclick="openMap(<?= $report['latitude'] ?>, <?= $report['longitude'] ?>)">
                    <i class="bi bi-map-fill"></i> Map
                  </button>
                  <?php if ($report['status'] !== 'resolved'): ?>
                    <div class="dropdown">
                      <button class="btn btn-sm btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                        <i class="bi bi-gear-fill"></i>
                      </button>
                      <ul class="dropdown-menu">
                        <?php if ($report['status'] === 'pending'): ?>
                          <li>
                            <a class="dropdown-item" href="#" onclick="updateStatus(<?= $report['id'] ?>, 'in_progress')">
                              <i class="bi bi-play-fill"></i> Start Working
                            </a>
                          </li>
                        <?php endif; ?>
                        <li>
                          <a class="dropdown-item" href="#" onclick="updateStatus(<?= $report['id'] ?>, 'resolved')">
                            <i class="bi bi-check-circle-fill"></i> Mark as Resolved
                          </a>
                        </li>
                      </ul>
                    </div>
                  <?php endif; ?>
                </div>
              </div>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    <?php else: ?>
      <div class="card shadow-sm">
        <div class="card-body text-center py-5">
          <i class="bi bi-inbox fs-1 text-muted"></i>
          <h5 class="mt-3 text-muted">No Reports Found</h5>
          <p class="text-muted">
            <?php if ($status_filter === 'all'): ?>
              No reports have been assigned to you yet.
            <?php else: ?>
              No <?= str_replace('_', ' ', $status_filter) ?> reports found.
            <?php endif; ?>
          </p>
        </div>
      </div>
    <?php endif; ?>

  </div>
</div>

<!-- Report Details Modal -->
<div class="modal fade" id="detailsModal" tabindex="-1">
  <div class="modal-dialog modal-lg">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title"><i class="bi bi-info-circle-fill"></i> Report Details</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body" id="modalContent">
        <div class="text-center py-4">
          <div class="spinner-border text-primary"></div>
        </div>
      </div>
    </div>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<script>
function viewDetails(reportId) {
  const modal = new bootstrap.Modal(document.getElementById('detailsModal'));
  modal.show();
  
  fetch(`get_report_details.php?id=${reportId}`)
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        displayReportDetails(data.report);
      } else {
        document.getElementById('modalContent').innerHTML = 
          `<div class="alert alert-danger">Error loading report details</div>`;
      }
    })
    .catch(error => {
      document.getElementById('modalContent').innerHTML = 
        `<div class="alert alert-danger">Network error: ${error.message}</div>`;
    });
}

function displayReportDetails(report) {
  const statusBadge = report.status === 'pending' ? 'warning' : 
                     (report.status === 'resolved' ? 'success' : 'info');
  
  document.getElementById('modalContent').innerHTML = `
    <div class="row">
      <div class="col-md-6">
        <h6 class="text-primary">Report Information</h6>
        <table class="table table-sm">
          <tr><td><strong>Report ID:</strong></td><td>#${report.id}</td></tr>
          <tr><td><strong>Type:</strong></td><td>${report.report_type}</td></tr>
          <tr>
            <td><strong>Status:</strong></td>
            <td><span class="badge bg-${statusBadge}">${report.status.replace('_', ' ')}</span></td>
          </tr>
          <tr><td><strong>Created:</strong></td><td>${new Date(report.created_at).toLocaleString()}</td></tr>
          <tr><td><strong>Updated:</strong></td><td>${new Date(report.updated_at).toLocaleString()}</td></tr>
        </table>
      </div>
      <div class="col-md-6">
        <h6 class="text-primary">Reporter Information</h6>
        <table class="table table-sm">
          <tr><td><strong>Name:</strong></td><td>${report.reporter_name}</td></tr>
          <tr><td><strong>Email:</strong></td><td>${report.reporter_email}</td></tr>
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
}

function openMap(lat, lng) {
  window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
}

function updateStatus(reportId, newStatus) {
  if (!confirm(`Are you sure you want to mark this report as ${newStatus.replace('_', ' ')}?`)) {
    return;
  }
  
  fetch('../update_report_status.php', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({ report_id: reportId, status: newStatus })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      alert('Status updated successfully!');
      location.reload();
    } else {
      alert('Error: ' + data.message);
    }
  })
  .catch(error => {
    alert('Network error: ' + error.message);
  });
}
</script>
</body>
</html>