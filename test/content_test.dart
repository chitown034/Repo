import 'dart:io';

import 'package:active_duty/app/org.dart';
import 'package:active_duty/data/benefits.dart';
import 'package:active_duty/data/catalog.dart';
import 'package:active_duty/data/site_content.dart';
import 'package:active_duty/screens/more/board_screen.dart';
import 'package:active_duty/logic/referral.dart';
import 'package:active_duty/screens/more/testimonials_screen.dart';
import 'package:flutter/foundation.dart';
import 'package:active_duty/screens/benefits/state_guide_screen.dart' show firstPhoneDigits;
import 'package:flutter_test/flutter_test.dart';

/// Pages rendered by dedicated native screens instead of the generic renderer.
const customSlugs = {'veteran-benefits-finder', 'career-command-center', 'home'};

void main() {
  late SiteContent site;
  late BenefitsDb db;

  setUpAll(() {
    site = SiteContent.parse(File('assets/content/site.json').readAsStringSync());
    db = BenefitsDb.parse(File('assets/content/benefits.json').readAsStringSync());
  });

  test('every website page converted with content', () {
    expect(site.pages.length, greaterThanOrEqualTo(70));
    for (final p in site.pages.values) {
      expect(p.blocks, isNotEmpty, reason: p.slug);
    }
    final cards = site.pages.values.fold<int>(0, (n, p) => n + p.cards.length);
    expect(cards, greaterThan(800));
  });

  test('every resource hub entry points at a real page', () {
    for (final g in catalog) {
      for (final e in g.entries) {
        if (e.url != null) continue;
        expect(site[e.slug], isNotNull, reason: e.slug);
      }
    }
  });

  test('every internal link resolves to a page or native screen', () {
    final broken = <String>{};
    for (final p in site.pages.values) {
      for (final b in p.blocks) {
        final url = switch (b) {
          CardBlock(:final url) => url,
          LinkBlock(:final url) => url,
          _ => null,
        };
        if (url == null || !url.startsWith('app://')) continue;
        final slug = url.substring(6).split('#').first;
        if (site[slug] == null && !customSlugs.contains(slug)) broken.add('${p.slug} -> $slug');
      }
    }
    expect(broken, isEmpty);
  });

  test('links inside a card description are kept and match its words', () {
    final cards = [for (final p in site.pages.values) ...p.cards.where((c) => c.links.isNotEmpty)];
    expect(cards.length, greaterThan(10));
    for (final c in cards) {
      for (final l in c.links) {
        expect(c.desc, contains(l.text), reason: c.title);
        expect(l.url, isNotEmpty, reason: c.title);
      }
    }
    final bank = site['family-benefits']!.cards.firstWhere((c) => c.title == 'Kids bank accounts');
    expect(bank.links.map((l) => l.text), ['Navy Federal', 'USAA']);
  });

  test('every section button lands on something on its page', () {
    final pages = site.pages.values.where((p) => p.sections.isNotEmpty).toList();
    expect(pages.length, greaterThanOrEqualTo(10));
    for (final p in pages) {
      final names = {
        for (final b in p.blocks)
          switch (b) {
            HeadingBlock(:final text) => text,
            CardBlock(:final title) => title,
            FaqBlock(:final question) => question,
            _ => '',
          },
      };
      for (final s in p.sections) {
        expect(names, contains(s.heading), reason: '${p.slug}: ${s.label}');
      }
    }
  });

  test('every website page is reachable from the Resources menus', () {
    final listed = {for (final g in catalog) ...g.entries.map((e) => e.slug)};
    const elsewhere = {
      'home',
      'about-us',
      'board-members',
      'testimonials',
      'support-local-charities',
      'trusted-affiliates',
      'contact-us',
      'terms-and-conditions',
      'va-home-buying-webinar',
      'calculators',
    };
    for (final slug in site.pages.keys) {
      if (elsewhere.contains(slug)) continue;
      expect(listed, contains(slug), reason: '$slug is on the website but not in the app menus');
    }
  });

  test('website tiles become resource cards, without the website filter text', () {
    for (final slug in ['free-services-for-veterans', 'family-benefits', 'volunteer-opportunities', 'fellowships']) {
      final page = site[slug]!;
      expect(page.cards.length, greaterThan(10), reason: slug);
      final text = page.blocks.whereType<TextBlock>().map((b) => b.text).join(' ');
      expect(text, isNot(contains('Type a word such as')), reason: slug);
      expect(text, isNot(contains('Showing all')), reason: slug);
    }
    final latest = site['home']!.blocks.whereType<CardBlock>().where((c) => c.url.contains('#'));
    expect(latest.length, greaterThanOrEqualTo(6));
  });

  test('real estate careers points to the LPT link, not the old eXp link', () {
    final careers = catalog.firstWhere((g) => g.title == 'Careers');
    expect(careers.entries.any((e) => e.url == 'https://stevenshearrill.lpt.com/'), isTrue);
    expect(File('assets/content/site.json').readAsStringSync(), isNot(contains('exprealty')));
  });

  test('website text reads cleanly: no split sentences, stray letters or empty menus', () {
    for (final entry in site.pages.entries) {
      final blocks = entry.value.blocks;
      for (final b in blocks.whereType<TextBlock>()) {
        expect(b.text.trim(), isNot(matches(RegExp(r'^[A-Z]$'))), reason: '${entry.key}: stray letter');
        expect(b.text.trim(), isNot(anyOf('Join our free', ', or', 'or')), reason: '${entry.key}: split sentence');
      }
      if (entry.key.contains('county')) {
        var run = 0;
        for (final b in blocks) {
          run = b is HeadingBlock ? run + 1 : 0;
          expect(run, lessThan(4), reason: '${entry.key}: empty category menu');
        }
      }
    }
  });

  test('every county guide is listed, including Clark County and Las Vegas', () {
    final resources = catalog.expand((g) => g.entries).map((e) => e.slug).toSet();
    for (final slug in site.pages.keys.where((k) => k.endsWith('-county') || k.startsWith('clark-county'))) {
      expect(resources, contains(slug), reason: slug);
    }
    expect(site['clark-county-las-vegas'], isNotNull);
  });

  test('street address is not included anywhere in the app', () {
    // Everything that ships in the app or its store listing: code, bundled content and tools,
    // iOS and Android settings, and the README.
    final roots = ['lib', 'assets/content', 'assets/tools', 'ios/Runner', 'android/app/src/main'];
    final files = [
      for (final r in roots) ...Directory(r).listSync(recursive: true).whereType<File>(),
      File('README.md'),
      File('pubspec.yaml'),
    ].where((f) => RegExp(r'\.(dart|json|html|plist|xml|kt|swift|md|yaml|strings)$').hasMatch(f.path));
    expect(files.length, greaterThan(50));
    for (final f in files) {
      final text = f.readAsStringSync().toLowerCase();
      for (final bit in ['crooked stick', '41150', '92591']) {
        expect(text, isNot(contains(bit)), reason: '${f.path} contains "$bit"');
      }
    }
  });

  test('website forms carry their fields', () {
    final contact = site['contact-us']!.form!;
    expect(contact.fields.map((f) => f.label), containsAll(['First Name', 'Last Name', 'Email', 'Phone', 'Comments']));
    expect(contact.fields.firstWhere((f) => f.label == 'Email').kind, FormFieldKind.email);
    final reloc = site['relocating-to-southern-california']!.form!;
    final type = reloc.fields.firstWhere((f) => f.label.startsWith('Property Type'));
    expect(type.kind, FormFieldKind.select);
    expect(type.options, contains('Single Family Residence'));
    expect(type.options, isNot(contains('Select One')));
  });

  test('search finds resources across pages', () {
    expect(site.search('scholarship'), isNotEmpty);
    expect(site.search('zzzz-no-match'), isEmpty);
  });

  test('board and testimonials parse into people', () {
    final board = parseBoard(site['board-members']!);
    expect(board.length, greaterThanOrEqualTo(8));
    expect(board.first.name, 'Steven Shearrill');
    expect(board.first.links.any((l) => l.url.startsWith('tel:')), isTrue);
    final t = parseTestimonials(site['testimonials']!);
    expect(t.length, 5);
    expect(t.every((x) => x.quote.isNotEmpty), isTrue);
  });

  group('benefits database', () {
    test('loads all programs and states', () {
      expect(db.items.length, 2389);
      // The count shown on Home and Tools matches the data.
      expect(
        Org.benefitCount,
        db.items.length.toString().replaceAllMapped(RegExp(r'(\d)(?=(\d{3})+$)'), (m) => '${m[1]},'),
      );
      expect(db.states.length, 52);
      expect(db.categories, contains('Housing'));
    });

    test('filters by query, level, category, and state', () {
      final ca = db.stateByCode('CA')!;
      final caState = db.filter(level: 'State', state: ca);
      expect(caState, isNotEmpty);
      expect(caState.every((b) => b.appliesToState(ca)), isTrue);
      final tx = db.stateByCode('TX')!;
      expect(
        caState.any(
          (b) => b.title.contains('Texas') && !b.title.contains('California') && !b.tags.contains('California'),
        ),
        isFalse,
      );
      expect(db.filter(level: 'State', state: tx).any((b) => b.title.contains('Texas')), isTrue);
      expect(db.filter(query: 'gi bill').length, greaterThan(5));
      expect(db.filter(categories: {'Burial'}).every((b) => b.category == 'Burial'), isTrue);
    });
  });

  group('benefits fixes', () {
    test('state items that name no state show for every state; others only for theirs', () {
      final tx = db.stateByCode('TX')!;
      final ca = db.stateByCode('CA')!;
      final general = db.items.where((b) => b.level == 'State' && b.statesNamed.isEmpty).toList();
      expect(general, isNotEmpty);
      expect(general.every((b) => b.appliesToState(tx) && b.appliesToState(ca)), isTrue);
      final texasOnly = db.items.where((b) => b.statesNamed.length == 1 && b.statesNamed.contains('TX'));
      expect(texasOnly, isNotEmpty);
      expect(texasOnly.any((b) => b.appliesToState(ca)), isFalse);
    });

    test('state names match whole names only', () {
      expect(BenefitsDb.statesNamedIn('West Virginia property tax', db.states), {'WV'});
      expect(BenefitsDb.statesNamedIn('Arkansas veterans', db.states), {'AR'});
      expect(BenefitsDb.statesNamedIn('Mortgage Credit Certificate', db.states), isEmpty);
    });

    test('curly apostrophes from iPhone keyboards still find results', () {
      expect(db.filter(query: 'women’s').length, db.filter(query: "women's").length);
      expect(db.filter(query: "women's"), isNotEmpty);
    });

    test('state agency button dials only the first number', () {
      expect(firstPhoneDigits('844-838-7838 / 804-786-0286'), '8448387838');
      expect(firstPhoneDigits('888-865-8387 (888-8NJ-VETS)'), '8888658387');
      expect(firstPhoneDigits('(512) 463-5538'), '5124635538');
    });
  });

  group('referral invite (kept from the original app)', () {
    test('message is personalized', () {
      expect(referralMessage('Maria'), startsWith('Hi Maria, I just attended this awesome VA Home Buying Seminar'));
      expect(referralMessage(''), startsWith('Hi there,'));
    });

    test('group text includes the friend and the club number on both platforms', () {
      final ios = referralSmsUri(['(555) 123-4567', '619-368-7141'], 'hi', platform: TargetPlatform.iOS).toString();
      expect(ios, 'sms:/open?addresses=5551234567,6193687141&body=hi');
      final android = referralSmsUri(
        ['(555) 123-4567', '619-368-7141'],
        'hi there',
        platform: TargetPlatform.android,
      ).toString();
      expect(android, 'smsto:5551234567;6193687141?body=hi%20there');
    });
  });
}
