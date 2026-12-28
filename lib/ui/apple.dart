import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

/// Design system modeled on Apple's Human Interface Guidelines:
/// grouped backgrounds, inset-grouped lists, SF-style type scale,
/// continuous-corner (superellipse) shapes, and quiet press highlights.

// ───────────────────────────── Color ─────────────────────────────

class AppPalette {
  const AppPalette._({
    required this.dark,
    required this.bg,
    required this.card,
    required this.cardRaised,
    required this.fill,
    required this.label,
    required this.secondaryLabel,
    required this.tertiaryLabel,
    required this.separator,
    required this.tint,
    required this.tintFill,
    required this.red,
    required this.gold,
    required this.green,
  });

  final bool dark;

  /// systemGroupedBackground
  final Color bg;

  /// secondarySystemGroupedBackground
  final Color card;

  /// tertiarySystemGroupedBackground
  final Color cardRaised;

  /// tertiarySystemFill — search fields, chips, press highlight.
  final Color fill;
  final Color label;
  final Color secondaryLabel;
  final Color tertiaryLabel;
  final Color separator;

  /// Brand navy, tuned for legibility as an iOS tint color.
  final Color tint;

  /// Background for filled buttons and selected chips that carry white text
  /// (the dark-mode [tint] is too light for white text to stay readable).
  final Color tintFill;
  final Color red;
  final Color gold;
  final Color green;

  // Luxury palette: warm ivory, deep navy ink, champagne gold accents.
  static const light = AppPalette._(
    dark: false,
    bg: Color(0xFFF6F3EE),
    card: Color(0xFFFFFFFF),
    cardRaised: Color(0xFFF1ECE3),
    fill: Color(0x14243042),
    label: Color(0xFF0E1624),
    secondaryLabel: Color(0xA3283344),
    tertiaryLabel: Color(0x57283344),
    separator: Color(0x2E283344),
    tint: Color(0xFF14284B),
    tintFill: Color(0xFF14284B),
    red: Color(0xFFB3262F),
    gold: Color(0xFF8A6A30),
    green: Color(0xFF2E7A4E),
  );

  static const darkPalette = AppPalette._(
    dark: true,
    bg: Color(0xFF07090D),
    card: Color(0xFF12161D),
    cardRaised: Color(0xFF1B2029),
    fill: Color(0x2EA9B4C6),
    label: Color(0xFFF5F1E8),
    secondaryLabel: Color(0x99F5F1E8),
    tertiaryLabel: Color(0x52F5F1E8),
    separator: Color(0x33F5F1E8),
    tint: Color(0xFFD7BC85),
    tintFill: Color(0xFFD7BC85),
    red: Color(0xFFE5656F),
    gold: Color(0xFFD7BC85),
    green: Color(0xFF63C08A),
  );

  /// Text and icons drawn on top of [tint] (ivory on navy, ink on champagne).
  Color get onTint => dark ? const Color(0xFF0E1624) : const Color(0xFFFDFBF7);

  static AppPalette of(BuildContext context) => Theme.of(context).brightness == Brightness.dark ? darkPalette : light;
}

extension AppleContext on BuildContext {
  AppPalette get c => AppPalette.of(this);
  TextTheme get t => Theme.of(this).textTheme;
}

/// Settings-app style icon badge colors.
class Hue {
  Hue._();
  static const blue = Color(0xFF0A84FF);
  static const navy = Color(0xFF1D4F91);
  static const red = Color(0xFFFF3B30);
  static const orange = Color(0xFFFF9500);
  static const yellow = Color(0xFFFFCC00);
  static const green = Color(0xFF34C759);
  static const teal = Color(0xFF30B0C7);
  static const indigo = Color(0xFF5856D6);
  static const purple = Color(0xFFAF52DE);
  static const pink = Color(0xFFFF2D55);
  static const brown = Color(0xFFA2845E);
  static const gray = Color(0xFF8E8E93);
}

/// Signature surfaces: midnight navy and champagne gold.
class Gradients {
  Gradients._();
  static const navy = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF1C2E4D), Color(0xFF0F1B30), Color(0xFF080E1A)],
  );
  static const midnight = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFF0B1528), Color(0xFF07101F)],
  );
  static const gold = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFE9D3A4), Color(0xFFC9A766), Color(0xFFB08C4C)],
  );
  static const red = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFC7414A), Color(0xFF9E1F29)],
  );
}

/// Fixed luxury tones used on dark (navy) surfaces in both modes.
class Lux {
  Lux._();
  static const champagne = Color(0xFFDCC293);
  static const ivory = Color(0xFFF5F1E8);
  static const ink = Color(0xFF0E1624);
  static const navy = Color(0xFF14284B);
  static const hairline = Color(0x33DCC293);
  static const serif = 'DMSerifDisplay';
}

// ───────────────────────────── Shape ─────────────────────────────

ShapeBorder squircle(double r) => RoundedSuperellipseBorder(borderRadius: BorderRadius.circular(r));

Decoration cardDecoration(BuildContext context, {double radius = 22, Color? color, Gradient? gradient}) {
  final c = context.c;
  final onDark = gradient != null;
  return ShapeDecoration(
    shape: RoundedSuperellipseBorder(
      borderRadius: BorderRadius.circular(radius),
      side: BorderSide(
        color: onDark ? Lux.hairline : (c.dark ? const Color(0x1FF5F1E8) : const Color(0x0F0E1624)),
        width: onDark ? 0.8 : 0.6,
      ),
    ),
    color: gradient == null ? (color ?? c.card) : null,
    gradient: gradient,
    shadows: c.dark
        ? null
        : const [
            BoxShadow(color: Color(0x0A0E1624), blurRadius: 2, offset: Offset(0, 1)),
            BoxShadow(color: Color(0x0F0E1624), blurRadius: 28, offset: Offset(0, 12), spreadRadius: -6),
          ],
  );
}

const kGutter = 18.0;
const kPage = EdgeInsets.symmetric(horizontal: kGutter);

// ───────────────────────────── Navigation ─────────────────────────────

Route<T> appleRoute<T>(Widget page, {String? title}) => CupertinoPageRoute<T>(builder: (_) => page, title: title);

/// A screen with an iOS large title that collapses into a blurred bar.
class LargeTitleScaffold extends StatelessWidget {
  const LargeTitleScaffold({
    super.key,
    required this.title,
    required this.slivers,
    this.trailing,
    this.bottomBar,
    this.floating,
    this.controller,
  });

  final String title;
  final List<Widget> slivers;
  final Widget? trailing;
  final Widget? bottomBar;
  final Widget? floating;
  final ScrollController? controller;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Scaffold(
      backgroundColor: c.bg,
      bottomNavigationBar: bottomBar,
      floatingActionButton: floating,
      floatingActionButtonLocation: FloatingActionButtonLocation.centerFloat,
      body: CustomScrollView(
        controller: controller,
        // Dragging the page closes the keyboard (the iPhone number pad has no Done key).
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        slivers: [
          CupertinoSliverNavigationBar(
            largeTitle: FittedBox(
              fit: BoxFit.scaleDown,
              alignment: Alignment.centerLeft,
              child: Text(title, maxLines: 1),
            ),
            middle: Text(title),
            alwaysShowMiddle: false,
            automaticallyImplyTitle: false,
            trailing: trailing,
            backgroundColor: c.bg.withValues(alpha: 0.86),
            border: Border(bottom: BorderSide(color: c.separator, width: 0)),
          ),
          ...slivers,
          SliverToBoxAdapter(child: SizedBox(height: 32 + MediaQuery.paddingOf(context).bottom)),
        ],
      ),
    );
  }
}

/// Standard (small title) iOS navigation bar for detail screens.
PreferredSizeWidget appleBar(BuildContext context, String title, {Widget? trailing}) => CupertinoNavigationBar(
  middle: Text(title, overflow: TextOverflow.ellipsis),
  trailing: trailing,
  automaticallyImplyMiddle: false,
  backgroundColor: context.c.bg.withValues(alpha: 0.86),
  border: Border(bottom: BorderSide(color: context.c.separator, width: 0)),
);

/// Icon button sized and tinted like a navigation bar item.
class BarButton extends StatelessWidget {
  const BarButton({super.key, required this.icon, required this.onPressed, this.tooltip, this.color});
  final IconData icon;
  final VoidCallback onPressed;
  final String? tooltip;
  final Color? color;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    label: tooltip,
    child: CupertinoButton(
      padding: const EdgeInsets.symmetric(horizontal: 6),
      minimumSize: const Size(36, 36),
      onPressed: onPressed,
      child: Icon(icon, size: 24, color: color ?? context.c.tint),
    ),
  );
}

// ───────────────────────────── Type helpers ─────────────────────────────

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.title, {super.key, this.subtitle, this.action, this.onAction, this.top = 28});
  final String title;
  final String? subtitle;
  final String? action;
  final VoidCallback? onAction;
  final double top;

  @override
  Widget build(BuildContext context) => Padding(
    padding: EdgeInsets.fromLTRB(kGutter + 4, top, kGutter, 10),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.baseline,
          textBaseline: TextBaseline.alphabetic,
          children: [
            Expanded(child: Text(title, style: context.t.headlineSmall)),
            if (action != null)
              CupertinoButton(
                padding: EdgeInsets.zero,
                minimumSize: const Size(0, 0),
                onPressed: onAction,
                child: Text(action!, style: context.t.bodyLarge?.copyWith(color: context.c.tint)),
              ),
          ],
        ),
        if (subtitle != null) ...[
          const SizedBox(height: 4),
          Text(subtitle!, style: context.t.bodyMedium?.copyWith(color: context.c.secondaryLabel)),
        ],
      ],
    ),
  );
}

class Caption extends StatelessWidget {
  const Caption(this.text, {super.key, this.color});
  final String text;
  final Color? color;

  @override
  Widget build(BuildContext context) => Text(
    text.toUpperCase(),
    style: context.t.labelSmall?.copyWith(
      color: color ?? context.c.secondaryLabel,
      fontSize: 11.5,
      letterSpacing: 1.4,
      fontWeight: FontWeight.w600,
    ),
  );
}

// ───────────────────────────── Lists ─────────────────────────────

/// iOS inset-grouped list section.
class InsetSection extends StatelessWidget {
  const InsetSection({
    super.key,
    required this.children,
    this.header,
    this.footer,
    this.dividerIndent = 62,
    this.margin = const EdgeInsets.fromLTRB(kGutter, 0, kGutter, 26),
  });

  final List<Widget> children;
  final String? header;
  final String? footer;
  final double dividerIndent;
  final EdgeInsets margin;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Padding(
      padding: margin,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (header != null) Padding(padding: const EdgeInsets.fromLTRB(18, 0, 16, 9), child: Caption(header!)),
          DecoratedBox(
            decoration: cardDecoration(context, radius: 18),
            child: ClipRSuperellipse(
              borderRadius: BorderRadius.circular(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  for (var i = 0; i < children.length; i++) ...[
                    if (i > 0)
                      Padding(
                        padding: EdgeInsets.only(left: dividerIndent),
                        child: Container(height: 0.5, color: c.separator),
                      ),
                    children[i],
                  ],
                ],
              ),
            ),
          ),
          if (footer != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 7, 16, 0),
              child: Text(footer!, style: context.t.bodySmall?.copyWith(color: c.secondaryLabel)),
            ),
        ],
      ),
    );
  }
}

/// Rounded-square icon. Every badge shares one signature look (midnight navy with a
/// champagne glyph) so lists read as a single, quiet system; red stays red for urgent help.
class IconBadge extends StatelessWidget {
  const IconBadge(this.icon, {super.key, this.color = Hue.navy, this.size = 32});
  final IconData icon;
  final Color color;
  final double size;

  @override
  Widget build(BuildContext context) {
    final urgent = color == Hue.red;
    final dark = context.c.dark;
    return Container(
      width: size,
      height: size,
      decoration: ShapeDecoration(
        gradient: urgent
            ? Gradients.red
            : LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: dark
                    ? const [Color(0xFF253247), Color(0xFF172133)]
                    : const [Color(0xFF1E3358), Color(0xFF0F1D35)],
              ),
        shape: RoundedSuperellipseBorder(
          borderRadius: BorderRadius.circular(size * 0.28),
          side: BorderSide(color: urgent ? Colors.transparent : Lux.hairline, width: 0.6),
        ),
      ),
      child: Icon(icon, color: urgent ? Lux.ivory : Lux.champagne, size: size * 0.54),
    );
  }
}

/// Trailing accessory for rows.
enum RowAccessory { chevron, external, none }

/// A list row: optional badge, title, subtitle, value, and accessory.
class AppleRow extends StatelessWidget {
  const AppleRow({
    super.key,
    required this.title,
    this.subtitle,
    this.icon,
    this.iconColor = Hue.navy,
    this.leading,
    this.value,
    this.trailing,
    this.onTap,
    this.accessory = RowAccessory.chevron,
    this.subtitleLines = 2,
    this.subtitleWidget,
    this.titleColor,
    this.overline,
  });

  final String title;
  final String? subtitle;
  final String? overline;
  final IconData? icon;
  final Color iconColor;
  final Widget? leading;
  final String? value;
  final Widget? trailing;
  final VoidCallback? onTap;
  final RowAccessory accessory;
  final int subtitleLines;

  /// Replaces [subtitle] when it needs more than plain text, such as links.
  final Widget? subtitleWidget;
  final Color? titleColor;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final lead = leading ?? (icon != null ? IconBadge(icon!, color: iconColor) : null);
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 52),
          child: Padding(
            padding: EdgeInsets.fromLTRB(16, subtitle == null ? 13 : 12, 14, subtitle == null ? 13 : 12),
            child: Row(
              children: [
                if (lead != null) ...[lead, const SizedBox(width: 14)],
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      if (overline != null && overline!.isNotEmpty) ...[
                        Text(
                          overline!.toUpperCase(),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: context.t.labelSmall?.copyWith(
                            color: c.gold,
                            fontSize: 11,
                            letterSpacing: 1.1,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: 3),
                      ],
                      Text(title, style: context.t.bodyLarge?.copyWith(color: titleColor ?? c.label)),
                      if (subtitle != null && subtitle!.isNotEmpty) ...[
                        const SizedBox(height: 2),
                        subtitleWidget ??
                            Text(
                              subtitle!,
                              maxLines: subtitleLines,
                              overflow: TextOverflow.ellipsis,
                              style: context.t.bodyMedium?.copyWith(color: c.secondaryLabel),
                            ),
                      ],
                    ],
                  ),
                ),
                if (value != null) ...[
                  const SizedBox(width: 8),
                  // Natural width, so a short value sits against the trailing edge.
                  ConstrainedBox(
                    constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).width * 0.45),
                    child: Text(
                      value!,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      textAlign: TextAlign.end,
                      style: context.t.bodyLarge?.copyWith(color: c.secondaryLabel),
                    ),
                  ),
                ],
                ?trailing,
                if (accessory != RowAccessory.none && trailing == null) ...[
                  const SizedBox(width: 8),
                  Icon(
                    accessory == RowAccessory.chevron ? CupertinoIcons.chevron_forward : CupertinoIcons.arrow_up_right,
                    size: accessory == RowAccessory.chevron ? 16 : 15,
                    color: c.tertiaryLabel,
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Expandable row for FAQs and long sections (iOS disclosure style).
class DisclosureRow extends StatefulWidget {
  const DisclosureRow({super.key, required this.title, required this.body, this.initiallyOpen = false, this.content});
  final String title;
  final String body;

  /// Replaces [body] when it needs more than plain text, such as links.
  final Widget? content;
  final bool initiallyOpen;

  @override
  State<DisclosureRow> createState() => _DisclosureRowState();
}

class _DisclosureRowState extends State<DisclosureRow> {
  late bool _open = widget.initiallyOpen;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: () => setState(() => _open = !_open),
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 14, 12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(widget.title, style: context.t.bodyLarge?.copyWith(fontWeight: FontWeight.w600)),
                  ),
                  const SizedBox(width: 8),
                  AnimatedRotation(
                    turns: _open ? 0.25 : 0,
                    duration: const Duration(milliseconds: 200),
                    child: Icon(CupertinoIcons.chevron_forward, size: 16, color: c.tertiaryLabel),
                  ),
                ],
              ),
              AnimatedCrossFade(
                firstChild: const SizedBox(width: double.infinity),
                secondChild: Padding(
                  padding: const EdgeInsets.only(top: 8),
                  child:
                      widget.content ??
                      SelectableText(
                        widget.body,
                        style: context.t.bodyMedium?.copyWith(color: c.secondaryLabel, height: 1.45),
                      ),
                ),
                crossFadeState: _open ? CrossFadeState.showSecond : CrossFadeState.showFirst,
                duration: const Duration(milliseconds: 200),
                sizeCurve: Curves.easeOutCubic,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ───────────────────────────── Cards & buttons ─────────────────────────────

class AppleCard extends StatelessWidget {
  const AppleCard({
    super.key,
    required this.child,
    this.onTap,
    this.padding = const EdgeInsets.all(16),
    this.radius = 20,
    this.color,
    this.gradient,
  });

  final Widget child;
  final VoidCallback? onTap;
  final EdgeInsets padding;
  final double radius;
  final Color? color;
  final Gradient? gradient;

  @override
  Widget build(BuildContext context) {
    final body = Padding(padding: padding, child: child);
    return DecoratedBox(
      decoration: cardDecoration(context, radius: radius, color: color, gradient: gradient),
      child: onTap == null
          ? body
          : Material(
              color: Colors.transparent,
              shape: squircle(radius),
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                onTap: onTap,
                hoverColor: Colors.transparent,
                highlightColor: context.c.label.withValues(alpha: 0.05),
                child: body,
              ),
            ),
    );
  }
}

enum ButtonStyleKind { filled, tinted, gray, white, red, gold, ghost }

/// Large iOS button (50pt, 17pt semibold, continuous corners).
class AppleButton extends StatelessWidget {
  const AppleButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.kind = ButtonStyleKind.filled,
    this.expand = true,
    this.height = 52,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final ButtonStyleKind kind;
  final bool expand;
  final double height;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final (Color bg, Color fg) = switch (kind) {
      ButtonStyleKind.filled => (c.tintFill, c.onTint),
      ButtonStyleKind.tinted => (c.tint.withValues(alpha: c.dark ? 0.16 : 0.08), c.tint),
      ButtonStyleKind.gray => (c.fill, c.label),
      ButtonStyleKind.white => (Lux.ivory, Lux.ink),
      ButtonStyleKind.red => (c.red, Colors.white),
      ButtonStyleKind.gold => (Lux.champagne, Lux.ink),
      ButtonStyleKind.ghost => (Colors.transparent, Lux.champagne),
    };
    final gradient = kind == ButtonStyleKind.gold ? Gradients.gold : null;
    final content = Row(
      mainAxisSize: expand ? MainAxisSize.max : MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        if (icon != null) ...[Icon(icon, size: 19, color: fg), const SizedBox(width: 7)],
        // Like iOS buttons, long labels shrink a little to fit instead of being cut off.
        Flexible(
          child: FittedBox(
            fit: BoxFit.scaleDown,
            child: Text(label, maxLines: 1, style: context.t.labelLarge?.copyWith(color: fg, letterSpacing: -0.1)),
          ),
        ),
      ],
    );
    return Opacity(
      opacity: onPressed == null ? 0.4 : 1,
      child: Material(
        color: gradient == null ? bg : Colors.transparent,
        shape: RoundedSuperellipseBorder(
          borderRadius: BorderRadius.circular(16),
          side: kind == ButtonStyleKind.ghost
              ? const BorderSide(color: Color(0x66DCC293), width: 0.8)
              : BorderSide.none,
        ),
        clipBehavior: Clip.antiAlias,
        child: Ink(
          decoration: gradient == null ? null : BoxDecoration(gradient: gradient),
          child: InkWell(
            onTap: onPressed == null
                ? null
                : () {
                    HapticFeedback.selectionClick();
                    onPressed!();
                  },
            highlightColor: fg.withValues(alpha: 0.12),
            child: SizedBox(
              height: height,
              child: Padding(padding: const EdgeInsets.symmetric(horizontal: 18), child: content),
            ),
          ),
        ),
      ),
    );
  }
}

/// Capsule filter chip.
class Pill extends StatelessWidget {
  const Pill({super.key, required this.label, required this.selected, required this.onTap, this.icon});
  final String label;
  final bool selected;
  final VoidCallback onTap;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final fg = selected ? c.onTint : c.label;
    return Material(
      color: selected ? c.tintFill : c.card,
      shape: StadiumBorder(side: BorderSide(color: selected ? Colors.transparent : c.separator, width: 0.6)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () {
          HapticFeedback.selectionClick();
          onTap();
        },
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 8),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (icon != null) ...[Icon(icon, size: 15, color: selected ? fg : c.tint), const SizedBox(width: 5)],
              Text(label, style: context.t.labelMedium?.copyWith(color: fg)),
            ],
          ),
        ),
      ),
    );
  }
}

/// Small rounded tag.
class Tag extends StatelessWidget {
  const Tag(this.text, {super.key, this.color});
  final String text;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final col = color ?? context.c.tint;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2.5),
      decoration: ShapeDecoration(
        color: col.withValues(alpha: context.c.dark ? 0.24 : 0.12),
        shape: squircle(6),
      ),
      child: Text(
        text,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: context.t.labelSmall?.copyWith(color: col, fontWeight: FontWeight.w600),
      ),
    );
  }
}

/// Round action button with label beneath (Contacts / Phone app style).
class CircleAction extends StatelessWidget {
  const CircleAction({super.key, required this.icon, required this.label, required this.onTap});
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Expanded(
      child: Material(
        color: c.card,
        shape: RoundedSuperellipseBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(color: c.separator, width: 0.5),
        ),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 10),
            child: Column(
              children: [
                Icon(icon, color: c.tint, size: 23),
                const SizedBox(height: 4),
                Text(
                  label,
                  style: context.t.labelSmall?.copyWith(color: c.tint, fontWeight: FontWeight.w600),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

// ───────────────────────────── Inputs ─────────────────────────────

class AppleSearchField extends StatelessWidget {
  const AppleSearchField({
    super.key,
    required this.placeholder,
    this.onChanged,
    this.onTap,
    this.controller,
    this.autofocus = false,
    this.readOnly = false,
  });

  final String placeholder;
  final ValueChanged<String>? onChanged;
  final VoidCallback? onTap;
  final TextEditingController? controller;
  final bool autofocus;
  final bool readOnly;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final field = CupertinoSearchTextField(
      controller: controller,
      placeholder: placeholder,
      onChanged: onChanged,
      autofocus: autofocus,
      enabled: !readOnly,
      backgroundColor: c.fill,
      borderRadius: BorderRadius.circular(11),
      style: context.t.bodyLarge,
      placeholderStyle: context.t.bodyLarge?.copyWith(color: c.secondaryLabel),
      itemColor: c.secondaryLabel,
    );
    if (onTap == null) return field;
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onTap,
      child: AbsorbPointer(child: field),
    );
  }
}

class AppleSegmented<T extends Object> extends StatelessWidget {
  const AppleSegmented({super.key, required this.value, required this.segments, required this.onChanged});

  /// The selected key, or null for none yet.
  final T? value;
  final Map<T, String> segments;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: double.infinity,
    child: CupertinoSlidingSegmentedControl<T>(
      groupValue: value,
      backgroundColor: context.c.fill,
      thumbColor: context.c.dark ? const Color(0xFF636366) : Colors.white,
      children: {
        for (final e in segments.entries)
          e.key: Padding(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(e.value, maxLines: 1, style: context.t.labelMedium?.copyWith(color: context.c.label)),
            ),
          ),
      },
      onValueChanged: (v) {
        if (v != null) onChanged(v);
      },
    ),
  );
}

/// iOS wheel picker presented from the bottom. Returns the chosen index.
Future<int?> showApplePicker(
  BuildContext context, {
  required String title,
  required List<String> options,
  int initial = 0,
}) {
  var selected = initial.clamp(0, options.isEmpty ? 0 : options.length - 1);
  return showCupertinoModalPopup<int>(
    context: context,
    builder: (ctx) {
      final c = AppPalette.of(context);
      // Rows grow with the user's text size so large text isn't clipped.
      final extent = MediaQuery.textScalerOf(ctx).scale(36).clamp(36.0, 72.0);
      return Container(
        height: 46 + extent * 6 + MediaQuery.paddingOf(ctx).bottom,
        color: c.card,
        child: SafeArea(
          top: false,
          child: Column(
            children: [
              Container(
                height: 46,
                decoration: BoxDecoration(
                  border: Border(bottom: BorderSide(color: c.separator, width: 0.5)),
                ),
                child: Row(
                  children: [
                    CupertinoButton(child: const Text('Cancel'), onPressed: () => Navigator.pop(ctx)),
                    Expanded(
                      child: Text(
                        title,
                        textAlign: TextAlign.center,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.titleSmall,
                      ),
                    ),
                    CupertinoButton(
                      child: const Text('Done', style: TextStyle(fontWeight: FontWeight.w600)),
                      onPressed: () => Navigator.pop(ctx, selected),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: CupertinoPicker(
                  itemExtent: extent,
                  scrollController: FixedExtentScrollController(initialItem: selected),
                  onSelectedItemChanged: (i) => selected = i,
                  children: [
                    for (final o in options)
                      Center(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          child: Text(o, maxLines: 1, overflow: TextOverflow.ellipsis),
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ),
        ),
      );
    },
  );
}

/// iOS action sheet. Returns the index of the chosen action.
Future<int?> showAppleActions(BuildContext context, {String? title, String? message, required List<String> actions}) =>
    showCupertinoModalPopup<int>(
      context: context,
      builder: (ctx) => CupertinoActionSheet(
        title: title == null ? null : Text(title),
        message: message == null ? null : Text(message),
        actions: [
          for (var i = 0; i < actions.length; i++)
            CupertinoActionSheetAction(onPressed: () => Navigator.pop(ctx, i), child: Text(actions[i])),
        ],
        cancelButton: CupertinoActionSheetAction(
          isDefaultAction: true,
          onPressed: () => Navigator.pop(ctx),
          child: const Text('Cancel'),
        ),
      ),
    );

/// iOS alert with OK/Cancel. Returns true when confirmed.
Future<bool> showAppleAlert(
  BuildContext context, {
  String? title,
  required String message,
  String ok = 'OK',
  String? cancel,
}) async =>
    await showCupertinoDialog<bool>(
      context: context,
      builder: (ctx) => CupertinoAlertDialog(
        title: title == null ? null : Text(title),
        content: Text(message),
        actions: [
          if (cancel != null) CupertinoDialogAction(onPressed: () => Navigator.pop(ctx, false), child: Text(cancel)),
          CupertinoDialogAction(isDefaultAction: true, onPressed: () => Navigator.pop(ctx, true), child: Text(ok)),
        ],
      ),
    ) ??
    false;

/// Brief confirmation toast (like iOS HUD), shown with a snack bar.
void showToast(BuildContext context, String message) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(
      SnackBar(
        content: Text(message, textAlign: TextAlign.center),
        behavior: SnackBarBehavior.floating,
        shape: squircle(14),
        margin: const EdgeInsets.fromLTRB(40, 0, 40, 24),
        duration: const Duration(seconds: 2),
      ),
    );
}
