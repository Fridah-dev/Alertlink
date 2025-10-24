const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// JWT Secret
const JWT_SECRET = 'alertlink_secret_key_2024';

// Database setup
const db = new sqlite3.Database('./alertlink.db');

// Initialize database tables
db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('user', 'agency', 'admin')),
    agency_type TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Reports table
  db.run(`CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    report_type TEXT NOT NULL,
    description TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'resolved')),
    severity TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`);

  // Notifications table
  db.run(`CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_id INTEGER NOT NULL,
    recipient_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (report_id) REFERENCES reports (id),
    FOREIGN KEY (recipient_id) REFERENCES users (id)
  )`);

  // Insert default data
  const defaultUsers = [
    {
      username: 'admin',
      email: 'admin@alertlink.com',
      password: bcrypt.hashSync('admin123', 10),
      role: 'admin'
    },
    {
      username: 'fire_agency',
      email: 'fire@alertlink.com',
      password: bcrypt.hashSync('agency123', 10),
      role: 'agency',
      agency_type: 'fire'
    },
    {
      username: 'power_agency',
      email: 'power@alertlink.com',
      password: bcrypt.hashSync('agency123', 10),
      role: 'agency',
      agency_type: 'power'
    },
    {
      username: 'user1',
      email: 'user@alertlink.com',
      password: bcrypt.hashSync('user123', 10),
      role: 'user'
    }
  ];

  // Check if users exist, if not insert defaults
  db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
    if (row.count === 0) {
      const stmt = db.prepare(`INSERT INTO users (username, email, password, role, agency_type) 
                               VALUES (?, ?, ?, ?, ?)`);
      defaultUsers.forEach(user => {
        stmt.run(user.username, user.email, user.password, user.role, user.agency_type || null);
      });
      stmt.finalize();
    }
  });
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// API Routes

// User Registration
app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password, role, agency_type } = req.body;
    
    // Check if user exists
    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, row) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      if (row) {
        return res.status(400).json({ success: false, message: 'Email already registered' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Insert user
      db.run(`INSERT INTO users (username, email, password, role, agency_type) 
              VALUES (?, ?, ?, ?, ?)`, 
              [username, email, hashedPassword, role, agency_type || null], 
              function(err) {
        if (err) {
          return res.status(500).json({ success: false, message: 'Registration failed' });
        }
        
        const token = jwt.sign(
          { id: this.lastID, username, email, role },
          JWT_SECRET,
          { expiresIn: '24h' }
        );
        
        res.json({
          success: true,
          message: 'Registration successful',
          token,
          user: { id: this.lastID, username, email, role, agency_type }
        });
      });
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// User Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  
  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, row) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (!row) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const validPassword = await bcrypt.compare(password, row.password);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: row.id, username: row.username, email: row.email, role: row.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { 
        id: row.id, 
        username: row.username, 
        email: row.email, 
        role: row.role,
        agency_type: row.agency_type 
      }
    });
  });
});

// Submit Report
app.post('/api/reports', authenticateToken, (req, res) => {
  const { report_type, description, latitude, longitude, severity } = req.body;
  const user_id = req.user.id;
  
  db.run(`INSERT INTO reports (user_id, report_type, description, latitude, longitude, severity) 
          VALUES (?, ?, ?, ?, ?, ?)`, 
          [user_id, report_type, description, latitude, longitude, severity], 
          function(err) {
    if (err) {
      return res.status(500).json({ success: false, message: 'Failed to submit report' });
    }
    
    const report_id = this.lastID;
    
    // Create notifications for relevant agencies
    createNotificationsForReport(report_id, report_type, latitude, longitude);
    
    res.json({
      success: true,
      message: 'Report submitted successfully',
      report_id
    });
  });
});

// Get Reports
app.get('/api/reports', authenticateToken, (req, res) => {
  const user_id = req.user.id;
  const user_role = req.user.role;
  
  let query = `
    SELECT r.*, u.username as reporter_name, u.email as reporter_email 
    FROM reports r 
    JOIN users u ON r.user_id = u.id
  `;
  
  if (user_role === 'agency') {
    // Get reports assigned to this agency
    query += ` WHERE r.id IN (
      SELECT DISTINCT report_id FROM notifications 
      WHERE recipient_id = ?
    )`;
  } else if (user_role === 'user') {
    // Get user's own reports
    query += ` WHERE r.user_id = ?`;
  }
  
  query += ` ORDER BY r.created_at DESC`;
  
  const params = user_role === 'admin' ? [] : [user_id];
  
  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, reports: rows });
  });
});

// Get Notifications
app.get('/api/notifications', authenticateToken, (req, res) => {
  const user_id = req.user.id;
  
  db.all(`
    SELECT n.*, r.report_type, r.status 
    FROM notifications n 
    JOIN reports r ON n.report_id = r.id 
    WHERE n.recipient_id = ? 
    ORDER BY n.created_at DESC
  `, [user_id], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, notifications: rows });
  });
});

// Mark Notification as Read
app.put('/api/notifications/:id/read', authenticateToken, (req, res) => {
  const notification_id = req.params.id;
  const user_id = req.user.id;
  
  db.run(`UPDATE notifications SET is_read = 1 
          WHERE id = ? AND recipient_id = ?`, 
          [notification_id, user_id], function(err) {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, message: 'Notification marked as read' });
  });
});

// Update Report Status
app.put('/api/reports/:id/status', authenticateToken, (req, res) => {
  const report_id = req.params.id;
  const { status } = req.body;
  const user_id = req.user.id;
  
  db.run(`UPDATE reports SET status = ?, updated_at = CURRENT_TIMESTAMP 
          WHERE id = ?`, 
          [status, report_id], function(err) {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    // Emit real-time update
    io.emit('report_status_updated', {
      report_id,
      status,
      updated_by: user_id
    });
    
    res.json({ success: true, message: 'Status updated successfully' });
  });
});

// Get Statistics
app.get('/api/stats', authenticateToken, (req, res) => {
  const user_role = req.user.role;
  const user_id = req.user.id;
  
  if (user_role === 'admin') {
    // Admin stats
    db.all(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'user') as total_users,
        (SELECT COUNT(*) FROM users WHERE role = 'agency') as total_agencies,
        (SELECT COUNT(*) FROM reports WHERE status = 'pending') as pending_reports,
        (SELECT COUNT(*) FROM reports WHERE status = 'resolved') as resolved_reports
    `, (err, rows) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      res.json({ success: true, stats: rows[0] });
    });
  } else if (user_role === 'agency') {
    // Agency stats
    db.all(`
      SELECT 
        COUNT(*) as assigned_reports,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_reports,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved_reports
      FROM reports r
      WHERE r.id IN (
        SELECT DISTINCT report_id FROM notifications 
        WHERE recipient_id = ?
      )
    `, [user_id], (err, rows) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      res.json({ success: true, stats: rows[0] });
    });
  } else {
    res.json({ success: true, stats: {} });
  }
});

// Helper function to create notifications
function createNotificationsForReport(report_id, report_type, latitude, longitude) {
  // Map report types to agency types
  const agencyTypeMap = {
    'Fire Emergency': 'fire',
    'Power Outage': 'power',
    'Water Outage': 'water',
    'Road Blockage': 'road_maintenance',
    'Medical Emergency': 'medical'
  };
  
  const agencyType = agencyTypeMap[report_type];
  
  if (agencyType) {
    // Find relevant agencies
    db.all(`SELECT id FROM users WHERE role = 'agency' AND agency_type = ?`, 
           [agencyType], (err, agencies) => {
      if (err) return;
      
      agencies.forEach(agency => {
        const message = `New ${report_type} reported at coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        
        db.run(`INSERT INTO notifications (report_id, recipient_id, message) 
                VALUES (?, ?, ?)`, 
                [report_id, agency.id, message], (err) => {
          if (!err) {
            // Emit real-time notification
            io.to(`user_${agency.id}`).emit('new_notification', {
              report_id,
              message,
              report_type,
              timestamp: new Date().toISOString()
            });
          }
        });
      });
    });
  }
  
  // Also notify all admins
  db.all(`SELECT id FROM users WHERE role = 'admin'`, (err, admins) => {
    if (err) return;
    
    admins.forEach(admin => {
      const message = `New ${report_type} reported`;
      
      db.run(`INSERT INTO notifications (report_id, recipient_id, message) 
              VALUES (?, ?, ?)`, 
              [report_id, admin.id, message], (err) => {
        if (!err) {
          io.to(`user_${admin.id}`).emit('new_notification', {
            report_id,
            message,
            report_type,
            timestamp: new Date().toISOString()
          });
        }
      });
    });
  });
}

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Join user to their personal room
  socket.on('join_user_room', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined their room`);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Serve static files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 AlertLink Server running on port ${PORT}`);
  console.log(`📱 Frontend: http://localhost:${PORT}`);
  console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
});
