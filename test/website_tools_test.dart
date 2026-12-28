import 'dart:convert';
import 'dart:io';

import 'package:active_duty/data/site_content.dart';
import 'package:active_duty/services/links.dart';
import 'package:active_duty/widgets/linked_text.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  final content = SiteContent.parse(File('assets/content/site.json').readAsStringSync());
  setUp(() => SiteContent.setInstance(content));

  const tools = {
    'rating_chart',
    'city_finder',
    'champva_checker',
    'resume_match',
    'gs_pay',
    'retirement_planner',
    'stay_past_20',
  };

  test('every website tool has a card, and its file is bundled', () {
    final found = {
      for (final p in content.pages.values)
        for (final t in p.blocks.whereType<ToolBlock>()) t.asset,
    };
    expect(found, tools);
    for (final t in {...tools, 'benefits_screener', 'career_command_center'}) {
      final html = File('assets/tools/$t.html').readAsStringSync();
      expect(html, contains('<script'), reason: t);
      expect(html, isNot(contains('Crooked Stick')), reason: t);
      expect(html, isNot(contains('cdn.jsdelivr.net/npm/chart.js')), reason: '$t must work offline');
    }
  });

  test('sentences with links stay whole, and each link is found in its text', () {
    var linked = 0;
    for (final p in content.pages.values) {
      for (final b in p.blocks) {
        final (text, links) = switch (b) {
          TextBlock(:final text, :final links) => (text, links),
          BulletBlock(:final text, :final links) => (text, links),
          FaqBlock(:final answer, :final links) => (answer, links),
          _ => ('', const <InlineLink>[]),
        };
        for (final l in links) {
          expect(text, contains(l.text), reason: '${p.slug}: $text');
          linked++;
        }
      }
    }
    expect(linked, greaterThan(250));
    final housing = content['housing-and-utility-help']!.blocks.whereType<TextBlock>();
    expect(housing.any((b) => b.text.contains('official DoD BAH calculator. BAH is tax-free')), isTrue);
  });

  test('no menu, button or jump-bar text from website widgets', () {
    for (final p in content.pages.values.where((p) => p.slug != 'calculators')) {
      for (final b in p.blocks.whereType<TextBlock>()) {
        expect(b.text, isNot(contains('Choose a state Alabama')), reason: p.slug);
        expect(b.text, isNot(contains('Check my match Clear')), reason: p.slug);
        expect(b.text, isNot(startsWith('AL AK AZ')), reason: p.slug);
      }
    }
  });

  test('links to website sections land on something the app shows', () {
    final raw = jsonEncode(jsonDecode(File('assets/content/site.json').readAsStringSync()));
    final missing = <String>[];
    for (final m in RegExp(r'app://([a-z0-9-]+)#([\w-]+)').allMatches(raw)) {
      final page = content[m[1]!];
      if (page == null) continue; // native screens
      final heading = anchorHeadings[m[2]] ?? page.anchors[m[2]];
      final ok =
          heading != null &&
          page.blocks.any(
            (b) => switch (b) {
              HeadingBlock(:final text) => text,
              CardBlock(:final title) => title,
              FaqBlock(:final question) => question,
              _ => '',
            }.toLowerCase().contains(heading.toLowerCase()),
          );
      if (!ok) missing.add('${m[1]}#${m[2]} -> $heading');
    }
    expect(missing.toSet(), isEmpty);
  });

  test('website links open the matching screen; the home page opens in the browser', () {
    const site = 'https://www.veteransresourcenetwork.org';
    expect(appUrlFor('$site/travel'), 'app://travel');
    expect(appUrlFor('$site/veteran-benefits-finder#screener'), 'app://veteran-benefits-finder#screener');
    expect(appUrlFor(site), site);
    expect(appUrlFor('$site/not-in-the-app'), '$site/not-in-the-app');
    expect(appUrlFor('https://www.va.gov/disability'), 'https://www.va.gov/disability');
  });

  test('website forms with a file upload tell people how to send the file', () {
    for (final slug in ['job-questionnaire', 'scholarship-assistance']) {
      final fields = SiteContent.instance[slug]!.form!.fields;
      expect(fields.where((f) => f.kind == FormFieldKind.file), hasLength(1), reason: slug);
    }
  });

  testWidgets('a link inside a sentence is tappable text', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: LinkedText('Use the VA site today.', links: [InlineLink('VA site', 'https://www.va.gov')]),
        ),
      ),
    );
    final spans = (tester.widget<RichText>(find.byType(RichText)).text as TextSpan);
    final all = <TextSpan>[];
    spans.visitChildren((s) {
      all.add(s as TextSpan);
      return true;
    });
    expect(all.where((s) => s.recognizer != null).single.text, 'VA site');
    expect(spans.toPlainText(), 'Use the VA site today.');
  });
}
