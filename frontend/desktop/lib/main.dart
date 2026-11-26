import 'dart:async';

import 'package:flutter/material.dart';

import 'app/account.dart';
import 'app/headband.dart';
import 'app/heart_strap.dart';
import 'app/settings.dart';
import 'ui/shell.dart';
import 'ui/theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final settings = await Settings.load();
  final account = Account(settings);
  final heart = HeartStrap();
  final headband = Headband(settings, heart: heart)..onNightSaved = account.nightSaved;
  // flutter run --dart-define=HEART_DEBUG=true: full Bluetooth log, and the first strap found is
  // connected without clicking, so a connection problem can be followed in the terminal.
  if (const bool.fromEnvironment('HEART_DEBUG')) unawaited(heart.debugAutoConnect());
  runApp(OpenLucidApp(settings: settings, headband: headband, account: account));
}

class OpenLucidApp extends StatelessWidget {
  const OpenLucidApp({super.key, required this.settings, required this.headband, this.account});

  final Settings settings;
  final Headband headband;
  final Account? account;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'OpenLucid',
      debugShowCheckedModeBanner: false,
      theme: nightTheme(),
      home: AppShell(settings: settings, headband: headband, account: account ?? Account(settings)),
    );
  }
}
