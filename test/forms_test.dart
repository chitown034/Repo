import 'dart:io';

import 'package:active_duty/app/theme.dart';
import 'package:active_duty/data/site_content.dart';
import 'package:active_duty/main.dart';
import 'package:active_duty/screens/forms/site_form_screen.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart' show TextFormField;
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  setUp(() {
    AppTheme.useGoogleFonts = false;
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets('a long form keeps typed answers after scrolling, and checks every field', (tester) async {
    final site = SiteContent.parse(File('assets/content/site.json').readAsStringSync());
    final fields = site['scholarship-assistance']!.form!.fields;
    expect(fields.length, greaterThan(10));
    await tester.pumpWidget(
      HeroApp(
        home: SiteFormScreen(title: 'Scholarship', fields: fields),
      ),
    );
    await tester.pumpAndSettle();
    // Two- and three-option questions render without an assertion before anything is picked.
    expect(tester.takeException(), isNull);

    await tester.enterText(find.byType(TextFormField).first, 'Maria');
    await tester.drag(find.byType(Scrollable).first, const Offset(0, -6000));
    await tester.pumpAndSettle();
    await tester.drag(find.byType(Scrollable).first, const Offset(0, 6000));
    await tester.pumpAndSettle();
    expect(find.text('Maria'), findsOneWidget);

    // Sending with required answers missing flags them, including ones off screen.
    await tester.tap(find.text('Send').last);
    await tester.pumpAndSettle();
    final required = fields.where((f) => f.required).length;
    expect(
      find.textContaining('is required', skipOffstage: false).evaluate().length,
      greaterThanOrEqualTo(required - 1),
    );
  });
}
