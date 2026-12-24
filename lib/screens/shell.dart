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
        // Keep content clear of the notch / Dynamic Island and of Android's side
        // navigation bar in landscape, and at a readable width on iPad and tablets.
        body: SafeArea(
          top: false,
          bottom: false,
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: _maxContentWidth),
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
        bottomNavigationBar: AnnotatedRegion<SystemUiOverlayStyle>(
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
              onTap: (i) {
                HapticFeedback.selectionClick();
                _select(i);
              },
              height: 54,
              iconSize: 25,
              activeColor: c.tint,
              inactiveColor: const Color(0xFF8E8E93),
              backgroundColor: (c.dark ? const Color(0xFF161618) : const Color(0xFFF9F9F9)).withValues(alpha: 0.94),
              border: Border(top: BorderSide(color: c.separator, width: 0.5)),
              items: const [
                BottomNavigationBarItem(
                  icon: Icon(CupertinoIcons.house),
                  activeIcon: Icon(CupertinoIcons.house_fill),
                  label: 'Home',
                ),
                BottomNavigationBarItem(
                  icon: Icon(CupertinoIcons.checkmark_shield),
                  activeIcon: Icon(CupertinoIcons.checkmark_shield_fill),
                  label: 'Benefits',
                ),
                BottomNavigationBarItem(
                  icon: Icon(CupertinoIcons.square_grid_2x2),
                  activeIcon: Icon(CupertinoIcons.square_grid_2x2_fill),
                  label: 'Resources',
                ),
                BottomNavigationBarItem(
                  icon: Icon(CupertinoIcons.wrench),
                  activeIcon: Icon(CupertinoIcons.wrench_fill),
                  label: 'Tools',
                ),
                BottomNavigationBarItem(
                  icon: Icon(CupertinoIcons.chat_bubble_2),
                  activeIcon: Icon(CupertinoIcons.chat_bubble_2_fill),
                  label: 'Contact',
                ),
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
