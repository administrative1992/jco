#!/bin/bash

echo "🧹🍛 Starting MESS HUNT - Roommate Chore Manager"
echo "================================================"

# Kill any existing processes on ports 8080 and 3000
echo "Cleaning up existing processes..."
pkill -f "node server.js" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# Start the backend server
echo "Starting backend server on port 8080..."
PORT=8080 nohup node server.js > server.log 2>&1 &
BACKEND_PID=$!

# Wait a moment for the server to start
sleep 3

# Check if backend started successfully
if ps -p $BACKEND_PID > /dev/null; then
    echo "✅ Backend server started successfully (PID: $BACKEND_PID)"
    echo "Backend API: http://localhost:8080"
else
    echo "❌ Failed to start backend server"
    cat server.log
    exit 1
fi

# Start the frontend development server
echo "Starting frontend development server on port 3000..."
npm run dev &
FRONTEND_PID=$!

# Wait a moment for the frontend to start
sleep 5

echo ""
echo "🚀 MESS HUNT is now running!"
echo "=============================="
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8080"
echo "Test Page: http://localhost:8080/test.html"
echo ""
echo "Default Login Credentials:"
echo "Username: jitxcode"
echo "Password: papudey99"
echo ""
echo "To stop the servers, press Ctrl+C or run: pkill -f 'node server.js' && pkill -f 'vite'"
echo ""

# Keep the script running
wait