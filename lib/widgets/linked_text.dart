import 'package:flutter/gestures.dart';
import 'package:material_ui/material_ui.dart';

import '../data/site_content.dart';
import '../services/links.dart';
import '../ui/apple.dart';

/// Text whose [links] are tappable where they appear in the sentence. A line that follows a blank
/// line is a sub-heading (see `answer()` in tool/content/convert.py) and is shown in bold.
class LinkedText extends StatefulWidget {
  const LinkedText(this.text, {super.key, this.links = const [], this.style});
  final String text;
  final List<InlineLink> links;
  final TextStyle? style;

  @override
  State<LinkedText> createState() => _LinkedTextState();
}

class _LinkedTextState extends State<LinkedText> {
  static final _subheading = RegExp(r'(?<=\n\n)[^\n]+(?=\n)');

  final _taps = <TapGestureRecognizer>[];

  void _clear() {
    for (final r in _taps) {
      r.dispose();
    }
    _taps.clear();
  }

  @override
  void dispose() {
    _clear();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    _clear();
    final heading = TextStyle(color: context.c.label, fontWeight: FontWeight.w600);
    final link = TextStyle(
      color: context.c.tint,
      fontWeight: FontWeight.w600,
      decoration: TextDecoration.underline,
      decorationColor: context.c.tint.withValues(alpha: 0.35),
    );
    final spans = <InlineSpan>[];
    void plain(String s) => s.splitMapJoin(
      _subheading,
      onMatch: (m) {
        spans.add(TextSpan(text: m[0], style: heading));
        return '';
      },
      onNonMatch: (t) {
        if (t.isNotEmpty) spans.add(TextSpan(text: t));
        return '';
      },
    );
    var at = 0;
    for (final l in widget.links) {
      final i = widget.text.indexOf(l.text, at);
      if (i < 0) continue;
      if (i > at) plain(widget.text.substring(at, i));
      final tap = TapGestureRecognizer()..onTap = () => openLink(context, l.url);
      _taps.add(tap);
      spans.add(TextSpan(text: l.text, style: link, recognizer: tap));
      at = i + l.text.length;
    }
    if (at < widget.text.length) plain(widget.text.substring(at));
    return Text.rich(TextSpan(children: spans), style: widget.style);
  }
}
