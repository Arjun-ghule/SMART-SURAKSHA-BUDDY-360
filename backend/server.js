const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(bodyParser.json());

const PORT = 3000;

// --- AI / Decision Engine ---
const SAFETY_THRESHOLDS = {
  heartRate: { min: 60, max: 100, critical: 120 },
  oxygen: { min: 19.5, critical: 19.0 },
  toxicGas: { limit: 10, critical: 50 }, // ppm
  fatigueHours: { limit: 8, critical: 10 }
};

function analyzeRisk(telemetry) {
  let riskLevel = 'LOW';
  let violation = null;
  let action = 'CONTINUE';

  // Heart Rate Check
  if (telemetry.heartRate > SAFETY_THRESHOLDS.heartRate.critical) {
    riskLevel = 'CRITICAL';
    violation = 'High Heart Rate detected';
    action = 'STOP WORK';
  } else if (telemetry.heartRate > SAFETY_THRESHOLDS.heartRate.max) {
    riskLevel = 'MEDIUM';
    violation = 'Elevated Heart Rate';
    action = 'REST';
  }

  // Toxic Gas Check
  if (telemetry.toxicGas > SAFETY_THRESHOLDS.toxicGas.critical) {
    riskLevel = 'CRITICAL';
    violation = 'Critical Toxic Gas levels';
    action = 'EVACUATE';
  } else if (telemetry.toxicGas > SAFETY_THRESHOLDS.toxicGas.limit) {
    riskLevel = 'HIGH';
    violation = 'Toxic Gas detected';
    action = 'STOP WORK';
  }

  // Oxygen Check
  if (telemetry.oxygen < SAFETY_THRESHOLDS.oxygen.critical) {
    riskLevel = 'CRITICAL';
    violation = 'Low Oxygen';
    action = 'EVACUATE';
  }

  return { riskLevel, violation, action };
}

// --- Routes ---

// Supervisor Dashboard Data
app.get('/api/dashboard', (req, res) => {
  try {
    const workers = db.getWorkers();
    const alerts = db.getActiveAlerts();
    const heatmap = db.getHeatmapData();
    res.json({ workers, alerts, heatmap });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/worker/login', (req, res) => {
  const { workerId, name } = req.body;
  db.upsertWorker(workerId, name, 'ACTIVE');
  res.json({ status: 'OK', message: 'Worker Logged In' });
});

app.post('/api/worker/logout', (req, res) => {
  const { workerId } = req.body;
  db.updateWorkerStatus(workerId, 'OFFLINE');
  res.json({ status: 'OK' });
});

// Telemetry Logic
app.post('/api/telemetry', (req, res) => {
  const { workerId, heartRate, oxygen, toxicGas, lat, lng } = req.body;

  const assessment = analyzeRisk({ heartRate, oxygen, toxicGas });

  // Update Worker State
  db.updateWorkerTelemetry(workerId, { heartRate, oxygen, toxicGas, lat, lng }, assessment.riskLevel);

  // If Critical, Create Alert
  if (assessment.riskLevel === 'CRITICAL' || assessment.riskLevel === 'HIGH') {
    const alertId = db.createAlert(workerId, assessment.riskLevel, assessment.violation, { lat, lng });
    io.emit('emergency_alert', { alertId, workerId, ...assessment, location: { lat, lng } });
  }

  // Emit to Dashboard
  io.emit('telemetry_update', { workerId, heartRate, oxygen, toxicGas, lat, lng, assessment });

  res.json(assessment);
});

// Emergency Panic Button
app.post('/api/emergency', (req, res) => {
  const { workerId, type, lat, lng } = req.body;
  const alertId = db.createAlert(workerId, 'CRITICAL', `PANIC: ${type}`, { lat, lng });

  // Notify Supervisors
  io.emit('emergency_alert', { alertId, workerId, type, location: { lat, lng }, timestamp: Date.now() });

  res.json({ status: 'EMERGENCY_ACKNOWLEDGED', instruction: 'STAY CALM. HELP IS ON THE WAY.' });
});

// --- Socket.IO ---
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('worker_login', (data) => {
    const { workerId, name } = data;
    console.log(`Worker Login: ${workerId} (${name})`);
    db.upsertWorker(workerId, name, 'ACTIVE');
    // Broadcast to dashboard so they appear immediately
    io.emit('worker_registered', { id: workerId, name, status: 'ACTIVE' });
  });

  socket.on('telemetry', (data) => {
    // Logic replicated from POST /api/telemetry
    const { workerId, heartRate, oxygen, toxicGas, lat, lng } = data;

    // Auto-register if missing (fallback)
    db.upsertWorker(workerId, "Worker " + workerId, 'ACTIVE');

    const assessment = analyzeRisk({ heartRate, oxygen, toxicGas });

    // Update Worker State
    db.updateWorkerTelemetry(workerId, { heartRate, oxygen, toxicGas, lat, lng }, assessment.riskLevel);

    // If Critical, Create Alert
    if (assessment.riskLevel === 'CRITICAL' || assessment.riskLevel === 'HIGH') {
      const alertId = db.createAlert(workerId, assessment.riskLevel, assessment.violation, { lat, lng });
      io.emit('emergency_alert', { alertId, workerId, ...assessment, location: { lat, lng } });
    }

    // Emit to Dashboard
    io.emit('telemetry_update', { workerId, heartRate, oxygen, toxicGas, lat, lng, assessment });
  });

  socket.on('emergency', (data) => {
    // Logic replicated from POST /api/emergency
    const { workerId, type, lat, lng } = data;
    const alertId = db.createAlert(workerId, 'CRITICAL', `PANIC: ${type}`, { lat, lng });

    // Notify Supervisors
    io.emit('emergency_alert', { alertId, workerId, type, location: { lat, lng }, timestamp: Date.now() });
    console.log(`EMERGENCY from ${workerId}: ${type}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Smart Suraksha Backend running on port ${PORT}`);
  db.init();
});
