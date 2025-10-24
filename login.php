<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

session_start();
include 'includes/config.php';

$error = ""; // Initialize error variable

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $email = trim($_POST['email']);
    $password = $_POST['password'];

    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user && password_verify($password, $user['password'])) {
        // Store user details in session
        $_SESSION['user'] = $user['username'];
        $_SESSION['role'] = $user['role'];
        $_SESSION['user_id'] = $user['id'];

        // Redirect based on role
        switch ($user['role']) {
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
                $error = "Invalid role configuration.";
        }
        exit;
    } else {
        $error = "Invalid email or password.";
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login - AlertLink</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="css/login.css">

</head>
<body>

  <div class="d-flex justify-content-center align-items-center vh-100" 
     style="background: url('images/homepage.jpg') no-repeat center center; background-size: cover;">
    <div class="card shadow-lg p-4 rounded-4 border-0" style="width: 380px; background-color: rgba(255,255,255,0.9);">
      <h3 class="text-center mb-3 text-primary fw-bold">Welcome Back</h3>

      <?php if (!empty($error)): ?>
        <div class="alert alert-danger text-center"><?= htmlspecialchars($error) ?></div>
      <?php endif; ?>

      <form method="POST">
        <div class="mb-3">
          <label class="form-label">Email</label>
          <input type="email" name="email" class="form-control" placeholder="Enter your email" required>
        </div>
        <div class="mb-3">
          <label class="form-label">Password</label>
          <input type="password" name="password" class="form-control" placeholder="Enter your password" required>
        </div>
        <button class="btn btn-primary w-100 py-2 rounded-3">Login</button>
        <p class="text-center mt-3">Don't have an account? <a href="register.php" class="text-decoration-none text-primary">Register</a></p>
      </form>
    </div>
</div>

</body>
</html>
