import 'package:cupertino_ui/cupertino_ui.dart';

import '../data/site_content.dart';
import '../services/links.dart';
import '../ui/apple.dart';

/// A website table, laid out for a phone.
///
/// Rates and amounts show as a grid that scrolls sideways when it is wider than the screen.
/// Tables of longer text show each row as a grouped card: the first column is the title and
/// the other columns are labeled lines under it.
class DataTableView extends StatelessWidget {
  const DataTableView({super.key, required this.table, this.highlightRow});
  final TableBlock table;

  /// Row index to tint, such as the pay grade a calculator is showing.
  final int? highlightRow;

  @override
  Widget build(BuildContext context) =>
      table.isNumeric ? _Grid(table: table, highlightRow: highlightRow) : _Stacked(table: table);
}

class _Grid extends StatelessWidget {
  const _Grid({required this.table, this.highlightRow});
  final TableBlock table;
  final int? highlightRow;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final t = context.t;
    const figures = [FontFeature.tabularFigures()];
    Widget cellText(String s, {bool head = false, bool first = false, bool end = false}) => Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      child: Text(
        s,
        textAlign: end ? TextAlign.end : TextAlign.start,
        softWrap: false,
        style: (head ? t.labelMedium?.copyWith(color: c.secondaryLabel) : t.bodyMedium)?.copyWith(
          fontWeight: first && !head ? FontWeight.w600 : null,
          fontFeatures: figures,
        ),
      ),
    );
    final cols = [table.head.length, for (final r in table.rows) r.length].reduce((a, b) => a > b ? a : b);
    final rows = <TableRow>[
      if (table.head.isNotEmpty)
        TableRow(
          decoration: BoxDecoration(
            border: Border(bottom: BorderSide(color: c.separator, width: 0.5)),
          ),
          children: [
            for (var i = 0; i < cols; i++) cellText(i < table.head.length ? table.head[i] : '', head: true, end: i > 0),
          ],
        ),
      for (var r = 0; r < table.rows.length; r++)
        TableRow(
          decoration: BoxDecoration(
            color: r == highlightRow ? c.tint.withValues(alpha: 0.12) : null,
            border: r == table.rows.length - 1 ? null : Border(bottom: BorderSide(color: c.separator, width: 0.5)),
          ),
          children: [
            for (var i = 0; i < cols; i++)
              _linked(
                context,
                i < table.rows[r].length ? table.rows[r][i] : const TableCellData(''),
                (s) => cellText(s, first: i == 0, end: i > 0),
              ),
          ],
        ),
    ];
    return Padding(
      padding: const EdgeInsets.fromLTRB(kGutter, 0, kGutter, 22),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (table.caption.isNotEmpty)
            Padding(padding: const EdgeInsets.fromLTRB(16, 0, 16, 7), child: Caption(table.caption)),
          ClipRSuperellipse(
            borderRadius: BorderRadius.circular(14),
            child: ColoredBox(
              color: c.card,
              child: LayoutBuilder(
                builder: (context, box) => SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minWidth: box.maxWidth),
                    child: Table(
                      defaultColumnWidth: const IntrinsicColumnWidth(),
                      defaultVerticalAlignment: TableCellVerticalAlignment.middle,
                      children: rows,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _Stacked extends StatelessWidget {
  const _Stacked({required this.table});
  final TableBlock table;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final t = context.t;
    return InsetSection(
      header: table.caption.isEmpty ? null : table.caption,
      dividerIndent: 16,
      children: [
        for (final row in table.rows)
          _linked(
            context,
            row.isEmpty ? const TableCellData('') : row.first,
            (title) => Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(child: Text(title, style: t.titleSmall)),
                      if (row.isNotEmpty && row.first.url != null)
                        Icon(CupertinoIcons.chevron_forward, size: 15, color: c.tertiaryLabel),
                    ],
                  ),
                  for (var i = 1; i < row.length; i++)
                    if (row[i].text.isNotEmpty)
                      Padding(
                        padding: const EdgeInsets.only(top: 4),
                        child: Text.rich(
                          TextSpan(
                            children: [
                              if (i < table.head.length && table.head[i].isNotEmpty)
                                TextSpan(
                                  text: '${table.head[i]}: ',
                                  style: TextStyle(color: c.secondaryLabel, fontWeight: FontWeight.w600),
                                ),
                              TextSpan(text: row[i].text),
                            ],
                          ),
                          style: t.bodyMedium?.copyWith(height: 1.35),
                        ),
                      ),
                ],
              ),
            ),
          ),
      ],
    );
  }
}

/// Makes a cell tappable when it carries a link.
Widget _linked(BuildContext context, TableCellData cell, Widget Function(String) build) {
  final child = build(cell.text);
  final url = cell.url;
  if (url == null) return child;
  return GestureDetector(behavior: HitTestBehavior.opaque, onTap: () => openLink(context, url), child: child);
}
