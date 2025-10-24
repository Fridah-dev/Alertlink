<?php
session_start();
include 'includes/config.php'; // Ensure this path is correct

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $username = trim($_POST['username']);
    $email = trim($_POST['email']);
    $password = password_hash($_POST['password'], PASSWORD_DEFAULT);
    $role = $_POST['role'];

    // Check if email exists
    $check = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $check->execute([$email]);

    if ($check->rowCount() > 0) {
        $error = "Email already registered.";
    } else {
        // Insert user
        $stmt = $pdo->prepare("INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)");
        $stmt->execute([$username, $email, $password, $role]);

        // Store session info
        $_SESSION['user'] = $username;
        $_SESSION['role'] = $role;
        $_SESSION['email'] = $email;

        // Redirect based on role
        switch ($role) {
            case 'user':
                header("Location: user/user_dashboard.php");
                break;
            case 'agency':
                header("Location: agency/agency_dashboard.php");
                break;
            case 'admin':
                header("Location: admin/admin_dashboard.php");
                break;
            default:
                header("Location: login.php");
                break;
        }
        exit;
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Register - AlertLink</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="css/register.css">
</head>
<body class="bg-light d-flex align-items-center" style="height: 100vh;">

  <div class="container">
    <div class="row justify-content-center">
      <div class="col-md-5">
        <div class="card shadow-lg p-4 rounded-4 border-0">
          <h3 class="text-center mb-4 text-primary fw-bold">Create Your AlertLink Account</h3>

          <?php if (!empty($error)): ?>
            <div class="alert alert-danger text-center"><?= htmlspecialchars($error) ?></div>
          <?php endif; ?>

          <form method="POST">
            <div class="mb-3">
              <label class="form-label">Username</label>
              <input type="text" name="username" class="form-control" placeholder="Enter your username" required>
            </div>

            <div class="mb-3">
              <label class="form-label">Email</label>
              <input type="email" name="email" class="form-control" placeholder="Enter your email" required>
            </div>

            <div class="mb-3">
              <label class="form-label">Password</label>
              <input type="password" name="password" class="form-control" placeholder="Enter your password" required>
            </div>

            <div class="mb-3">
              <label class="form-label">Register As</label>
              <select name="role" class="form-select" required>
                <option value="" disabled selected>Select Role</option>
                <option value="user">User</option>
                <option value="agency">Agency</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button class="btn btn-primary w-100 py-2 rounded-3">Register</button>

            <p class="text-center mt-3 mb-0">
              Already have an account? <a href="login.php" class="text-decoration-none text-primary">Login here</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  </div>

</body>
</html>
