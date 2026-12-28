import 'package:material_ui/material_ui.dart';

import '../data/catalog.dart';
import '../data/site_content.dart';
import '../ui/apple.dart';
import '../widgets/block_list.dart';
import '../widgets/common.dart';

/// Native rendering of any resource page from the website.
class ContentPageScreen extends StatefulWidget {
  const ContentPageScreen({super.key, required this.slug, this.anchor});
  final String slug;
  final String? anchor;

  @override
  State<ContentPageScreen> createState() => _ContentPageScreenState();
}

class _ContentPageScreenState extends State<ContentPageScreen> {
  final _anchorKey = GlobalKey();
  String _filter = '';
  late String? _anchor = widget.anchor;

  @override
  void initState() {
    super.initState();
    if (_anchor != null) _showAnchor();
  }

  void _showAnchor() => WidgetsBinding.instance.addPostFrameCallback((_) {
    final ctx = _anchorKey.currentContext;
    if (ctx != null) {
      Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 450), curve: Curves.easeOutCubic);
    }
  });

  void _jump(String heading) {
    setState(() => _anchor = heading);
    _showAnchor();
  }

  @override
  Widget build(BuildContext context) {
    final page = SiteContent.instance[widget.slug];
    final title = titleForSlug(widget.slug, page?.title ?? 'Resources');
    if (page == null) {
      return LargeTitleScaffold(
        title: title,
        slivers: const [SliverFillRemaining(child: Center(child: Text('This page is not available.')))],
      );
    }
    final count =
        page.cards.length + page.blocks.whereType<LinkBlock>().where((l) => l.url.startsWith('app://')).length;
    var blocks = page.blocks;
    if (_filter.isNotEmpty) {
      final terms = _filter.toLowerCase().split(RegExp(r'\s+'));
      blocks = [
        for (final b in blocks)
          if ((b is CardBlock && terms.every('${b.title} ${b.badge} ${b.desc}'.toLowerCase().contains)) ||
              (b is LinkBlock && terms.every(b.text.toLowerCase().contains)) ||
              (b is BulletBlock && terms.every(b.text.toLowerCase().contains)) ||
              (b is ToolBlock && terms.every('${b.title} ${b.desc}'.toLowerCase().contains)) ||
              (b is FaqBlock && terms.every('${b.question} ${b.answer}'.toLowerCase().contains)))
            b,
      ];
    }
    final subtitle = page.title.isNotEmpty && page.title != title ? page.title : null;
    return LargeTitleScaffold(
      title: title,
      slivers: [
        if (subtitle != null)
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(kGutter + 4, 0, kGutter, 8),
              child: Text(subtitle, style: context.t.titleLarge?.copyWith(color: context.c.secondaryLabel)),
            ),
          ),
        if (count >= 12)
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(kGutter, 4, kGutter, 14),
              child: AppleSearchField(
                placeholder: 'Search $count resources',
                onChanged: (v) => setState(() => _filter = v.trim()),
              ),
            ),
          ),
        if (page.sections.length >= 3 && _filter.isEmpty)
          SliverToBoxAdapter(
            child: _SectionButtons(sections: page.sections, onTap: _jump),
          ),
        SliverToBoxAdapter(
          child: BlockList(page: page, blocks: blocks, anchor: _anchor, anchorKey: _anchorKey),
        ),
        if (_filter.isNotEmpty && blocks.isEmpty)
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(40),
              child: Text(
                'No Results',
                textAlign: TextAlign.center,
                style: context.t.titleLarge?.copyWith(color: context.c.secondaryLabel),
              ),
            ),
          ),
        const SliverToBoxAdapter(child: OrgFooter()),
      ],
    );
  }
}

/// The website's "jump to section" buttons, as one row that scrolls sideways.
class _SectionButtons extends StatelessWidget {
  const _SectionButtons({required this.sections, required this.onTap});
  final List<({String label, String heading})> sections;
  final ValueChanged<String> onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        padding: kPage,
        child: Row(
          children: [
            for (final (i, s) in sections.indexed)
              Padding(
                padding: EdgeInsets.only(left: i == 0 ? 0 : 8),
                child: Semantics(
                  button: true,
                  hint: 'Jumps to this section',
                  child: Material(
                    color: c.card,
                    shape: StadiumBorder(side: BorderSide(color: c.separator)),
                    clipBehavior: Clip.antiAlias,
                    child: InkWell(
                      onTap: () => onTap(s.heading),
                      child: Container(
                        constraints: const BoxConstraints(minHeight: 44),
                        alignment: Alignment.center,
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        child: Text(
                          s.label,
                          style: context.t.labelLarge?.copyWith(color: c.tint, fontWeight: FontWeight.w600),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
