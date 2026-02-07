import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/app_theme.dart';
import 'core/app_state.dart';
import 'features/auth/login_screen.dart';
import 'features/home/home_screen.dart';
import 'features/safety/checklist_screen.dart';
import 'features/emergency/emergency_screen.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AppState()..loadSession()),
      ],
      child: const MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Smart Suraksha 360',
      theme: AppTheme.lightItem,
      debugShowCheckedModeBanner: false,
      home: Consumer<AppState>(
        builder: (context, state, _) {
          if (!state.isAuthenticated) {
            return const LoginScreen();
          }
          if (state.status == WorkerStatus.critical) {
            return const EmergencyScreen();
          }
          if (!state.safetyChecklistComplete) {
            return const ChecklistScreen(); // Force Checklist
          }
          return const HomeScreen();
        }
      ),
    );
  }
}
