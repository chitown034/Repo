import 'dart:io';

import 'package:active_duty/app/org.dart';
import 'package:active_duty/app/theme.dart';
import 'package:active_duty/data/site_content.dart';
import 'package:active_duty/main.dart';
import 'package:active_duty/screens/more/refer_screen.dart';
import 'package:active_duty/screens/content_page_screen.dart';
import 'package:active_duty/screens/tools/calculators_screen.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  setUpAll(() {
    AppTheme.useGoogleFonts = false;
    SharedPreferences.setMockInitialValues({});
    SiteContent.setInstance(SiteContent.parse(File('assets/content/site.json').readAsStringSync()));
  });

  testWidgets('home renders and every tab opens', (tester) async {
    tester.view.physicalSize = const Size(1179, 2556);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(const HeroApp());
    await tester.pump();
    expect(find.text('Serving those who served.'), findsOneWidget);
    expect(find.text('Find Your Benefits'), findsOneWidget);

    await tester.tap(find.text('Resources'));
    await tester.pumpAndSettle();
    expect(find.text('Veteran Resources'), findsWidgets);

    await tester.tap(find.text('Tools'));
    await tester.pumpAndSettle();
    expect(find.text('VA Loan Calculators'), findsOneWidget);

    // Contact is the last tab and links to everything that used to be under "More".
    final labels = tester.widget<CupertinoTabBar>(find.byType(CupertinoTabBar)).items.map((d) => d.label);
    expect(labels, ['Home', 'Benefits', 'Resources', 'Tools', 'Contact']);
    await tester.tap(find.text('Contact'));
    await tester.pumpAndSettle();
    expect(find.text('Send Us a Message'), findsOneWidget);
    // The website's contact FAQs and the office hours appear on this tab too.
    expect(find.text(Org.hours), findsOneWidget);
    await tester.scrollUntilVisible(find.text('More & Settings'), 400, scrollable: find.byType(Scrollable).last);
    await tester.pumpAndSettle();
    expect(find.text('What are your hours?', skipOffstage: false), findsOneWidget);
    await tester.tap(find.text('More & Settings'));
    await tester.pumpAndSettle();
    expect(find.text('GET INVOLVED'), findsOneWidget);
    expect(find.text('Pay It Forward', skipOffstage: false), findsWidgets);
  });

  testWidgets('Pay It Forward has its own card on Home and Contact', (tester) async {
    tester.view.physicalSize = const Size(1179, 2556);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const HeroApp());
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('Introduce a Friend'), 300, scrollable: find.byType(Scrollable).first);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Contact'));
    await tester.pumpAndSettle();
    final button = find.text('Introduce a Friend');
    await tester.scrollUntilVisible(button, 200, scrollable: find.byType(Scrollable).last);
    await tester.drag(find.byType(Scrollable).last, const Offset(0, 200)); // clear of the title bar
    await tester.pumpAndSettle();
    await tester.tap(button);
    await tester.pump(); // starts the transition
    await tester.pump(const Duration(seconds: 1));
    expect(find.byType(ReferScreen), findsOneWidget);
  });

  testWidgets('calculators show the same result as the website', (tester) async {
    await tester.pumpWidget(const HeroApp(home: CalculatorsScreen()));
    await tester.pumpAndSettle();
    expect(find.text('ESTIMATED MONTHLY PAYMENT'), findsOneWidget);
    expect(find.text('\$4,834'), findsOneWidget);
  });

  testWidgets('a converted website page renders natively', (tester) async {
    await tester.pumpWidget(const HeroApp(home: ContentPageScreen(slug: 'mental-health')));
    await tester.pumpAndSettle();
    expect(find.text('Mental Health'), findsWidgets);
    expect(find.text('Give an Hour'), findsOneWidget);
  });

  testWidgets('a section button scrolls a long page to its section', (tester) async {
    tester.view.physicalSize = const Size(1179, 2556);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const HeroApp(home: ContentPageScreen(slug: 'family-benefits')));
    await tester.pumpAndSettle();
    final heading = find.text('Save and invest for your child');
    expect(tester.getTopLeft(heading).dy, greaterThan(852));
    final button = find.text('Saving for kids');
    await tester.ensureVisible(button);
    await tester.pumpAndSettle();
    await tester.tap(button);
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(heading).dy, inInclusiveRange(45, 200)); // just below the title bar
  });
}
