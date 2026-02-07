import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/app_state.dart';
import '../../core/app_theme.dart';

class EmergencyScreen extends StatelessWidget {
  const EmergencyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = Provider.of<AppState>(context);
    
    return Scaffold(
      backgroundColor: AppColors.danger,
      body: SafeArea(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.warning_amber_rounded, size: 100, color: Colors.white),
            const SizedBox(height: 20),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Text(
                state.currentAlertMessage ?? 'EMERGENCY ALERT',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.displayLarge?.copyWith(color: Colors.white),
              ),
            ),
            const SizedBox(height: 40),
            
            // In a real app, integrate Lottie for pulsing effect
            // Lottie.asset('assets/alert.json'), 
            
            Container(
              padding: const EdgeInsets.all(20),
              margin: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16)
              ),
              child: Column(
                children: [
                  Text("INSTRUCTIONS", style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold)),
                  const Divider(),
                  const ListTile(
                    leading: Icon(Icons.pan_tool, color: Colors.orange, size: 40),
                    title: Text("STOP WORK IMMEDIATELY"),
                  ),
                  const ListTile(
                    leading: Icon(Icons.exit_to_app, color: Colors.green, size: 40),
                    title: Text("MOVE TO SAFE AREA"),
                  ),
                  const ListTile(
                    leading: Icon(Icons.phone_in_talk, color: Colors.blue, size: 40),
                    title: Text("SUPERVISOR NOTIFIED"),
                  ),
                ],
              ),
            ),
            
            const Spacer(),
            
            // Only for dev/demo - ability to reset
            TextButton(
              onPressed: () {
                // In real life, only Supervisor clears this
                 state.status = WorkerStatus.active;
                 // Hack to reset for demo
                 state.notifyListeners();
              },
              child: const Text("SUPERVISOR OVERRIDE", style: TextStyle(color: Colors.white70)),
            ),
            const SizedBox(height: 20),
          ],
        ),
      ),
    );
  }
}
