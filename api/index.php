<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database connection
$host = 'localhost';
$dbname = 'alertlink';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

// Get request method and path
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$path = str_replace('/api/', '', $path);

// Route handling
switch ($path) {
    case 'register':
        if ($method === 'POST') {
            handleRegister($pdo);
        } else {
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        }
        break;
        
    case 'login':
        if ($method === 'POST') {
            handleLogin($pdo);
        } else {
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        }
        break;
        
    case 'reports':
        if ($method === 'POST') {
            handleSubmitReport($pdo);
        } elseif ($method === 'GET') {
            handleGetReports($pdo);
        } else {
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        }
        break;
        
    case 'notifications':
        if ($method === 'GET') {
            handleGetNotifications($pdo);
        } else {
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        }
        break;
        
    case 'stats':
        if ($method === 'GET') {
            handleGetStats($pdo);
        } else {
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        }
        break;
        
    default:
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
}

// Handle user registration
function handleRegister($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $username = $input['username'] ?? '';
    $email = $input['email'] ?? '';
    $password = $input['password'] ?? '';
    $role = $input['role'] ?? '';
    $agency_type = $input['agency_type'] ?? null;
    
    if (empty($username) || empty($email) || empty($password) || empty($role)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        return;
    }
    
    // Check if email exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->rowCount() > 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Email already registered']);
        return;
    }
    
    // Hash password
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    
    // Insert user
    $stmt = $pdo->prepare("INSERT INTO users (username, email, password, role, agency_type) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$username, $email, $hashedPassword, $role, $agency_type]);
    
    $userId = $pdo->lastInsertId();
    
    // Generate JWT token (simplified)
    $token = base64_encode(json_encode([
        'id' => $userId,
        'username' => $username,
        'email' => $email,
        'role' => $role
    ]));
    
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful',
        'token' => $token,
        'user' => [
            'id' => $userId,
            'username' => $username,
            'email' => $email,
            'role' => $role,
            'agency_type' => $agency_type
        ]
    ]);
}

// Handle user login
function handleLogin($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $email = $input['email'] ?? '';
    $password = $input['password'] ?? '';
    
    if (empty($email) || empty($password)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Email and password are required']);
        return;
    }
    
    // Find user
    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$user || !password_verify($password, $user['password'])) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
        return;
    }
    
    // Generate JWT token (simplified)
    $token = base64_encode(json_encode([
        'id' => $user['id'],
        'username' => $user['username'],
        'email' => $user['email'],
        'role' => $user['role']
    ]));
    
    echo json_encode([
        'success' => true,
        'message' => 'Login successful',
        'token' => $token,
        'user' => [
            'id' => $user['id'],
            'username' => $user['username'],
            'email' => $user['email'],
            'role' => $user['role'],
            'agency_type' => $user['agency_type']
        ]
    ]);
}

// Handle report submission
function handleSubmitReport($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $report_type = $input['report_type'] ?? '';
    $description = $input['description'] ?? '';
    $latitude = $input['latitude'] ?? 0;
    $longitude = $input['longitude'] ?? 0;
    $severity = $input['severity'] ?? '';
    
    if (empty($report_type) || empty($description)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Report type and description are required']);
        return;
    }
    
    // Get user from token (simplified)
    $userId = 1; // For demo purposes
    
    // Insert report
    $stmt = $pdo->prepare("INSERT INTO reports (user_id, report_type, description, latitude, longitude, severity) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$userId, $report_type, $description, $latitude, $longitude, $severity]);
    
    $reportId = $pdo->lastInsertId();
    
    // Create notifications for agencies
    createNotificationsForReport($pdo, $reportId, $report_type, $latitude, $longitude);
    
    echo json_encode([
        'success' => true,
        'message' => 'Report submitted successfully',
        'report_id' => $reportId
    ]);
}

// Handle get reports
function handleGetReports($pdo) {
    $stmt = $pdo->prepare("
        SELECT r.*, u.username as reporter_name, u.email as reporter_email 
        FROM reports r 
        JOIN users u ON r.user_id = u.id 
        ORDER BY r.created_at DESC
    ");
    $stmt->execute();
    $reports = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'reports' => $reports
    ]);
}

// Handle get notifications
function handleGetNotifications($pdo) {
    $stmt = $pdo->prepare("
        SELECT n.*, r.report_type, r.status 
        FROM notifications n 
        JOIN reports r ON n.report_id = r.id 
        ORDER BY n.created_at DESC
    ");
    $stmt->execute();
    $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'notifications' => $notifications
    ]);
}

// Handle get stats
function handleGetStats($pdo) {
    $stats = [];
    
    // Get user counts
    $stmt = $pdo->query("SELECT COUNT(*) as total_users FROM users WHERE role = 'user'");
    $stats['total_users'] = $stmt->fetchColumn();
    
    $stmt = $pdo->query("SELECT COUNT(*) as total_agencies FROM users WHERE role = 'agency'");
    $stats['total_agencies'] = $stmt->fetchColumn();
    
    $stmt = $pdo->query("SELECT COUNT(*) as pending_reports FROM reports WHERE status = 'pending'");
    $stats['pending_reports'] = $stmt->fetchColumn();
    
    $stmt = $pdo->query("SELECT COUNT(*) as resolved_reports FROM reports WHERE status = 'resolved'");
    $stats['resolved_reports'] = $stmt->fetchColumn();
    
    echo json_encode([
        'success' => true,
        'stats' => $stats
    ]);
}

// Create notifications for a report
function createNotificationsForReport($pdo, $reportId, $reportType, $latitude, $longitude) {
    // Map report types to agency types
    $agencyTypeMap = [
        'Fire Emergency' => 'fire',
        'Power Outage' => 'power',
        'Water Outage' => 'water',
        'Road Blockage' => 'road_maintenance',
        'Medical Emergency' => 'medical'
    ];
    
    $agencyType = $agencyTypeMap[$reportType] ?? null;
    
    if ($agencyType) {
        // Find relevant agencies
        $stmt = $pdo->prepare("SELECT id FROM users WHERE role = 'agency' AND agency_type = ?");
        $stmt->execute([$agencyType]);
        $agencies = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($agencies as $agency) {
            $message = "New {$reportType} reported at coordinates: " . round($latitude, 4) . ", " . round($longitude, 4);
            
            $stmt = $pdo->prepare("INSERT INTO notifications (report_id, recipient_id, message) VALUES (?, ?, ?)");
            $stmt->execute([$reportId, $agency['id'], $message]);
        }
    }
    
    // Also notify all admins
    $stmt = $pdo->query("SELECT id FROM users WHERE role = 'admin'");
    $admins = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($admins as $admin) {
        $message = "New {$reportType} reported";
        
        $stmt = $pdo->prepare("INSERT INTO notifications (report_id, recipient_id, message) VALUES (?, ?, ?)");
        $stmt->execute([$reportId, $admin['id'], $message]);
    }
}
?>
