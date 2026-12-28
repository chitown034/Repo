import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';

import 'apple.dart';

/// Full-screen searchable list for long choices (such as every BAH area). Returns the chosen index.
Future<int?> showSearchPicker(
  BuildContext context, {
  required String title,
  required List<String> options,
  required int selected,
  String placeholder = 'Search',
}) => Navigator.of(context).push<int>(
  CupertinoPageRoute(
    fullscreenDialog: true,
    builder: (_) => _SearchPicker(title: title, options: options, selected: selected, placeholder: placeholder),
  ),
);

class _SearchPicker extends StatefulWidget {
  const _SearchPicker({required this.title, required this.options, required this.selected, required this.placeholder});
  final String title;
  final List<String> options;
  final int selected;
  final String placeholder;

  @override
  State<_SearchPicker> createState() => _SearchPickerState();
}

class _SearchPickerState extends State<_SearchPicker> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final terms = _query.toLowerCase().split(RegExp(r'[\s,]+')).where((t) => t.isNotEmpty).toList();
    final shown = [
      // The current choice comes first until the user searches.
      if (terms.isEmpty && widget.selected >= 0) widget.selected,
      for (var i = 0; i < widget.options.length; i++)
        if (terms.isEmpty ? i != widget.selected : terms.every(widget.options[i].toLowerCase().contains)) i,
    ];
    return Scaffold(
      backgroundColor: c.bg,
      appBar: appleBar(context, widget.title),
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(kGutter, 8, kGutter, 10),
              child: AppleSearchField(
                placeholder: widget.placeholder,
                autofocus: true,
                onChanged: (v) => setState(() => _query = v.trim()),
              ),
            ),
            Expanded(
              child: shown.isEmpty
                  ? Center(
                      child: Text('No Results', style: context.t.titleLarge?.copyWith(color: c.secondaryLabel)),
                    )
                  : ListView.builder(
                      keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
                      itemCount: shown.length,
                      itemBuilder: (context, n) {
                        final i = shown[n];
                        return AppleRow(
                          title: widget.options[i],
                          accessory: RowAccessory.none,
                          trailing: i == widget.selected
                              ? Icon(CupertinoIcons.checkmark_alt, color: c.tint, size: 20)
                              : null,
                          onTap: () => Navigator.of(context).pop(i),
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
