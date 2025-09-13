#!/bin/bash

echo "Stopping Quiz Central services..."

# Stop backend (Spring Boot on port 3001)
echo "Stopping backend..."
BACKEND_PID=$(lsof -ti :3001)
if [ ! -z "$BACKEND_PID" ]; then
    kill -9 $BACKEND_PID
    echo "Backend stopped (PID: $BACKEND_PID)"
else
    echo "Backend not running"
fi

# Stop frontend (React dev server on port 3000)
echo "Stopping frontend..."
FRONTEND_PID=$(lsof -ti :3000)
if [ ! -z "$FRONTEND_PID" ]; then
    kill -9 $FRONTEND_PID
    echo "Frontend stopped (PID: $FRONTEND_PID)"
else
    echo "Frontend not running"
fi

echo "All services stopped."
