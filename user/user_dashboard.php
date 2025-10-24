<?php 
session_start(); 
if (!isset($_SESSION['user_id'])) {   
    header("Location: ../login.php");   
    exit(); 
} 
?>

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>User Dashboard | CiviGuard</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" rel="stylesheet">
<link href="../css/user_dashboard.css" rel="stylesheet">
<style>
/* Sidebar */
.sidebar {
    width: 220px;
    position: fixed;
    top:0; left:0; bottom:0;
    background: #1f2937; color: #fff; padding:1rem;
}
.sidebar .logo { font-size: 1.5rem; font-weight: bold; margin-bottom:2rem; }
.sidebar .nav-link { color:#cbd5e1; margin-bottom:0.5rem; transition:0.2s; }
.sidebar .nav-link.active, .sidebar .nav-link:hover { background:#4f46e5; color:#fff; border-radius:6px; }

/* Main content */
.main-content { margin-left:240px; padding:2rem; }

/* Outage cards */
.outage-card { border-radius: 12px; transition: transform 0.3s; overflow: hidden; }
.outage-card:hover { transform: scale(1.03); cursor:pointer; }

/* Card images uniform size */
.outage-card img { width: 100%; height: 200px; object-fit: cover; }

/* Emergency button */
.emergency-btn { transition: 0.2s; }
.emergency-btn:disabled { opacity: 0.6; cursor: not-allowed; }

/* Toast container */
.toast-container { position: fixed; top:1rem; right:1rem; z-index: 9999; }
</style>
</head>
<body>

<!-- Sidebar -->
<div class="sidebar">
    <h2 class="logo">CiviGuard</h2>
    <ul class="nav flex-column">
        <li class="nav-item"><a href="#" class="nav-link active"><i class="bi bi-speedometer2"></i> Dashboard</a></li>
        <li class="nav-item"><a href="report_outage.php" class="nav-link"><i class="bi bi-plus-circle"></i> Report Outage</a></li>
        <li class="nav-item"><a href="notifications.php" class="nav-link"><i class="bi bi-bell"></i> Notifications</a></li>
        <li class="nav-item"><a href="../logout.php" class="nav-link text-danger"><i class="bi bi-box-arrow-right"></i> Logout</a></li>
    </ul>
</div>

<!-- Main Content -->
<div class="main-content">
    <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm rounded-3 mb-4 px-4">
        <span class="navbar-brand fw-semibold">Welcome, <?php echo htmlspecialchars($_SESSION['user']); ?> 👋</span>
    </nav>

    <div class="container mt-4">
        <h4 class="fw-bold mb-4 text-primary">Nearby Alerts</h4>
        <div class="row g-4">

            <?php
            // Array of alerts
            $alerts = [
                ['title'=>'Power Outage','img'=>'electricity.jpg','desc'=>'Widespread blackout reported in your area.'],
                ['title'=>'Water Outage','img'=>'water.jpg','desc'=>'Low water pressure or no supply in the area.'],
                ['title'=>'Road Blockage','img'=>'road.jpg','desc'=>'Major road obstruction due to accident or debris.'],
                ['title'=>'Disease Outbreak','img'=>'disease.jpg','desc'=>'Reports of health hazards or contagious disease.'],
                ['title'=>'Floods','img'=>'floods.jpg','desc'=>'Heavy rains causing flooding in certain areas.'],
                ['title'=>'Network Issues','img'=>'network.jpg','desc'=>'Internet or mobile network disruptions.'],
            ];

            foreach($alerts as $alert){
                echo '<div class="col-md-4">
                        <div class="card outage-card shadow-sm">
                            <img src="../images/'.$alert['img'].'" class="card-img-top" alt="'.$alert['title'].'">
                            <div class="card-body">
                                <h5 class="card-title">'.$alert['title'].'</h5>
                                <p class="card-text text-muted">'.$alert['desc'].'</p>
                                <button class="btn btn-danger w-100" data-bs-toggle="modal" data-bs-target="#reportModal" data-outage="'.$alert['title'].'">
                                    <i class="bi bi-geo-alt-fill"></i> Emergency & Share Location
                                </button>
                            </div>
                        </div>
                    </div>';
            }
            ?>

        </div>
    </div>
</div>

<!-- Emergency Report Modal -->
<div class="modal fade" id="reportModal" tabindex="-1" aria-labelledby="reportModalLabel" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <form id="emergencyForm">
        <div class="modal-header">
          <h5 class="modal-title" id="reportModalLabel">Report Emergency</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
            <input type="hidden" id="modalOutageType" name="outage">
            <div class="mb-3">
                <label for="severity" class="form-label">Severity</label>
                <select id="severity" class="form-select" name="severity" required>
                    <option value="">Select Severity</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="descriptionModal" class="form-label">Description</label>
                <textarea id="descriptionModal" name="description" class="form-control" rows="3" placeholder="Add details..." required></textarea>
            </div>
        </div>
        <div class="modal-footer">
          <button type="submit" class="btn btn-primary" id="submitEmergencyBtn">
            <i class="bi bi-send-fill"></i> Submit
          </button>
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
        </div>
      </form>
    </div>
  </div>
</div>

<!-- Toast container -->
<div class="toast-container" id="toastContainer"></div>

<!-- Bootstrap JS -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>

<script>
// Populate modal with outage type
var reportModal = document.getElementById('reportModal');
reportModal.addEventListener('show.bs.modal', function (event) {
  var button = event.relatedTarget;
  var outageType = button.getAttribute('data-outage');
  document.getElementById('modalOutageType').value = outageType;
  document.getElementById('reportModalLabel').innerText = `${outageType} Emergency Report`;
});

// Handle form submission
document.getElementById('emergencyForm').addEventListener('submit', function(e){
    e.preventDefault();
    const outage = document.getElementById('modalOutageType').value;
    const severity = document.getElementById('severity').value;
    const description = document.getElementById('descriptionModal').value;
    const button = document.getElementById('submitEmergencyBtn');

    if(!navigator.geolocation){
        alert('⚠️ Geolocation not supported by your browser.');
        return;
    }

    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';

    navigator.geolocation.getCurrentPosition(position=>{
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        fetch('../submit_report.php', {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({
                outage: outage,
                severity: severity,
                latitude: lat,
                longitude: lon,
                description: description
            })
        })
        .then(res=>res.json())
        .then(data=>{
            if(data.success){
                showToast('Success', `${outage} reported successfully! Report ID: ${data.report_id}`, 'success');
                document.getElementById('emergencyForm').reset();
                bootstrap.Modal.getInstance(reportModal).hide();
            }else{
                showToast('Error', data.message, 'danger');
            }
        })
        .catch(err=>{
            showToast('Error', err.message, 'danger');
        })
        .finally(()=>{
            button.disabled=false;
            button.innerHTML='<i class="bi bi-send-fill"></i> Submit';
        });

    }, error=>{
        button.disabled=false;
        button.innerHTML='<i class="bi bi-send-fill"></i> Submit';
        alert("⚠️ Please allow location access to report this emergency.");
    });
});

// Toast helper
function showToast(title,message,type='info'){
    const container = document.getElementById('toastContainer');
    const toastEl = document.createElement('div');
    toastEl.className=`toast align-items-center text-white bg-${type} border-0`;
    toastEl.setAttribute('role','alert');
    toastEl.innerHTML=`
        <div class="d-flex">
            <div class="toast-body"><strong>${title}:</strong> ${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>`;
    container.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
    toastEl.addEventListener('hidden.bs.toast',()=>toastEl.remove());
}
</script>
</body>
</html>
