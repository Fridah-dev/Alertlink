<?php include 'includes/header.php'; ?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AlertLink | Smart Outage & Emergency Reporting</title>

  <!-- Bootstrap CSS -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <!-- Icons -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" rel="stylesheet">
  <!-- Custom CSS -->
  <link rel="stylesheet" href="css/homepage.css">
</head>

<body>

<!-- ===== HERO SECTION ===== -->
<section class="hero d-flex align-items-center justify-content-center text-center text-light">
  <div class="container">
    <h1 class="display-4 fw-bold mb-3 animate-text">🚨 Welcome to AlertLink</h1>
    <p class="lead mb-4">Empowering communities through real-time outage and emergency reporting.</p>
    <div class="d-flex justify-content-center gap-3">
      <a href="report.php" class="btn btn-danger btn-lg px-4"><i class="bi bi-exclamation-triangle-fill me-2"></i>Report Issue</a>
      <a href="notifications.php" class="btn btn-outline-light btn-lg px-4"><i class="bi bi-bell-fill me-2"></i>View Alerts</a>
    </div>
  </div>
</section>

<!-- ===== ABOUT SECTION ===== -->
<section class="py-5 bg-light text-center">
  <div class="container">
    <h2 class="fw-bold text-success mb-4">How AlertLink Works</h2>
    <div class="row g-4">
      <div class="col-md-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <i class="bi bi-phone-fill fs-1 text-danger mb-3"></i>
            <h5 class="fw-bold">1. Report an Outage</h5>
            <p>Citizens report issues like fires, electricity, or water outages instantly via the platform.</p>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <i class="bi bi-hdd-network-fill fs-1 text-primary mb-3"></i>
            <h5 class="fw-bold">2. Alert Sent to Authorities</h5>
            <p>Reports are automatically directed to the correct department for immediate action.</p>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <i class="bi bi-check2-circle fs-1 text-success mb-3"></i>
            <h5 class="fw-bold">3. Track Resolution</h5>
            <p>Citizens receive updates and notifications as authorities handle the situation.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ===== CTA SECTION ===== -->
<section class="cta text-light text-center py-5">
  <div class="container">
    <h2 class="fw-bold mb-3">Together We Build Safer Communities 💪</h2>
    <p class="lead mb-4">Be part of the change. Report, act, and stay informed with AlertLink.</p>
    <a href="register.php" class="btn btn-light btn-lg px-4">Join Now</a>
  </div>
</section>

<!-- ===== FOOTER ===== -->
<footer class="text-center py-4 bg-dark text-light mt-5">
  <p class="mb-0">© 2025 <strong>AlertLink</strong> — Smart Emergency & Outage Reporting System</p>
</footer>

<!-- Bootstrap JS -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<!-- Custom JS -->
<script src="js/script.js"></script>

</body>
</html>
