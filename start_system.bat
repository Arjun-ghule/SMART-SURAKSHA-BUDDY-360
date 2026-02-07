@echo off
echo Starting Smart Suraksha Buddy 360 System...

echo Starting Backend Server...
start "Backend Server" /D "backend" cmd /c "npm install && node server.js && pause"

echo Starting Supervisor Dashboard...
start "Supervisor Dashboard" /D "dashboard" cmd /c "npm install && npm run dev && pause"

echo.
echo ===================================================
echo Backend and Dashboard are starting in new windows.
echo To run the Mobile App:
echo 1. Open a new terminal
echo 2. cd mobile
echo 3. flutter pub get
echo 4. flutter run
echo ===================================================
pause
