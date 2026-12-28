// Development only: opens the app, or one website form with ?form=<page>, one website page with ?page=<page>, or Pay It Forward with made-up contacts with ?refer=1, in a browser for screenshots.
// Not part of the store builds, which start from main.dart.
import 'package:material_ui/material_ui.dart';

import 'app/theme.dart';
import 'data/benefits.dart';
import 'data/prefs.dart';
import 'data/site_content.dart';
import 'logic/referral.dart';
import 'main.dart';
import 'screens/content_page_screen.dart';
import 'screens/forms/site_form_screen.dart';
import 'screens/more/refer_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  AppTheme.useGoogleFonts = false;
  await Future.wait([Prefs.instance.load(), SiteContent.load()]);
  BenefitsDb.load();
  final go = Uri.base.queryParameters['form'];
  if (Uri.base.queryParameters['refer'] == '1') {
    final sample = [
      for (final (i, n) in [
        'Alex Morgan',
        'Brianna Cole',
        'Carlos Reyes',
        'Dana Whitfield',
        'Eric Olsen',
        'Faith Kim',
      ].indexed)
        Invitee(n, '(555) 555-010$i')..selected = i == 0 || i == 2,
    ];
    runApp(
      MaterialApp(
        theme: AppTheme.light(),
        debugShowCheckedModeBanner: false,
        home: ReferScreen(loadContacts: () async => sample, compose: (_, _) async => ComposeResult.cancelled),
      ),
    );
    return;
  }
  final page = Uri.base.queryParameters['page'];
  runApp(
    go == null
        ? (page == null ? const HeroApp() : HeroApp(home: ContentPageScreen(slug: page)))
        : MaterialApp(
            theme: AppTheme.light(),
            debugShowCheckedModeBanner: false,
            home: SiteFormScreen(title: 'Form', fields: SiteContent.instance[go]!.form!.fields, webPath: go),
          ),
  );
}
