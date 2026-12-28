import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import 'benefits.dart' show normalizeSearch;

/// One renderable piece of a website page (converted from the live site).
sealed class Block {
  const Block();

  static Block? fromJson(Map<String, dynamic> j) {
    switch (j['t']) {
      case 'h':
        return HeadingBlock(j['text'] as String, j['level'] as int);
      case 'text':
        return TextBlock(j['text'] as String, links: InlineLink.listFrom(j['links']));
      case 'eyebrow':
        return EyebrowBlock(j['text'] as String);
      case 'bullet':
        return BulletBlock(j['text'] as String, links: InlineLink.listFrom(j['links']));
      case 'link':
        return LinkBlock(j['text'] as String, j['url'] as String);
      case 'card':
        return CardBlock(
          title: j['title'] as String,
          badge: (j['badge'] as String?) ?? '',
          desc: (j['desc'] as String?) ?? '',
          url: j['url'] as String,
          cta: (j['cta'] as String?) ?? '',
          links: InlineLink.listFrom(j['links']),
        );
      case 'video':
        return VideoBlock(
          id: j['id'] as String,
          title: (j['title'] as String?) ?? '',
          source: (j['source'] as String?) ?? '',
        );
      case 'faq':
        return FaqBlock(j['q'] as String, j['a'] as String, links: InlineLink.listFrom(j['links']));
      case 'stat':
        return StatBlock(j['value'] as String, (j['label'] as String?) ?? '');
      case 'tool':
        return ToolBlock(
          asset: j['asset'] as String,
          title: j['title'] as String,
          desc: (j['desc'] as String?) ?? '',
          cta: (j['cta'] as String?) ?? '',
        );
      case 'table':
        return TableBlock.fromJson(j);
      case 'form':
        return FormBlock([for (final f in (j['fields'] as List)) FormFieldSpec.fromJson(f as Map<String, dynamic>)]);
    }
    return null;
  }
}

class HeadingBlock extends Block {
  const HeadingBlock(this.text, this.level);
  final String text;
  final int level;
}

/// A link inside a sentence: the words that are tappable and where they go.
class InlineLink {
  const InlineLink(this.text, this.url);
  final String text;
  final String url;

  static List<InlineLink> listFrom(Object? j) => [
    for (final l in (j as List? ?? const [])) InlineLink((l as Map)['text'] as String, l['url'] as String),
  ];
}

class TextBlock extends Block {
  const TextBlock(this.text, {this.links = const []});
  final String text;
  final List<InlineLink> links;
}

/// An interactive website tool bundled in assets/tools/ (see tool/content/web_tools.py).
class ToolBlock extends Block {
  const ToolBlock({required this.asset, required this.title, this.desc = '', this.cta = ''});
  final String asset;
  final String title;
  final String desc;
  final String cta;
}

class EyebrowBlock extends Block {
  const EyebrowBlock(this.text);
  final String text;
}

class BulletBlock extends Block {
  const BulletBlock(this.text, {this.links = const []});
  final String text;
  final List<InlineLink> links;
}

class LinkBlock extends Block {
  const LinkBlock(this.text, this.url);
  final String text;
  final String url;
}

class CardBlock extends Block {
  const CardBlock({
    required this.title,
    required this.badge,
    required this.desc,
    required this.url,
    required this.cta,
    this.links = const [],
  });
  final String title;
  final String badge;
  final String desc;
  final String url;
  final String cta;

  /// Links inside [desc], besides the card's own [url].
  final List<InlineLink> links;
}

class VideoBlock extends Block {
  const VideoBlock({required this.id, required this.title, required this.source});
  final String id;
  final String title;
  final String source;

  String get watchUrl => 'https://www.youtube.com/watch?v=$id';
  String get thumbnailUrl => 'https://img.youtube.com/vi/$id/hqdefault.jpg';
}

class FaqBlock extends Block {
  const FaqBlock(this.question, this.answer, {this.links = const []});
  final String question;
  final String answer;
  final List<InlineLink> links;
}

class StatBlock extends Block {
  const StatBlock(this.value, this.label);
  final String value;
  final String label;
}

/// One table cell; [url] is set when the cell links somewhere.
class TableCellData {
  const TableCellData(this.text, [this.url]);
  final String text;
  final String? url;

  factory TableCellData.fromJson(Object? j) =>
      j is Map ? TableCellData(j['text'] as String, j['url'] as String?) : TableCellData((j as String?) ?? '');
}

class TableBlock extends Block {
  const TableBlock({required this.head, required this.rows, this.caption = ''});
  final List<String> head;
  final List<List<TableCellData>> rows;
  final String caption;

  factory TableBlock.fromJson(Map<String, dynamic> j) => TableBlock(
    head: [for (final h in (j['head'] as List? ?? const [])) h as String],
    rows: [
      for (final r in j['rows'] as List) [for (final c in r as List) TableCellData.fromJson(c)],
    ],
    caption: (j['caption'] as String?) ?? '',
  );

  /// Short values in every column but the first (rates, amounts): shown as a grid.
  /// Otherwise each row becomes a small card, which reads better on a phone.
  bool get isNumeric => rows.every((r) => r.skip(1).every((c) => c.text.length <= 16));
}

class FormBlock extends Block {
  const FormBlock(this.fields);
  final List<FormFieldSpec> fields;
}

enum FormFieldKind { text, email, phone, longText, select, choice, file }

class FormFieldSpec {
  const FormFieldSpec({
    required this.name,
    required this.label,
    required this.kind,
    required this.required,
    this.options = const [],
    this.placeholder,
  });

  final String name;
  final String label;
  final FormFieldKind kind;
  final bool required;
  final List<String> options;
  final String? placeholder;

  factory FormFieldSpec.fromJson(Map<String, dynamic> j) {
    final type = j['type'] as String;
    final label = (j['label'] as String).replaceAll(RegExp(r'[:\s]+$'), '');
    final lower = label.toLowerCase();
    FormFieldKind kind;
    if (type == 'file') {
      kind = FormFieldKind.file;
    } else if (type == 'select') {
      kind = FormFieldKind.select;
    } else if (type == 'radio' || type == 'checkbox') {
      kind = FormFieldKind.choice;
    } else if (type == 'email') {
      kind = FormFieldKind.email;
    } else if (lower == 'phone') {
      kind = FormFieldKind.phone;
    } else if (lower.contains('comment') ||
        lower.contains('question') ||
        lower.contains('employers') ||
        lower.contains('skills') ||
        lower.contains('reason')) {
      kind = FormFieldKind.longText;
    } else {
      kind = FormFieldKind.text;
    }
    final options = [
      for (final o in (j['options'] as List? ?? const []))
        if (o != 'Select One') o as String,
    ];
    return FormFieldSpec(
      name: j['name'] as String,
      label: label,
      kind: kind,
      required: j['required'] as bool? ?? false,
      options: options,
      placeholder: j['placeholder'] as String?,
    );
  }
}

class SitePage {
  const SitePage({
    required this.slug,
    required this.title,
    required this.blocks,
    this.anchors = const {},
    this.sections = const [],
  });
  final String slug;
  final String title;
  final List<Block> blocks;

  /// Website section id → the heading it starts with, for `app://slug#id` links.
  final Map<String, String> anchors;

  /// The website's "jump to section" buttons: label and the heading it goes to.
  final List<({String label, String heading})> sections;

  Iterable<CardBlock> get cards => blocks.whereType<CardBlock>();
  FormBlock? get form => blocks.whereType<FormBlock>().firstOrNull;
}

/// A link-card result for global search.
class SearchHit {
  const SearchHit(this.page, this.card);
  final SitePage page;
  final CardBlock card;
}

class SiteContent {
  SiteContent(this.pages);

  final Map<String, SitePage> pages;

  static SiteContent? _instance;
  static SiteContent get instance => _instance!;
  static bool get isLoaded => _instance != null;

  static Future<SiteContent> load() async {
    if (_instance != null) return _instance!;
    final raw = await rootBundle.loadString('assets/content/site.json');
    _instance = await compute(parse, raw);
    return _instance!;
  }

  @visibleForTesting
  static void setInstance(SiteContent c) => _instance = c;

  static SiteContent parse(String raw) {
    final map = jsonDecode(raw) as Map<String, dynamic>;
    final pages = <String, SitePage>{};
    map.forEach((slug, v) {
      final m = v as Map<String, dynamic>;
      pages[slug] = SitePage(
        slug: slug,
        title: _tidyTitle(m['title'] as String? ?? slug),
        anchors: ((m['anchors'] as Map?) ?? const {}).cast<String, String>(),
        sections: [
          for (final s in (m['sections'] as List? ?? const []))
            (label: (s as Map)['text'] as String, heading: s['heading'] as String),
        ],
        blocks: [
          for (final b in (m['blocks'] as List))
            if (Block.fromJson(b as Map<String, dynamic>) case final Block block) block,
        ],
      );
    });
    return SiteContent(pages);
  }

  static String _tidyTitle(String t) => t.replaceAll(RegExp(r'\s+'), ' ').trim();

  SitePage? operator [](String slug) => pages[slug];

  /// Searches every resource card across the whole site.
  List<SearchHit> search(String query, {int limit = 80}) {
    final terms = normalizeSearch(query).split(RegExp(r'\s+')).where((t) => t.isNotEmpty).toList();
    if (terms.isEmpty) return const [];
    final hits = <SearchHit>[];
    final seen = <String>{};
    for (final page in pages.values) {
      for (final card in page.cards) {
        final hay = normalizeSearch('${card.title} ${card.badge} ${card.desc} ${page.title}');
        if (terms.every(hay.contains) && seen.add(card.url + card.title)) {
          hits.add(SearchHit(page, card));
          if (hits.length >= limit) return hits;
        }
      }
    }
    return hits;
  }
}
