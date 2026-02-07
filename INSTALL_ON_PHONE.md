# How to Install App on Mobile (फोनवर ॲप कसे इन्स्टॉल करायचे)

मी तुमच्यासाठी ॲपची APK (इन्स्टॉलर फाईल) तयार करत आहे. (I am building the APK file for you).

## Step 1: Locate the APK File (APK फाईल शोधा)
Once the build is complete, your APK file will be here:
**Path:** `C:\SMART SURAKSHA BUDDY 360\mobile\build\app\outputs\flutter-apk\app-release.apk`

## Step 2: Transfer to Phone (फोनवर पाठवा)
You can transfer this file to your phone using any method:
1.  **USB Cable**: Connect phone to PC, copy the file, and paste it into your phone's "Downloads" folder.
2.  **WhatsApp / Email**: Send the file to yourself and download it on your phone.
3.  **ShareIt / Bluetooth**: Use file sharing apps.

## Step 3: Install (इन्स्टॉल करा)
1.  Open **File Manager** on your phone.
2.  Go to the folder where you copied the file.
3.  Tap on `app-release.apk`.
4.  You might see a warning "Install from Unknown Sources". Click **Settings** and **Allow**.
5.  Click **Install**.

## Note about Server (महत्वाची टीप)
Since the App is on your phone and the Server is on your Laptop/PC:
1.  Your phone and laptop must be connected to the **SAME WiFi**.
2.  You need to update the IP address in the App code before building if you haven't already.
    - Go to `mobile/lib/core/constants.dart`
    - Change `baseUrl` to your PC's local IP address (e.g., `http://192.168.1.5:3000`).
    - *Currently it is set to `10.0.2.2` which only works for Android Emulator on the same PC.*

### How to find PC IP Address:
1.  Open Command Prompt on PC.
2.  Type `ipconfig`.
3.  Look for "IPv4 Address".
