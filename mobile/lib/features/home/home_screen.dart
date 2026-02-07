import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:provider/provider.dart';
import '../../core/app_state.dart';
import '../../core/app_theme.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = Provider.of<AppState>(context);
    
    return Scaffold(
      appBar: AppBar(
        leading: const Icon(Icons.person),
        title: Text(state.workerName ?? 'Worker'),
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 16),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            decoration: BoxDecoration(
              color: AppColors.safe,
              borderRadius: BorderRadius.circular(20)
            ),
            child: const Row(
              children: [
                Icon(Icons.check_circle, color: Colors.white, size: 16),
                SizedBox(width: 4),
                Text('ACTIVE', style: TextStyle(fontWeight: FontWeight.bold)),
              ],
            ),
          )
        ],
      ),
      body: Column(
        children: [
          // --- Telemetry Dashboard ---
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                 // Safety Status Header
                 const Text("REAL-TIME VITALS", style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.grey)),
                 const SizedBox(height: 10),
                 
                 Row(
                   children: [
                     Expanded(
                       child: _buildMetricCard(
                         context, 
                         title: 'HEART RATE', 
                         value: '${state.heartRate.round()} bpm', 
                         icon: FontAwesomeIcons.heartPulse,
                         color: state.heartRate > 100 ? AppColors.danger : AppColors.primary,
                       )
                     ),
                     const SizedBox(width: 10),
                     Expanded(
                       child: _buildMetricCard(
                         context, 
                         title: 'OXYGEN Lvl', 
                         value: '${state.oxygenLevel.round()}%', 
                         icon: FontAwesomeIcons.lungs,
                         color: state.oxygenLevel < 95 ? AppColors.warning : AppColors.safe,
                       )
                     ),
                   ],
                 ),
                 const SizedBox(height: 10),
                 _buildMetricCard(
                   context,
                   title: 'TOXIC GAS (H2S/CH4)',
                   value: '${state.toxicGas.toStringAsFixed(1)} ppm',
                   icon: FontAwesomeIcons.maskVentilator,
                   color: state.toxicGas > 5 ? AppColors.danger : AppColors.safe,
                   isWide: true,
                 ),
                 
                 const SizedBox(height: 20),
                 const Text("LOCATION & ENVIRO", style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.grey)),
                 const SizedBox(height: 10),
                 Container(
                   height: 150,
                   decoration: BoxDecoration(
                     color: Colors.grey[300],
                     borderRadius: BorderRadius.circular(16),
                     border: Border.all(color: Colors.grey[400]!),
                   ),
                   child: Center(
                     child: Column(
                       mainAxisAlignment: MainAxisAlignment.center,
                       children: [
                         const Icon(Icons.map, size: 40, color: Colors.grey),
                         const SizedBox(height: 8),
                         Text("Live Tracking Active\nLat: 19.0760, Lng: 72.8777", textAlign: TextAlign.center, style: TextStyle(color: Colors.grey[700])),
                       ],
                     ),
                   ),
                 ),
              ],
            ),
          ),
          
          // --- Action Bar ---
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              boxShadow: [BoxShadow(color: Colors.black12, blurRadius: 10, offset: const Offset(0, -5))],
            ),
            child: Column(
              children: [
                SizedBox(
                  width: double.infinity,
                  height: 60,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.danger,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(30)),
                    ),
                    onPressed: () {
                      state.triggerEmergency("PANIC BUTTON");
                    },
                    child: const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.warning_amber_rounded, size: 30),
                        SizedBox(width: 10),
                        Text("SOS EMERGENCY", style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                TextButton(
                  onPressed: () {
                    state.endShift();
                  },
                  child: const Text("END SHIFT & LOGOUT", style: TextStyle(fontSize: 16, color: Colors.grey)),
                )
              ],
            ),
          )
        ],
      ),
    );
  }

  Widget _buildMetricCard(BuildContext context, {required String title, required String value, required IconData icon, required Color color, bool isWide = false}) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: color.withOpacity(0.3), width: 2),
        boxShadow: [BoxShadow(color: color.withOpacity(0.1), blurRadius: 8, offset: const Offset(0, 4))],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Icon(icon, color: color, size: 28),
              if (isWide) 
                 Container(
                   padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                   decoration: BoxDecoration(color: color.withOpacity(0.1), borderRadius: BorderRadius.circular(8)),
                   child: Text("SENSOR ACTIVE", style: TextStyle(color: color, fontSize: 10, fontWeight: FontWeight.bold)),
                 )
            ],
          ),
          const SizedBox(height: 12),
          Text(value, style: Theme.of(context).textTheme.displaySmall?.copyWith(color: AppColors.textMain, fontSize: 32)),
          const SizedBox(height: 4),
          Text(title, style: TextStyle(color: Colors.grey[600], fontSize: 14, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}
