<?php
session_start();
include 'includes/config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $user_id = $_SESSION['user_id'];
    $report_type = trim($data['outage'] ?? '');
    $latitude = floatval($data['latitude'] ?? 0);
    $longitude = floatval($data['longitude'] ?? 0);
    $description = trim($data['description'] ?? 'Emergency reported');
    
    try {
        // Insert report
        $stmt = $pdo->prepare("
            INSERT INTO reports (user_id, report_type, description, latitude, longitude, status) 
            VALUES (?, ?, ?, ?, ?, 'pending')
        ");
        $stmt->execute([$user_id, $report_type, $description, $latitude, $longitude]);
        $report_id = $pdo->lastInsertId();
        
        // Map report types to agency types
        $agency_type_map = [
            'Power Outage' => 'power',
            'Water Outage' => 'water',
            'Road Blockage' => 'road_maintenance',
            'Fire Emergency' => 'fire',
            'Medical Emergency' => 'medical'
        ];
        
        $agency_type = $agency_type_map[$report_type] ?? null;
        
        // Find relevant agencies and notify them
        if ($agency_type) {
            $agency_stmt = $pdo->prepare("
                SELECT id FROM users 
                WHERE role = 'agency' AND agency_type = ?
            ");
            $agency_stmt->execute([$agency_type]);
            $agencies = $agency_stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Create notifications for each relevant agency
            foreach ($agencies as $agency) {
                $notif_stmt = $pdo->prepare("
                    INSERT INTO notifications (report_id, recipient_id, message) 
                    VALUES (?, ?, ?)
                ");
                $message = "New {$report_type} reported by user at Lat: {$latitude}, Lon: {$longitude}";
                $notif_stmt->execute([$report_id, $agency['id'], $message]);
            }
        }
        
        // Also notify all admins
        $admin_stmt = $pdo->query("SELECT id FROM users WHERE role = 'admin'");
        $admins = $admin_stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($admins as $admin) {
            $notif_stmt = $pdo->prepare("
                INSERT INTO notifications (report_id, recipient_id, message) 
                VALUES (?, ?, ?)
            ");
            $message = "New {$report_type} reported";
            $notif_stmt->execute([$report_id, $admin['id'], $message]);
        }
        
        echo json_encode([
            'success' => true, 
            'message' => 'Report submitted successfully!',
            'report_id' => $report_id
        ]);
        
    } catch (PDOException $e) {
        echo json_encode([
            'success' => false, 
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>