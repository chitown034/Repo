import 'package:cupertino_ui/cupertino_ui.dart';

import '../app/routes.dart';
import '../screens/more/refer_screen.dart';
import '../ui/apple.dart';

/// Invitation to introduce friends to Steven with Pay It Forward.
class PayItForwardCard extends StatelessWidget {
  const PayItForwardCard({super.key, required this.from});

  /// Title of the screen this card is on, for the back button.
  final String from;

  @override
  Widget build(BuildContext context) {
    final t = context.t;
    return Padding(
      padding: kPage,
      child: AppleCard(
        gradient: Gradients.navy,
        radius: 26,
        padding: const EdgeInsets.all(22),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Caption('Pay It Forward', color: Lux.champagne),
            const SizedBox(height: 8),
            Text('Know someone who served?', style: t.headlineSmall?.copyWith(color: Lux.ivory)),
            const SizedBox(height: 6),
            Text(
              'Introduce them to Steven, a retired Navy Chief who explains the VA home loan for free.',
              style: t.bodyMedium?.copyWith(color: Lux.ivory.withValues(alpha: 0.75), height: 1.45),
            ),
            const SizedBox(height: 14),
            for (final (icon, step) in const [
              (CupertinoIcons.person_2_fill, 'Pick friends from your contacts'),
              (CupertinoIcons.chat_bubble_text_fill, 'Pick a message with their name in it'),
              (CupertinoIcons.paperplane_fill, 'Send each one a text with you and Steven'),
            ])
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 4),
                child: Row(
                  children: [
                    Icon(icon, size: 17, color: Lux.champagne),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(step, style: t.bodyMedium?.copyWith(color: Lux.ivory)),
                    ),
                  ],
                ),
              ),
            const SizedBox(height: 16),
            AppleButton(
              kind: ButtonStyleKind.gold,
              icon: CupertinoIcons.person_badge_plus,
              label: 'Introduce a Friend',
              onPressed: () => pushScreen(context, const ReferScreen(), title: from),
            ),
          ],
        ),
      ),
    );
  }
}
