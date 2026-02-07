import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, Tooltip, useMap } from 'react-leaflet'
import io from 'socket.io-client'
import 'leaflet/dist/leaflet.css'
import './index.css'

// Fix Leaflet Marker Icon
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Fix Map Sizing Issue
function MapFix() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [map]);
  return null;
}

const socket = io('http://localhost:3000'); // Connect to Backend

const DANGER_ZONES = [
  { id: 'Z1', lat: 19.0800, lng: 72.8800, radius: 500, color: 'red', label: 'HIGH DANGER: Toxic Gas Leak via Pipeline' },
  { id: 'Z2', lat: 19.0700, lng: 72.8700, radius: 800, color: 'orange', label: 'MODERATE RISK: Heavy Construction Area' },
  { id: 'Z3', lat: 19.0760, lng: 72.8900, radius: 600, color: 'green', label: 'SAFE ZONE: Assembly Point & Medical Camp' }
];

// Login Component
function LoginPage({ onLogin }: { onLogin: (id: string, mobile: string) => void }) {
  const [officerId, setOfficerId] = useState('');
  const [mobile, setMobile] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (officerId && mobile) {
      onLogin(officerId, mobile);
    } else {
      alert("Please enter both Officer ID and Mobile Number");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🛡️ SMART SURAKSHA</h1>
          <p>Municipal Officer Secure Login</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Officer ID</label>
            <input
              type="text"
              placeholder="Enter Officer ID (e.g. MO-2024)"
              value={officerId}
              onChange={(e) => setOfficerId(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Mobile Number</label>
            <input
              type="tel"
              placeholder="Enter Registered Mobile"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
            />
          </div>
          <button type="submit" className="login-btn">
            SECURE ACCESS
          </button>
        </form>
        <div className="login-footer">
          <p>Authorized Personnel Only • City Intelligence Grid</p>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<{ id: string, mobile: string } | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [workers, setWorkers] = useState<any[]>([
    {
      id: 'W001',
      name: 'Ramesh Kumar',
      status: 'ACTIVE',
      risk_level: 'LOW',
      heart_rate: 72,
      oxygen_level: 98,
      toxic_gas: 0,
      lat: 19.0760,
      lng: 72.8777
    }
  ]);
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    if (!isLoggedIn) return;

    // Initial Fetch
    fetch('http://localhost:3000/api/dashboard')
      .then(res => res.json())
      .then(data => {
        if (data.workers) {
          setWorkers(prev => {
            const demo = prev.find(w => w.id === 'W001');
            const newWorkers = data.workers.filter((w: any) => w.id !== 'W001');
            return demo ? [demo, ...newWorkers] : newWorkers;
          });
        }
        if (data.alerts) setAlerts(data.alerts);
      })
      .catch(err => console.error("API Error", err));

    // Real-time Updates
    const handleWorkerRegistered = (data: any) => {
      setWorkers(prev => {
        if (prev.find(w => w.id === data.id)) return prev;
        return [...prev, { ...data, risk_level: 'LOW', heart_rate: '--', toxic_gas: 0 }];
      });
    };

    const handleTelemetryUpdate = (data: any) => {
      setWorkers(prev => {
        const idx = prev.findIndex((w: any) => w.id === data.workerId);
        if (idx > -1) {
          const newWorkers = [...prev];
          newWorkers[idx] = { ...newWorkers[idx], ...data, last_updated: new Date() };
          return newWorkers;
        } else {
          return [...prev, {
            id: data.workerId,
            name: 'Worker ' + data.workerId,
            status: 'ACTIVE',
            risk_level: data.assessment?.riskLevel || 'LOW',
            ...data
          }];
        }
      });
    };

    const handleEmergencyAlert = (alert: any) => {
      setAlerts(prev => [alert, ...prev]);
      // Use web notification or toast here in future
      console.log("ALARM:", alert.violation);
    };

    socket.on('worker_registered', handleWorkerRegistered);
    socket.on('telemetry_update', handleTelemetryUpdate);
    socket.on('emergency_alert', handleEmergencyAlert);

    return () => {
      socket.off('worker_registered', handleWorkerRegistered);
      socket.off('telemetry_update', handleTelemetryUpdate);
      socket.off('emergency_alert', handleEmergencyAlert);
    };
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return <LoginPage onLogin={(id, mobile) => {
      setUser({ id, mobile });
      setIsLoggedIn(true);
    }} />;
  }

  return (
    <div className="dashboard-container">
      {/* Sidebar Navigation */}
      {activeTab === 'dashboard' && (
        <aside className="sidebar">
          <div className="sidebar-header">
            <h2>🛡️ SMART SURAKSHA</h2>
          </div>
          <nav className="nav-menu">
            <button
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              📊 Live Monitoring
            </button>
            <button
              className={`nav-item ${activeTab === 'zones' ? 'active' : ''}`}
              onClick={() => setActiveTab('zones')}
            >
              ☢️ Risk Zone Map
            </button>
          </nav>
          <div className="sidebar-footer">
            <div className="status-badge">🟢 System Online</div>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <main className="main-content-area">
        {activeTab === 'dashboard' && (
          <header className="top-header">
            <h1>{activeTab === 'dashboard' ? 'SUPERVISOR DASHBOARD' : 'CITY RISK ZONE MAP'}</h1>
            <div className="header-actions">
              <span>Admin User</span>
            </div>
          </header>
        )}

        {activeTab === 'dashboard' ? (
          /* --- LIVE DASHBOARD TAB --- */
          <div className="tab-content dashboard-layout">
            <div className="map-panel">
              <h2 className="panel-title">LIVE WORKER TRACKING</h2>
              <MapContainer center={[19.0760, 72.8777]} zoom={13} style={{ height: "100%", width: "100%" }}>
                <MapFix />
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {workers.map(worker => (
                  <Marker key={worker.id} position={[worker.lat || 19.0760, worker.lng || 72.8777]}>
                    <Popup>
                      <b>{worker.name}</b><br />
                      Status: {worker.status}<br />
                      Risk: {worker.risk_level}<br />
                      HR: {worker.heart_rate} | Gas: {worker.toxic_gas}
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            <div className="side-panel">
              <div className="panel alerts-panel">
                <h2>🚨 ACTIVE ALERTS ({alerts.length})</h2>
                <div className="alert-list">
                  {alerts.length === 0 && <p className="no-alerts">No Active Alerts</p>}
                  {alerts.map((alert, i) => (
                    <div key={i} className={`alert-card critical`}>
                      <strong>WORKER {alert.workerId || 'UNK'}: {alert.violation || alert.message}</strong>
                      <p>Time: {new Date(alert.timestamp).toLocaleTimeString()}</p>
                      <button>ACKNOWLEDGE & DISPATCH</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel workers-panel">
                <h2>👷 WORKER STATUS</h2>
                <div className="worker-list">
                  {workers.map(w => (
                    <div key={w.id} className="worker-row">
                      <span className={`status-dot ${w.risk_level === 'CRITICAL' || w.risk_level === 'HIGH' ? 'red' : 'green'}`}></span>
                      <div className="worker-info">
                        <span className="worker-name">{w.name} ({w.id})</span>
                        <span className="worker-vitals">❤ {w.heart_rate || '--'} | 🌬 {w.oxygen_level || '--'}% | ☠ {w.toxic_gas || 0} ppm</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* --- RISK ZONE MAP TAB --- */
          <div className="tab-content zones-layout">
            <div className="map-panel full-width">
              <button
                onClick={() => setActiveTab('dashboard')}
                style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  zIndex: 2000,
                  backgroundColor: 'white',
                  color: 'black',
                  padding: '10px 20px',
                  borderRadius: '30px',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: '1px solid #ddd',
                  cursor: 'pointer'
                }}
              >
                💾 BACK TO DASHBOARD
              </button>
              <h2 className="panel-title">DANGER & SAFE ZONES</h2>
              <MapContainer center={[19.0760, 72.8777]} zoom={12} style={{ height: "100%", width: "100%" }}>
                <MapFix />
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {DANGER_ZONES.map(zone => (
                  <Circle
                    key={zone.id}
                    center={[zone.lat, zone.lng]}
                    pathOptions={{ color: zone.color, fillColor: zone.color, fillOpacity: 0.5 }}
                    radius={zone.radius}
                  >
                    <Tooltip sticky permanent>
                      <div style={{ textAlign: 'center' }}>
                        <strong>{zone.label}</strong><br />
                        <span style={{ fontSize: '0.8rem', color: '#666' }}>Radius: {zone.radius}m</span>
                      </div>
                    </Tooltip>
                  </Circle>
                ))}
              </MapContainer>
            </div>
            <div className="zone-legend">
              <h3>Zone Legend</h3>
              <div className="legend-item"><span className="dot red"></span> High Danger (Gas/Chemical)</div>
              <div className="legend-item"><span className="dot orange"></span> Moderate Risk (Construction/Traffic)</div>
              <div className="legend-item"><span className="dot green"></span> Safe Zone (Medical/Admin)</div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
