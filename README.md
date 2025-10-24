# AlertLink - Full Stack Application

This is a complete conversion of the AlertLink PHP application to a modern full-stack implementation with Node.js backend and real-time notifications. The application provides emergency reporting and management functionality for users, agencies, and administrators.

## 🚀 Features

### User Features
- **Emergency Reporting**: Report various types of emergencies (Fire, Power Outage, Water Outage, etc.)
- **Location Sharing**: Automatic GPS location detection for accurate reporting
- **Real-time Notifications**: Receive updates on report status
- **Dashboard**: View nearby alerts and emergency types

### Agency Features
- **Report Management**: View and manage assigned reports
- **Status Updates**: Update report status (pending → in progress → resolved)
- **Filtering**: Filter reports by status (all, pending, in progress, resolved)
- **Statistics**: View assigned, in-progress, and resolved report counts

### Admin Features
- **System Overview**: View total users, agencies, and reports
- **Report Monitoring**: Monitor all reports across the system
- **User Management**: Manage users and agencies (UI ready for implementation)

## 🏗️ Architecture

### Frontend Structure
```
├── index.html              # Homepage
├── login.html              # User login
├── register.html           # User registration
├── user_dashboard.html     # User dashboard
├── admin_dashboard.html    # Admin dashboard
├── agency_dashboard.html    # Agency dashboard
├── report.html             # Emergency reporting form
├── notifications.html      # Notifications page
├── view_reports.html       # Agency reports view
└── js/
    ├── auth.js             # Authentication system
    ├── data.js             # Data management
    ├── user_dashboard.js   # User dashboard logic
    ├── admin_dashboard.js  # Admin dashboard logic
    ├── agency_dashboard.js # Agency dashboard logic
    ├── report.js           # Report submission
    ├── notifications.js    # Notifications management
    ├── view_reports.js     # Reports viewing
    └── homepage.js         # Homepage functionality
```

### Backend Architecture
- **Node.js Server**: Express.js REST API with SQLite database
- **Real-time Notifications**: WebSocket (Socket.IO) for instant updates
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **Database**: SQLite for data persistence with proper relationships
- **API Endpoints**: Complete REST API for all operations

## 🔧 Setup Instructions

### Prerequisites
- **Node.js** (v14 or higher) - Download from [nodejs.org](https://nodejs.org/)
- **npm** (comes with Node.js)

### Quick Start

#### Windows:
1. **Double-click** `start.bat` to start the server
2. **Open** http://localhost:3000 in your browser

#### Linux/Mac:
1. **Run** `./start.sh` in terminal
2. **Open** http://localhost:3000 in your browser

#### Manual Start:
```bash
# Install dependencies
npm install

# Start the server
npm start
```

### Default Login Credentials:
- **Admin**: `admin@alertlink.com` / `admin123`
- **Fire Agency**: `fire@alertlink.com` / `agency123`
- **Power Agency**: `power@alertlink.com` / `agency123`
- **User**: `user@alertlink.com` / `user123`

## 📱 Usage

### For Users
1. **Register/Login** to access the system
2. **Report Emergencies** by selecting the type and providing details
3. **View Notifications** for updates on your reports
4. **Dashboard** shows nearby alerts and emergency types

### For Agencies
1. **Login** with agency credentials
2. **View Assigned Reports** on the dashboard
3. **Update Status** of reports (pending → in progress → resolved)
4. **Filter Reports** by status for better organization

### For Administrators
1. **Login** with admin credentials
2. **Monitor System** statistics and reports
3. **View All Reports** across the system
4. **Manage Users** and agencies (UI ready)

## 🔄 Key Conversions

### PHP to JavaScript Conversions

#### Authentication
- **PHP Sessions** → **localStorage** with JSON user objects
- **Password Hashing** → Base64 encoding (demo purposes)
- **Role-based Redirects** → JavaScript routing

#### Database Operations
- **MySQL Queries** → **localStorage** operations with JSON data
- **PDO Statements** → **Array methods** (filter, find, map)
- **Database Relationships** → **Object references** in JSON

#### Server-side Logic
- **PHP Form Processing** → **JavaScript Event Handlers**
- **Server Redirects** → **window.location** changes
- **Session Management** → **localStorage** persistence

### Data Structure
```javascript
// Users
{
  id: number,
  username: string,
  email: string,
  password: string (base64 encoded),
  role: 'user' | 'agency' | 'admin',
  agency_type?: string,
  createdAt: string
}

// Reports
{
  id: number,
  user_id: number,
  report_type: string,
  description: string,
  latitude: number,
  longitude: number,
  status: 'pending' | 'in_progress' | 'resolved',
  severity: string,
  created_at: string,
  updated_at: string
}

// Notifications
{
  id: number,
  report_id: number,
  recipient_id: number,
  message: string,
  is_read: boolean,
  created_at: string
}
```

## 🎨 UI/UX Features

- **Responsive Design**: Bootstrap 5 for mobile-friendly interface
- **Modern UI**: Clean, professional design with icons
- **Interactive Elements**: Modals, toasts, and dynamic content
- **Real-time Updates**: Auto-refresh for agencies
- **Status Indicators**: Color-coded badges and progress indicators

## 🔒 Security Notes

- **Demo Implementation**: This is a client-side demo version
- **Password Security**: Uses Base64 encoding (not secure for production)
- **Data Persistence**: localStorage data persists across browser sessions
- **Production Ready**: Would need server-side API and proper authentication

## 🚀 Future Enhancements

- **Server Integration**: Connect to backend API
- **Real-time Updates**: WebSocket integration
- **Push Notifications**: Browser notification API
- **Offline Support**: Service worker implementation
- **Data Export**: CSV/PDF report generation
- **Maps Integration**: Interactive map views

## 📄 License

This project maintains the same licensing as the original AlertLink application.

---

**Note**: This is a complete client-side conversion of the original PHP AlertLink application. All functionality has been preserved and enhanced with modern JavaScript patterns and responsive design.
