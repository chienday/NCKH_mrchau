@echo off
echo ==============================================
echo KHOI DONG HE THONG AI PARCEL DELIVERY
echo ==============================================

echo [1/4] Starting Backend Main API (Port 8000)...
start "Backend Main" cmd /k "cd backend\main && npm run dev"

echo [2/4] Starting Live Location Tracking API (Port 4000)...
start "Live Tracking" cmd /k "cd backend\live_location_tracking && npm run dev"

echo [3/4] Starting Frontend Next.js (Port 3000)...
start "Frontend Admin" cmd /k "cd frontend && npm run dev"

echo [4/4] Starting Python Optimization Model...
start "Python Route Optimizer" cmd /k "cd google_or_tools\multi_vehicle_VRPTW && python app.py"

echo.
echo Da kich hoat tat ca 4 cua so Terminal!
echo Ban co the truy cap vao http://localhost:3000
echo ==============================================
pause
