import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppColors {
  static const Color primary = Color(0xFF1565C0); // Safety Blue
  static const Color surface = Color(0xFFFFFFFF);
  static const Color background = Color(0xFFF5F5F5);
  static const Color textMain = Color(0xFF212121);
  
  // Status Colors (Safety First)
  static const Color safe = Color(0xFF00C853); // High vis green
  static const Color warning = Color(0xFFFFD600); // Construction yellow
  static const Color danger = Color(0xFFD50000); // Alert red
  static const Color inactive = Color(0xFF9E9E9E);
}

class AppTheme {
  static ThemeData get lightItem {
    return ThemeData(
      primaryColor: AppColors.primary,
      scaffoldBackgroundColor: AppColors.background,
      colorScheme: ColorScheme.light(
        primary: AppColors.primary,
        secondary: AppColors.warning,
        surface: AppColors.surface,
        error: AppColors.danger,
      ),
      
      // Industrial Typography
      textTheme: TextTheme(
        displayLarge: GoogleFonts.oswald(fontSize: 32, fontWeight: FontWeight.bold, color: AppColors.textMain),
        displayMedium: GoogleFonts.oswald(fontSize: 24, fontWeight: FontWeight.bold, color: AppColors.textMain),
        bodyLarge: GoogleFonts.roboto(fontSize: 18, color: AppColors.textMain, height: 1.5),
        bodyMedium: GoogleFonts.roboto(fontSize: 16, color: AppColors.textMain),
        labelLarge: GoogleFonts.roboto(fontSize: 18, fontWeight: FontWeight.w600, color: Colors.white),
      ),
      
      // Large Touch Targets
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primary,
          foregroundColor: Colors.white,
          minimumSize: const Size(double.infinity, 56), // Tall buttons
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          textStyle: GoogleFonts.roboto(fontSize: 18, fontWeight: FontWeight.bold),
          elevation: 4,
        ),
      ),
      
      cardTheme: CardThemeData(
        elevation: 4,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        margin: const EdgeInsets.only(bottom: 16),
        color: AppColors.surface,
      ),

      appBarTheme: AppBarTheme(
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        elevation: 0,
        centerTitle: true,
        titleTextStyle: GoogleFonts.oswald(fontSize: 22, fontWeight: FontWeight.bold),
      ),
      
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.grey[200],
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
        contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 20), // Large hit area
        labelStyle: TextStyle(fontSize: 18, color: Colors.grey[700]),
      ),
    );
  }
}
