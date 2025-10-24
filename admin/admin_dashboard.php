<?php
session_start();
if(!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
  header("Location: ../login.php");
  exit();
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Dashboard | AlertLink</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" rel="stylesheet">
  <link rel="stylesheet" href="../css/admin_dashboard.css">
</head>
<body>

<div class="sidebar">
  <h2 class="logo">AlertLink</h2>
  <ul class="nav flex-column">
    <li class="nav-item"><a href="#" class="nav-link active"><i class="bi bi-speedometer2"></i> Dashboard</a></li>
    <li class="nav-item"><a href="#" class="nav-link"><i class="bi bi-people"></i> Manage Users</a></li>
    <li class="nav-item"><a href="#" class="nav-link"><i class="bi bi-building"></i> Manage Agencies</a></li>
    <li class="nav-item"><a href="#" class="nav-link"><i class="bi bi-exclamation-circle"></i> All Reports</a></li>
    <li class="nav-item"><a href="../logout.php" class="nav-link text-danger"><i class="bi bi-box-arrow-right"></i> Logout</a></li>
  </ul>
</div>

<div class="main-content">
  <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-4">
    <span class="navbar-brand fw-semibold">
      Welcome, <?php echo htmlspecialchars($_SESSION['user']); ?> 👋
    </span>
  </nav>

  <div class="container mt-4">
    <div class="row g-4">
      <div class="col-md-3">
        <div class="card stat-card bg-primary text-white">
          <i class="bi bi-people"></i>
          <h4>150</h4>
          <p>Total Users</p>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card stat-card bg-info text-white">
          <i class="bi bi-building"></i>
          <h4>10</h4>
          <p>Agencies</p>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card stat-card bg-warning text-dark">
          <i class="bi bi-hourglass-split"></i>
          <h4>25</h4>
          <p>Pending Reports</p>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card stat-card bg-success text-white">
          <i class="bi bi-check-circle"></i>
          <h4>200</h4>
          <p>Resolved</p>
        </div>
      </div>
    </div>

    <div class="card mt-5 shadow-sm">
      <div class="card-header bg-primary text-white">
        <h5 class="mb-0">Recent Reports Overview</h5>
      </div>
      <div class="card-body">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>Reporter</th>
              <th>Type</th>
              <th>Status</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>John Doe</td>
              <td>Power Outage</td>
              <td><span class="badge bg-warning">Pending</span></td>
              <td>2025-10-22</td>
              <td><button class="btn btn-sm btn-outline-primary">View</button></td>
            </tr>
            <tr>
              <td>Mary Kamau</td>
              <td>Road Blockage</td>
              <td><span class="badge bg-success">Resolved</span></td>
              <td>2025-10-21</td>
              <td><button class="btn btn-sm btn-outline-primary">View</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<script src="../js/admin_dashboard.js"></script>
</body>
</html>
