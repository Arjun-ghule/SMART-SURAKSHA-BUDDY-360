import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:provider/provider.dart';
import '../../core/app_state.dart';
import '../../core/app_theme.dart';

class ChecklistScreen extends StatefulWidget {
  const ChecklistScreen({super.key});

  @override
  State<ChecklistScreen> createState() => _ChecklistScreenState();
}

class _ChecklistScreenState extends State<ChecklistScreen> {
  final Map<String, bool> _checks = {
    'Wearing Safe Helmet?': false,
    'Wearing Safety Gloves?': false,
    'Wearing Gum Boots?': false,
    'Reflective Jacket On?': false,
    'Gas Mask / Respiratory Gear?': false,
  };

  bool get _allChecked => _checks.values.every((v) => v);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('SAFETY CHECKLIST')),
      body: Column(
        children: [
          Container(
             padding: const EdgeInsets.all(16),
             color: Colors.amber[100],
             child: Row(
               children: [
                 const Icon(Icons.warning_amber_rounded, color: Colors.orange, size: 30),
                 const SizedBox(width: 10),
                 Expanded(
                   child: Text(
                     'Complete all safety checks to start shift.',
                     style: Theme.of(context).textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.bold),
                   ),
                 ),
               ],
             ),
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: _checks.keys.map((key) {
                return Card(
                  color: _checks[key]! ? const Color(0xFFE8F5E9) : Colors.white,
                  child: CheckboxListTile(
                    title: Text(key, style: Theme.of(context).textTheme.bodyLarge),
                    value: _checks[key],
                    activeColor: AppColors.safe,
                    onChanged: (val) {
                      setState(() {
                        _checks[key] = val!;
                      });
                    },
                    secondary: Icon(
                      _checks[key]! ? FontAwesomeIcons.checkCircle : FontAwesomeIcons.circle,
                      color: _checks[key]! ? AppColors.safe : Colors.grey,
                    ),
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  ),
                );
              }).toList(),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: ElevatedButton.icon(
              icon: const Icon(Icons.login),
              label: const Text('VERIFY & START SHIFT'),
              onPressed: _allChecked 
                ? () {
                    // Start 
                    Provider.of<AppState>(context, listen: false).completeChecklist();
                    Provider.of<AppState>(context, listen: false).startShift();
                  } 
                : null, // Disabled until all checked
              style: ElevatedButton.styleFrom(
                backgroundColor: _allChecked ? AppColors.safe : Colors.grey,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
