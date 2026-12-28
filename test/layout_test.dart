import 'dart:io';

import 'package:active_duty/app/theme.dart';
import 'package:active_duty/data/benefits.dart';
import 'package:active_duty/data/site_content.dart';
import 'package:active_duty/main.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// The main tabs lay out without overflow on a small iPhone and on an iPad,
/// at the default text size and at larger accessibility sizes.
void main() {
  setUpAll(() {
    AppTheme.useGoogleFonts = false;
    SharedPreferences.setMockInitialValues({});
    SiteContent.setInstance(SiteContent.parse(File('assets/content/site.json').readAsStringSync()));
  });

  for (final (name, size) in const [
    ('iPhone SE', Size(320, 568)),
    ('iPhone', Size(390, 844)),
    ('iPad', Size(1024, 1366)),
  ]) {
    for (final scale in const [1.0, 1.35, 2.0]) {
      testWidgets('$name at ${scale}x text', (tester) async {
        tester.view.physicalSize = size * 2;
        tester.view.devicePixelRatio = 2;
        tester.platformDispatcher.textScaleFactorTestValue = scale;
        addTearDown(tester.view.reset);
        addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
        await tester.runAsync(BenefitsDb.load);

        await tester.pumpWidget(const HeroApp());
        await tester.pumpAndSettle();
        for (final tab in ['Benefits', 'Resources', 'Tools', 'Contact', 'Home']) {
          await tester.tap(find.descendant(of: find.byType(CupertinoTabBar), matching: find.text(tab)));
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull, reason: tab);
          // Scroll through the whole tab so everything below the fold is laid out too.
          final scroll = find.byType(CustomScrollView).first;
          for (var i = 0; i < 25; i++) {
            await tester.drag(scroll, const Offset(0, -500), warnIfMissed: false);
            await tester.pump(const Duration(milliseconds: 50));
            expect(tester.takeException(), isNull, reason: '$tab, after scrolling');
          }
          await tester.pumpAndSettle();
        }
      });
    }
  }
}
