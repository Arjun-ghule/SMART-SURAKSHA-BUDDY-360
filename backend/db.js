const Database = require('better-sqlite3');
const path = require('path');

let db;

function init() {
  db = new Database('suraksha.db'); 
  
  // Create Tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS workers (
      id TEXT PRIMARY KEY,
      name TEXT,
      status TEXT,
      last_updated DATETIME,
      heart_rate INTEGER,
      oxygen_level REAL,
      toxic_gas REAL,
      lat REAL,
      lng REAL,
      risk_level TEXT
    );
    
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      worker_id TEXT,
      severity TEXT,
      message TEXT,
      lat REAL,
      lng REAL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      resolved INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS heatmap (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lat REAL,
      lng REAL,
      risk_score REAL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  console.log('Database initialized');
  seedData();
}

function seedData() {
    const stmt = db.prepare('INSERT OR IGNORE INTO workers (id, name, status, risk_level, lat, lng) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run('W001', 'Ramesh Kumar', 'ACTIVE', 'LOW', 19.0760, 72.8777);
    stmt.run('W002', 'Suresh Patil', 'ACTIVE', 'LOW', 19.0800, 72.8800);
}

function upsertWorker(id, name, status) {
  const stmt = db.prepare(`
    INSERT INTO workers (id, name, status, last_updated) 
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET status = ?, last_updated = CURRENT_TIMESTAMP
  `);
  stmt.run(id, name, status, status);
}

function updateWorkerStatus(id, status) {
  const stmt = db.prepare('UPDATE workers SET status = ?, last_updated = CURRENT_TIMESTAMP WHERE id = ?');
  stmt.run(status, id);
}

function updateWorkerTelemetry(id, data, riskLevel) {
  const stmt = db.prepare(`
    UPDATE workers SET 
      heart_rate = ?, oxygen_level = ?, toxic_gas = ?, lat = ?, lng = ?, 
      risk_level = ?, last_updated = CURRENT_TIMESTAMP 
    WHERE id = ?
  `);
  stmt.run(data.heartRate, data.oxygen, data.toxicGas, data.lat, data.lng, riskLevel, id);
  
  // Update Heatmap history
  if (data.lat && data.lng) {
      const heatStmt = db.prepare('INSERT INTO heatmap (lat, lng, risk_score) VALUES (?, ?, ?)');
      // Calculate risk score 0-10
      let risk = 1;
      if (riskLevel === 'MEDIUM') risk = 5;
      if (riskLevel === 'HIGH') risk = 8;
      if (riskLevel === 'CRITICAL') risk = 10;
      heatStmt.run(data.lat, data.lng, risk);
  }
}

function createAlert(workerId, severity, message, loc) {
  const stmt = db.prepare('INSERT INTO alerts (worker_id, severity, message, lat, lng) VALUES (?, ?, ?, ?, ?)');
  const res = stmt.run(workerId, severity, message, loc.lat, loc.lng);
  return res.lastInsertRowid;
}

function getWorkers() {
  return db.prepare('SELECT * FROM workers').all();
}

function getActiveAlerts() {
  return db.prepare('SELECT * FROM alerts WHERE resolved = 0 ORDER BY timestamp DESC').all();
}

function getHeatmapData() {
    // Return last 100 points
    return db.prepare('SELECT lat, lng, risk_score FROM heatmap ORDER BY id DESC LIMIT 100').all();
}

module.exports = {
  init,
  upsertWorker,
  updateWorkerStatus,
  updateWorkerTelemetry,
  createAlert,
  getWorkers,
  getActiveAlerts,
  getHeatmapData
};
