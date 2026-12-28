import 'dart:io';

import 'package:active_duty/app/theme.dart';
import 'package:active_duty/data/benefits.dart';
import 'package:active_duty/data/site_content.dart';
import 'package:active_duty/main.dart';
import 'package:active_duty/screens/content_page_screen.dart';
import 'package:active_duty/screens/shell.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// A tab, in the bottom bar or in the column on the side.
Finder tabNamed(String tab) =>
    find.descendant(of: find.byWidgetPredicate((w) => w is CupertinoTabBar || w is SideTabs), matching: find.text(tab));

/// The main tabs lay out without overflow on a small iPhone, an iPad and an iPhone Duo,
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
    ('iPhone Duo closed', Size(466, 678)),
    ('iPhone Duo open', Size(890, 626)),
    ('iPhone Duo open, upright', Size(626, 890)),
    ('iPhone on its side', Size(844, 390)),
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
          await tester.tap(tabNamed(tab));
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

  testWidgets('tabs sit on the side of an iPhone Duo, and opening it keeps the page', (tester) async {
    addTearDown(tester.view.reset);
    void pose(double w, double h) => tester.view
      ..devicePixelRatio = 3
      ..physicalSize = Size(w * 3, h * 3);
    pose(466, 678); // closed
    await tester.pumpWidget(const HeroApp());
    await tester.pumpAndSettle();
    expect(find.byType(CupertinoTabBar), findsNothing);
    expect(tester.getTopLeft(find.byType(SideTabs)).dx, greaterThan(350));
    await tester.tap(tabNamed('Resources'));
    await tester.pumpAndSettle();
    final entry = find.text('Family Benefits');
    await tester.scrollUntilVisible(entry, 200, scrollable: find.byType(Scrollable).last);
    await tester.drag(find.byType(Scrollable).last, const Offset(0, 100));
    await tester.pumpAndSettle();
    await tester.tap(entry);
    await tester.pumpAndSettle();
    expect(find.byType(ContentPageScreen), findsOneWidget);

    pose(890, 626); // open, sideways
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    expect(find.byType(SideTabs), findsOneWidget);
    expect(find.byType(ContentPageScreen), findsOneWidget);

    pose(626, 890); // open, upright
    await tester.pumpAndSettle();
    expect(find.byType(CupertinoTabBar), findsOneWidget);
    expect(find.byType(ContentPageScreen), findsOneWidget);

    pose(393, 852); // a regular iPhone keeps the bottom bar
    await tester.pumpAndSettle();
    expect(find.byType(CupertinoTabBar), findsOneWidget);
  });
}
