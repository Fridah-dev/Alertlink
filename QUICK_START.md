# 🚀 AlertLink Quick Start Guide

## The Error You're Experiencing

The error "cannot read properties of undefined (reading 'submitReport')" happens because the **backend server is not running**. The frontend is trying to call the API but can't connect to the server.

## ✅ How to Fix This

### Step 1: Start the Backend Server

**Option A: Windows (Easiest)**
1. **Double-click** `start.bat` file
2. Wait for "Server running on port 3000" message
3. Keep this window open

**Option B: Manual Start**
1. Open Command Prompt/Terminal in this folder
2. Run: `npm install` (first time only)
3. Run: `npm start`

### Step 2: Open the Application
1. **Open** http://localhost:3000 in your browser
2. You should see the AlertLink homepage

### Step 3: Test the Report Feature
1. Click "Report Issue" or go to http://localhost:3000/report.html
2. Select an emergency type
3. Fill out the form and submit
4. You should see "Report submitted successfully!"

## 🔧 Troubleshooting

### If you get "Cannot connect to server":
- Make sure the backend server is running (Step 1)
- Check that you're using http://localhost:3000 (not file://)
- Look for the green "🟢 Online" indicator in the top-right corner

### If you get "API client not available":
- The server isn't running
- Start the backend server first

### If you get "Network error":
- The server might be starting up
- Wait a few seconds and try again
- Check the server console for errors

## 📱 Default Login Credentials

- **Admin**: `admin@alertlink.com` / `admin123`
- **Fire Agency**: `fire@alertlink.com` / `agency123`
- **Power Agency**: `power@alertlink.com` / `agency123`
- **User**: `user@alertlink.com` / `user123`

## 🎯 What You'll See

### When Backend is Running:
- ✅ Green "🟢 Online" indicator
- ✅ Real-time notifications work
- ✅ Data persists in database
- ✅ Reports are sent to agencies

### When Backend is Offline:
- 🔴 Red "🔴 Offline" indicator
- ⚠️ Reports saved locally (offline mode)
- ⚠️ No real-time notifications
- ⚠️ Data only in browser storage

## 🚀 Next Steps

1. **Start the server** using `start.bat` or `npm start`
2. **Open** http://localhost:3000
3. **Test reporting** an emergency
4. **Login as different users** to see different dashboards
5. **Check notifications** in real-time

The application will work perfectly once the backend server is running! 🎉
