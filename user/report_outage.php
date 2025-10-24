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
<title>Report Outage | CiviGuard</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" rel="stylesheet">
<link href="../css/user_dashboard.css" rel="stylesheet">
<style>
.container { max-width: 800px; margin-top: 2rem; }
.card { border-radius: 1rem; position: relative; padding-top: 2rem; }
#submitBtn { width: 100%; }
/* Close button */
.card .close-btn {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    font-size: 1.2rem;
    border: none;
    background: transparent;
    color: #6c757d;
    cursor: pointer;
}
.card .close-btn:hover { color: #dc3545; }
</style>
</head>
<body>

<div class="main-content">
    <div class="container">
        <h3 class="text-primary mb-4">Report an Outage</h3>

        <div class="card shadow-sm p-4" id="reportCard">
            <!-- Close Button -->
            <button class="close-btn" onclick="document.getElementById('reportCard').style.display='none';" title="Close">&times;</button>

            <form id="outageForm">
                <div class="mb-3">
                    <label for="type" class="form-label">Outage Type</label>
                    <select class="form-select" id="type" required>
                        <option value="">Select Outage Type</option>
                        <option value="Power Outage">Power Outage</option>
                        <option value="Water Outage">Water Outage</option>
                        <option value="Road Blockage">Road Blockage</option>
                        <option value="Disease Outbreak">Disease Outbreak</option>
                        <option value="Floods">Floods</option>
                        <option value="Network Issues">Network Issues</option>
                    </select>
                </div>

                <div class="mb-3">
                    <label for="description" class="form-label">Description</label>
                    <textarea class="form-control" id="description" rows="3" placeholder="Describe the outage..." required></textarea>
                </div>

                <button type="submit" id="submitBtn" class="btn btn-primary">
                    <i class="bi bi-send-fill"></i> Submit Report
                </button>
            </form>
        </div>
    </div>
</div>

<!-- Toast container -->
<div class="toast-container position-fixed top-0 end-0 p-3" id="toastContainer"></div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<script>
// Handle form submission
document.getElementById('outageForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const type = document.getElementById('type').value;
    const description = document.getElementById('description').value;
    const button = document.getElementById('submitBtn');

    if (!navigator.geolocation) {
        alert('⚠️ Geolocation is not supported by your browser.');
        return;
    }

    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Submitting...';

    navigator.geolocation.getCurrentPosition(position => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        fetch('../submit_report.php', {
            method: 'POST',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({
                outage: type,
                latitude: lat,
                longitude: lon,
                description: description
            })
        })
        .then(res => res.json())
        .then(data => {
            if(data.success){
                showToast('Success', `Report submitted successfully! Report ID: ${data.report_id}`, 'success');
                document.getElementById('outageForm').reset();
            } else {
                showToast('Error', data.message, 'danger');
            }
        })
        .catch(err => {
            showToast('Error', err.message, 'danger');
        })
        .finally(() => {
            button.disabled = false;
            button.innerHTML = '<i class="bi bi-send-fill"></i> Submit Report';
        });

    }, err => {
        button.disabled = false;
        button.innerHTML = '<i class="bi bi-send-fill"></i> Submit Report';
        alert('⚠️ Please allow location access to submit a report.');
    });
});

// Toast function
function showToast(title, message, type='info'){
    const container = document.getElementById('toastContainer');
    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center text-white bg-${type} border-0`;
    toastEl.setAttribute('role','alert');
    toastEl.innerHTML = `
        <div class="d-flex">
            <div class="toast-body"><strong>${title}:</strong> ${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>`;
    container.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
    toastEl.addEventListener('hidden.bs.toast', ()=> toastEl.remove());
}
</script>

</body>
</html>
