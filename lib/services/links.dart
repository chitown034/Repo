import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app/org.dart';
import '../app/routes.dart';
import '../data/site_content.dart';

/// Website anchors → heading text to scroll to inside the converted page.
const anchorHeadings = {
  'ah-homeless': 'Homeless or at risk',
  'ah-keephome': 'Keep your home',
  'ah-utility': 'Utility bill',
  'ah-grants': 'Emergency grants',
  'gs-pay': '2027 GS pay scale',
  'hybrid-schools': 'Post-9/11 GI Bill schools in high housing',
  'housing': 'More help with housing',
  'volunteer': 'Volunteer near you',
};

/// Opens any link found in site content:
/// - `app://slug#anchor` → native screen for that website page
/// - `tel:`, `mailto:`, `sms:` → system apps
/// - PayPal donations → external browser (App Store rule for nonprofits)
/// - other web links → in-app browser
/// - links to the club's own website → the matching native screen
Future<void> openLink(BuildContext context, String url) async {
  url = appUrlFor(url);
  if (url.startsWith('app://')) {
    final rest = url.substring(6);
    final hash = rest.indexOf('#');
    final slug = hash < 0 ? rest : rest.substring(0, hash);
    final id = hash < 0 ? null : rest.substring(hash + 1);
    final anchor = id == null
        ? null
        : anchorHeadings[id] ?? (SiteContent.isLoaded ? SiteContent.instance[slug]?.anchors[id] : null);
    if (slug == 'home') {
      Navigator.of(context).popUntil((r) => r.isFirst);
      return;
    }
    await Navigator.of(context).push(routeForSlug(slug, anchor: anchor, id: id));
    return;
  }
  await openInBrowser(context, url);
}

/// A link to a page on the club's website becomes its `app://` link when the app has that page.
String appUrlFor(String url) {
  final uri = Uri.tryParse(url);
  if (uri == null || !const {'www.veteransresourcenetwork.org', 'veteransresourcenetwork.org'}.contains(uri.host)) {
    return url;
  }
  final slug = uri.pathSegments.where((p) => p.isNotEmpty).join('/');
  // The home page itself opens in the browser: those buttons say "Website".
  final known =
      const {'veteran-benefits-finder', 'career-command-center'}.contains(slug) ||
      (SiteContent.isLoaded && SiteContent.instance[slug] != null);
  if (!known) return url;
  return 'app://$slug${uri.hasFragment ? '#${uri.fragment}' : ''}';
}

/// Opens a web page in the in-app browser, or a phone, mail or PayPal link in its own app.
Future<void> openInBrowser(BuildContext context, String url) async {
  final uri = Uri.tryParse(url);
  if (uri == null) return;
  final isWeb = uri.scheme == 'http' || uri.scheme == 'https';
  final external = !isWeb || url.contains('paypal.com/donate');
  final ok = await launchUrl(
    uri,
    mode: external ? LaunchMode.externalApplication : LaunchMode.inAppBrowserView,
  ).catchError((_) => false);
  if (!ok && context.mounted) {
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text('Could not open ${uri.scheme == 'tel' ? uri.path : url}')));
  }
}

Future<void> donate(BuildContext context) => openLink(context, Org.donateUrl);

/// Builds an email draft to the club with the given subject/body.
Future<bool> composeEmail({required String subject, required String body, String to = Org.email}) {
  final uri = Uri(
    scheme: 'mailto',
    path: to,
    query: 'subject=${Uri.encodeComponent(subject)}&body=${Uri.encodeComponent(body)}',
  );
  return launchUrl(uri).catchError((_) => false);
}
