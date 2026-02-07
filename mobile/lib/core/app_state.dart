import 'dart:async';
import 'package:flutter/material.dart';
import 'package:socket_io_client/socket_io_client.dart' as IO;
import 'package:geolocator/geolocator.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'constants.dart';

enum WorkerStatus { offline, active, risk, critical }

class AppState extends ChangeNotifier {
  // User Data
  String? workerId;
  String? workerName;
  bool isAuthenticated = false;
  
  // Worker Status
  WorkerStatus status = WorkerStatus.offline;
  bool isShiftStarted = false;
  bool safetyChecklistComplete = false;
  
  // Telemetry
  double heartRate = 72.0;
  double oxygenLevel = 98.0;
  double toxicGas = 0.0;
  Position? currentLocation;
  
  // Socket
  IO.Socket? socket;
  Timer? _telemetryTimer;

  // Alerts
  String? currentAlertMessage;

  // --- Auth ---
  Future<void> login(String id, String name) async {
    // Simulate API call
    await Future.delayed(const Duration(seconds: 1));
    workerId = id;
    workerName = name;
    isAuthenticated = true;
    
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('workerId', id);
    await prefs.setString('workerName', name);
    await prefs.setBool('auth', true);

    _initSocket();
    
    // Force emit login after short delay to ensure connection
    Future.delayed(const Duration(seconds: 2), () {
       if (socket != null) {
          print("Emitting Forced Login");
          socket!.emit('worker_login', {'workerId': workerId, 'name': workerName});
       }
    });
    
    notifyListeners();
  }


  Future<void> loadSession() async {
    final prefs = await SharedPreferences.getInstance();
    if (prefs.getBool('auth') == true) {
      workerId = prefs.getString('workerId');
      workerName = prefs.getString('workerName');
      isAuthenticated = true;
      _initSocket();
      notifyListeners();
    }
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
    isAuthenticated = false;
    isShiftStarted = false;
    workerId = null;
    workerName = null;
    socket?.disconnect();
    socket = null;
    notifyListeners();
  }

  Future<void> endShift() async {
     _stopTelemetry();
     isShiftStarted = false;
     status = WorkerStatus.offline;
     await logout();
  }

  void completeChecklist() {
    safetyChecklistComplete = true;
    notifyListeners();
  }


  // --- Work Flow ---
  Future<void> startShift() async {
    if (!safetyChecklistComplete) return;
    
    isShiftStarted = true;
    status = WorkerStatus.active;
    notifyListeners();
    
    // Ensure we are registered
    if (socket != null) {
        socket!.emit('worker_login', {'workerId': workerId, 'name': workerName});
    }

    // Start Telemetry Simulation
    _startTelemetry();
  }
  
  // ... (endShift) ...

  void _initSocket() {
    socket = IO.io(AppConstants.baseUrl, <String, dynamic>{
      'transports': ['websocket'],
      'autoConnect': true,
      'forceNew': true
    });
    
    socket?.onConnect((_) {
      print('Connected to Backend');
      if (isAuthenticated) {
        socket?.emit('worker_login', {'workerId': workerId, 'name': workerName});
      }
    });

    socket?.onDisconnect((_) => print('Disconnected'));

    socket?.on('emergency_alert', (data) {
      if (data['workerId'] == workerId) {
        status = WorkerStatus.critical;
        currentAlertMessage = data['violation'] ?? 'EMERGENCY ALERT';
        notifyListeners();
      }
    });
  }

  void _startTelemetry() {
    _telemetryTimer = Timer.periodic(const Duration(seconds: 3), (timer) async { // Faster updates (3s)
      // Simulate Fluctuation
      heartRate = 70 + (DateTime.now().second % 20); // 70-90
      oxygenLevel = 98.0;
      toxicGas = 0.0; 
      
      // Send to Backend
      if (socket != null) {
         // Auto-reconnect/emit if needed
         if (!socket!.connected) socket!.connect();
         
         socket!.emit('telemetry', {
           'workerId': workerId,
           'heartRate': heartRate,
           'oxygen': oxygenLevel,
           'toxicGas': toxicGas,
           'lat': 19.0760, // Mock
           'lng': 72.8777
         });
      }
      notifyListeners();
    });
  }

  void _stopTelemetry() {
    _telemetryTimer?.cancel();
  }

  void triggerEmergency(String type) {
    status = WorkerStatus.critical;
    currentAlertMessage = "EMERGENCY TRIGGERED: $type";
    socket?.emit('emergency', {
      'workerId': workerId,
      'type': type,
      'lat': 19.0760,
      'lng': 72.8777
    });
    notifyListeners();
  }
}
