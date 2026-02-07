# SMART SURAKSHA BUDDY 360

AI-Powered Personal Safety, Health & City Intelligence System for Sanitation Workers.

## Project Structure
- `mobile/`: Flutter Mobile Application (Field Worker)
- `backend/`: Node.js + Socket.io Server (AI Engine & Database)
- `dashboard/`: React + Vite Web Dashboard (Supervisor)

## Prerequisites
- Flutter SDK (Latest Stable)
- Node.js & npm (v16+)

## How to Run

### 1. Start the Backend & AI Engine
This must be running for the app and dashboard to function.
```bash
cd backend
npm install
node server.js
```
Server runs on `http://localhost:3000`.

### 2. Start the Supervisor Dashboard
```bash
cd dashboard
npm install
npm run dev
```
Open the URL shown (usually `http://localhost:5173`).

### 3. Run the Mobile App
**Note**: Ensure an Android Emulator or Device is connected.
```bash
cd mobile
flutter pub get
flutter run
```
To build an installable APK:
```bash
flutter build apk --release
```
The APK will be located at `mobile/build/app/outputs/flutter-apk/app-release.apk`.

## Features
- **Worker App**: Safety Checklist, Real-time Vitals (Heart/Gas/Oxygen), Emergency SOS, Offline-first.
- **AI Engine**: Auto-analyzes vitals and triggers alerts (e.g. Heart Rate > 120 -> STOP WORK).
- **Dashboard**: Live Map of workers, Active Alerts, Health Status.
