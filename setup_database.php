<?php
// Database setup script for AlertLink
$host = 'localhost';
$dbname = 'alertlink';
$username = 'root';
$password = '';

try {
    // Connect to MySQL server
    $pdo = new PDO("mysql:host=$host;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create database if it doesn't exist
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$dbname`");
    $pdo->exec("USE `$dbname`");
    
    echo "✅ Database '$dbname' created/verified\n";
    
    // Create tables
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) UNIQUE NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role ENUM('user', 'agency', 'admin') NOT NULL,
            agency_type VARCHAR(50),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
    
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS reports (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            report_type VARCHAR(100) NOT NULL,
            description TEXT NOT NULL,
            latitude DECIMAL(10, 8) NOT NULL,
            longitude DECIMAL(11, 8) NOT NULL,
            status ENUM('pending', 'in_progress', 'resolved') DEFAULT 'pending',
            severity VARCHAR(20),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ");
    
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS notifications (
            id INT AUTO_INCREMENT PRIMARY KEY,
            report_id INT NOT NULL,
            recipient_id INT NOT NULL,
            message TEXT NOT NULL,
            is_read BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (report_id) REFERENCES reports(id),
            FOREIGN KEY (recipient_id) REFERENCES users(id)
        )
    ");
    
    echo "✅ Tables created successfully\n";
    
    // Insert default users
    $defaultUsers = [
        [
            'username' => 'admin',
            'email' => 'admin@alertlink.com',
            'password' => password_hash('admin123', PASSWORD_DEFAULT),
            'role' => 'admin'
        ],
        [
            'username' => 'fire_agency',
            'email' => 'fire@alertlink.com',
            'password' => password_hash('agency123', PASSWORD_DEFAULT),
            'role' => 'agency',
            'agency_type' => 'fire'
        ],
        [
            'username' => 'power_agency',
            'email' => 'power@alertlink.com',
            'password' => password_hash('agency123', PASSWORD_DEFAULT),
            'role' => 'agency',
            'agency_type' => 'power'
        ],
        [
            'username' => 'user1',
            'email' => 'user@alertlink.com',
            'password' => password_hash('user123', PASSWORD_DEFAULT),
            'role' => 'user'
        ]
    ];
    
    // Check if users already exist
    $stmt = $pdo->query("SELECT COUNT(*) FROM users");
    $userCount = $stmt->fetchColumn();
    
    if ($userCount == 0) {
        $stmt = $pdo->prepare("
            INSERT INTO users (username, email, password, role, agency_type) 
            VALUES (?, ?, ?, ?, ?)
        ");
        
        foreach ($defaultUsers as $user) {
            $stmt->execute([
                $user['username'],
                $user['email'],
                $user['password'],
                $user['role'],
                $user['agency_type'] ?? null
            ]);
        }
        
        echo "✅ Default users created\n";
    } else {
        echo "✅ Users already exist\n";
    }
    
    echo "\n🎉 Database setup completed successfully!\n";
    echo "You can now use the AlertLink application.\n";
    echo "\nDefault login credentials:\n";
    echo "- Admin: admin@alertlink.com / admin123\n";
    echo "- Fire Agency: fire@alertlink.com / agency123\n";
    echo "- Power Agency: power@alertlink.com / agency123\n";
    echo "- User: user@alertlink.com / user123\n";
    
} catch (PDOException $e) {
    echo "❌ Database setup failed: " . $e->getMessage() . "\n";
    echo "Make sure XAMPP is running and MySQL is accessible.\n";
}
?>
