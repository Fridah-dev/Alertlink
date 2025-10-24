<?php
session_start();
include 'includes/config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$user_id = $_SESSION['user_id'];

try {
    // Get unread notifications count
    $count_stmt = $pdo->prepare("
        SELECT COUNT(*) as unread_count 
        FROM notifications 
        WHERE recipient_id = ? AND is_read = FALSE
    ");
    $count_stmt->execute([$user_id]);
    $unread_count = $count_stmt->fetch(PDO::FETCH_ASSOC)['unread_count'];
    
    // Get recent notifications with report details
    $stmt = $pdo->prepare("
        SELECT 
            n.id as notification_id,
            n.message,
            n.is_read,
            n.created_at,
            r.id as report_id,
            r.report_type,
            r.status,
            r.latitude,
            r.longitude,
            u.username as reporter_name
        FROM notifications n
        JOIN reports r ON n.report_id = r.id
        JOIN users u ON r.user_id = u.id
        WHERE n.recipient_id = ?
        ORDER BY n.created_at DESC
        LIMIT 20
    ");
    $stmt->execute([$user_id]);
    $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'unread_count' => $unread_count,
        'notifications' => $notifications
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false, 
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>