import 'package:material_ui/material_ui.dart';

import 'web_tool_screen.dart';

/// The website's Career Command Center: job boards, application tracker and interview practice.
class CareerCenterScreen extends StatelessWidget {
  const CareerCenterScreen({super.key});

  @override
  Widget build(BuildContext context) => const WebToolScreen(
    title: 'Career Command Center',
    asset: 'career_command_center',
    webPath: 'career-command-center',
  );
}
