import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../ui/apple.dart';

import 'benefits/benefits_finder_screen.dart';
import 'home_screen.dart';
import 'more/contact_screen.dart';
import 'resources_screen.dart';
import 'tools/tools_screen.dart';

/// Bottom-navigation shell. Each tab keeps its own navigation stack.
class AppShell extends StatefulWidget {
  const AppShell({super.key});

  static void selectTab(BuildContext context, int index) =>
      context.findAncestorStateOfType<_AppShellState>()?._select(index);

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  int _index = 0;
  final _keys = List.generate(5, (_) => GlobalKey<NavigatorState>());
  // One hero controller and observer per tab, made once (not on every rebuild).
  final _heroes = List.generate(5, (_) => CupertinoApp.createCupertinoHeroController());
  late final _observers = List.generate(5, (_) => _StackObserver(_stackChanged));
  final _built = <int>{0};

  @override
  void dispose() {
    for (final h in _heroes) {
      h.dispose();
    }
    super.dispose();
  }

  /// Rebuild after a push or pop so [PopScope.canPop] stays current.
  void _stackChanged() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) setState(() {});
    });
  }

  /// At the Home tab's first screen, let Android's system back take over,
  /// which moves the app to the background (with the predictive back preview)
  /// instead of closing it.
  bool get _atRoot => _index == 0 && !(_keys[0].currentState?.canPop() ?? false);

  void _select(int i) {
    if (i == _index) {
      _keys[i].currentState?.popUntil((r) => r.isFirst);
    }
    setState(() {
      _index = i;
      _built.add(i);
    });
  }

  void _tap(int i) {
    HapticFeedback.selectionClick();
    _select(i);
  }

  Widget _root(int i) => switch (i) {
    0 => const HomeScreen(),
    1 => const BenefitsFinderScreen(),
    2 => const ResourcesScreen(),
    3 => const ToolsScreen(),
    _ => const ContactScreen(isTab: true),
  };

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final side = _tabSide(MediaQuery.of(context));
    return PopScope(
      canPop: _atRoot,
      onPopInvokedWithResult: (didPop, _) {
        if (didPop) return;
        final nav = _keys[_index].currentState;
        if (nav != null && nav.canPop()) {
          nav.maybePop();
        } else if (_index != 0) {
          _select(0);
        }
      },
      child: Scaffold(
        backgroundColor: c.bg,
        // The content keeps its place in the tree when the tabs move between the bottom and the
        // side, so opening or folding an iPhone Duo never loses the page someone is on.
        body: Row(
          children: [
            if (side == _TabSide.left) SideTabs(index: _index, onTap: _tap, left: true),
            Expanded(
              key: const ValueKey('content'),
              // Keep content clear of the notch / Dynamic Island and of Android's side navigation
              // bar in landscape, and at a readable width on iPad and tablets.
              child: SafeArea(
                top: false,
                bottom: false,
                left: side != _TabSide.left,
                right: side != _TabSide.right,
                child: Center(
                  child: ConstrainedBox(
                    constraints: BoxConstraints(
                      maxWidth: side == _TabSide.bottom ? _maxContentWidth : _maxSideContentWidth,
                    ),
                    child: MediaQuery.removePadding(
                      context: context,
                      removeLeft: true,
                      removeRight: true,
                      child: IndexedStack(
                        index: _index,
                        children: [
                          for (var i = 0; i < 5; i++)
                            _built.contains(i)
                                ? HeroControllerScope(
                                    controller: _heroes[i],
                                    child: Navigator(
                                      key: _keys[i],
                                      observers: [_observers[i]],
                                      onGenerateRoute: (_) => appleRoute<void>(_root(i)),
                                    ),
                                  )
                                : const SizedBox.shrink(),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
            if (side == _TabSide.right) SideTabs(index: _index, onTap: _tap, left: false),
          ],
        ),
        bottomNavigationBar: side != _TabSide.bottom
            ? null
            : AnnotatedRegion<SystemUiOverlayStyle>(
                // Android: transparent navigation bar whose buttons follow the in-app theme.
                value: SystemUiOverlayStyle(
                  systemNavigationBarColor: const Color(0x00000000),
                  systemNavigationBarDividerColor: const Color(0x00000000),
                  systemNavigationBarIconBrightness: c.dark ? Brightness.light : Brightness.dark,
                  systemNavigationBarContrastEnforced: false,
                ),
                // Tab labels keep their size, like iOS; large text would wrap and overflow.
                child: MediaQuery.withNoTextScaling(
                  child: CupertinoTabBar(
                    currentIndex: _index,
                    onTap: _tap,
                    height: 54,
                    iconSize: 25,
                    activeColor: c.tint,
                    inactiveColor: c.secondaryLabel,
                    backgroundColor: (c.dark ? const Color(0xFF0B0E13) : const Color(0xFFFBF9F5)).withValues(
                      alpha: 0.92,
                    ),
                    border: Border(top: BorderSide(color: c.separator, width: 0.5)),
                    items: [
                      for (final t in _tabs)
                        BottomNavigationBarItem(icon: Icon(t.icon), activeIcon: Icon(t.active), label: t.label),
                    ],
                  ),
                ),
              ),
      ),
    );
  }
}

/// Widest the content column gets on iPad and tablets (nav bars included).
const double _maxContentWidth = 720;

/// The same with tabs on the side: the open iPhone Duo in landscape is filled edge to edge.
const double _maxSideContentWidth = 860;

enum _TabSide { bottom, left, right }

/// Where the tabs go. Windows that are short for their width put them on the side, which leaves the
/// height to the content: the iPhone Duo's cover screen, its open screen in landscape, either half of
/// its Split View, and any phone on its side. Decided by size alone, never by device or orientation
/// (Apple's "Designing for iPhone Duo").
_TabSide _tabSide(MediaQueryData m) {
  final size = m.size;
  if (size.height >= 720 || size.width / size.height < 0.62) return _TabSide.bottom;
  return m.padding.left > m.padding.right ? _TabSide.left : _TabSide.right;
}

typedef _TabItem = ({IconData icon, IconData active, String label});

const _tabs = <_TabItem>[
  (icon: CupertinoIcons.house, active: CupertinoIcons.house_fill, label: 'Home'),
  (icon: CupertinoIcons.checkmark_shield, active: CupertinoIcons.checkmark_shield_fill, label: 'Benefits'),
  (icon: CupertinoIcons.square_grid_2x2, active: CupertinoIcons.square_grid_2x2_fill, label: 'Resources'),
  (icon: CupertinoIcons.wrench, active: CupertinoIcons.wrench_fill, label: 'Tools'),
  (icon: CupertinoIcons.chat_bubble_2, active: CupertinoIcons.chat_bubble_2_fill, label: 'Contact'),
];

/// The tab bar as a column, at the bottom of the side so it stays clear of the corner camera.
class SideTabs extends StatelessWidget {
  const SideTabs({super.key, required this.index, required this.onTap, required this.left});
  final int index;
  final ValueChanged<int> onTap;
  final bool left;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final edge = BorderSide(color: c.separator, width: 0.5);
    return MediaQuery.withNoTextScaling(
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: c.dark ? const Color(0xFF0B0E13) : const Color(0xFFFBF9F5),
          border: Border(left: left ? BorderSide.none : edge, right: left ? edge : BorderSide.none),
        ),
        child: SafeArea(
          left: left,
          right: !left,
          minimum: const EdgeInsets.symmetric(vertical: 8),
          child: SizedBox(
            width: 76,
            child: Column(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                for (final (i, t) in _tabs.indexed)
                  Flexible(
                    child: Semantics(
                      selected: i == index,
                      button: true,
                      label: '${t.label}, tab ${i + 1} of ${_tabs.length}',
                      excludeSemantics: true,
                      child: GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTap: () => onTap(i),
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(maxHeight: 64),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(
                                i == index ? t.active : t.icon,
                                size: 25,
                                color: i == index ? c.tint : c.secondaryLabel,
                              ),
                              const SizedBox(height: 3),
                              Text(
                                t.label,
                                maxLines: 1,
                                style: context.t.labelSmall?.copyWith(
                                  fontSize: 10.5,
                                  letterSpacing: 0,
                                  fontWeight: FontWeight.w600,
                                  color: i == index ? c.tint : c.secondaryLabel,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _StackObserver extends NavigatorObserver {
  _StackObserver(this.onChange);
  final VoidCallback onChange;

  @override
  void didPush(Route<dynamic> route, Route<dynamic>? previousRoute) => onChange();
  @override
  void didPop(Route<dynamic> route, Route<dynamic>? previousRoute) => onChange();
  @override
  void didRemove(Route<dynamic> route, Route<dynamic>? previousRoute) => onChange();
  @override
  void didReplace({Route<dynamic>? newRoute, Route<dynamic>? oldRoute}) => onChange();
}
