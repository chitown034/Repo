// Development only: opens the app, or one website form with ?form=<page>, in a browser for screenshots.
// Not part of the store builds, which start from main.dart.
import 'package:material_ui/material_ui.dart';

import 'app/theme.dart';
import 'data/benefits.dart';
import 'data/prefs.dart';
import 'data/site_content.dart';
import 'main.dart';
import 'screens/forms/site_form_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  AppTheme.useGoogleFonts = false;
  await Future.wait([Prefs.instance.load(), SiteContent.load()]);
  BenefitsDb.load();
  final go = Uri.base.queryParameters['form'];
  runApp(
    go == null
        ? const HeroApp()
        : MaterialApp(
            theme: AppTheme.light(),
            debugShowCheckedModeBanner: false,
            home: SiteFormScreen(title: 'Form', fields: SiteContent.instance[go]!.form!.fields, webPath: go),
          ),
  );
}
