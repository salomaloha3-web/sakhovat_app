import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'firebase_options.dart';
import 'core/theme.dart';
import 'screens/main_screen.dart';

// Background message handler
@pragma('vm:entry-point')
Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  print("Handling a background message: ${message.messageId}");
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  
  // Set up background handler
  FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);

  // Initialize notifications properties
  await setupPushNotifications();

  runApp(const SakhovatAdminApp());
}

Future<void> setupPushNotifications() async {
  FirebaseMessaging messaging = FirebaseMessaging.instance;

  // Request permission (iOS/Web need explicit permission, Android 13+ does too)
  NotificationSettings settings = await messaging.requestPermission(
    alert: true,
    announcement: false,
    badge: true,
    carPlay: false,
    criticalAlert: false,
    provisional: false,
    sound: true,
  );

  print('User granted notification permission: ${settings.authorizationStatus}');

  if (settings.authorizationStatus == AuthorizationStatus.authorized || 
      settings.authorizationStatus == AuthorizationStatus.provisional) {
    
    // 1. Subscribe to an 'admins' topic for easy broadcasting globally to all admins
    await messaging.subscribeToTopic('admins');
    
    // 2. Or grab the specific FCM token to save per-device in Firestore
    try {
      String? token = await messaging.getToken();
      if (token != null) {
        print('FCM Token: $token');
        await FirebaseFirestore.instance
            .collection('settings')
            .doc('notifications')
            .collection('admin_tokens')
            .doc(token)
            .set({
          'token': token,
          'createdAt': FieldValue.serverTimestamp(),
          'platform': 'flutter',
        });
      }
    } catch (e) {
      print('Failed to get/save FCM token: $e');
    }

    // Handle token refresh
    FirebaseMessaging.instance.onTokenRefresh.listen((newToken) async {
      print('FCM Token Refreshed: $newToken');
       await FirebaseFirestore.instance
            .collection('settings')
            .doc('notifications')
            .collection('admin_tokens')
            .doc(newToken)
            .set({
          'token': newToken,
          'createdAt': FieldValue.serverTimestamp(),
          'platform': 'flutter',
        });
    });

    // Handle foreground messages optionally if desired (e.g. show local dialog)
    // FirebaseMessaging.onMessage.listen((RemoteMessage message) {
    //   print('Got a message whilst in the foreground!');
    //   print('Message data: ${message.data}');
    //   if (message.notification != null) {
    //     print('Message also contained a notification: ${message.notification}');
    //   }
    // });
  }
}

class SakhovatAdminApp extends StatelessWidget {
  const SakhovatAdminApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'САХОВАТ',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      home: const MainScreen(),
    );
  }
}
