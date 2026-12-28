import 'package:cupertino_ui/cupertino_ui.dart';

import '../../app/org.dart';
import '../../app/routes.dart';
import '../../services/links.dart';
import '../../ui/apple.dart';
import '../../widgets/common.dart';
import '../more/refer_screen.dart';
import '../shell.dart';
import 'calculators_screen.dart';
import 'career_center_screen.dart';
import 'web_tool_screen.dart';
import 'webinar_screen.dart';

class ToolsScreen extends StatelessWidget {
  const ToolsScreen({super.key});

  @override
  Widget build(BuildContext context) => LargeTitleScaffold(
    title: 'Tools',
    slivers: [
      const SliverToBoxAdapter(
        child: SectionTitle(
          'VA Loan Calculators',
          subtitle: 'Estimates in seconds. No sign-up, nothing saved.',
          top: 4,
        ),
      ),
      SliverToBoxAdapter(
        child: TileGrid(
          children: [
            for (final (i, icon, color, title, sub) in const [
              (0, CupertinoIcons.house_fill, Hue.navy, 'Loan Payment', 'PITI + HOA with the funding fee financed'),
              (1, CupertinoIcons.percent, Hue.navy, 'Funding Fee', 'Purchase, cash-out, and IRRRL rates'),
              (2, CupertinoIcons.money_dollar_circle_fill, Hue.green, 'BAH Buying Power', '41% DTI guideline estimate'),
              (
                3,
                CupertinoIcons.checkmark_shield_fill,
                Hue.indigo,
                'Combined VA Rating',
                'VA math for several ratings',
              ),
              (
                4,
                CupertinoIcons.building_2_fill,
                Hue.orange,
                'CA Property Tax',
                "Disabled veterans' exemption savings",
              ),
              (5, CupertinoIcons.briefcase_fill, Hue.teal, 'Military Pay', 'Base pay, BAS, and the 2027 raise'),
            ])
              FeatureTile(
                icon: icon,
                color: color,
                title: title,
                subtitle: sub,
                onTap: () => pushScreen(context, CalculatorsScreen(initial: i), title: 'Tools'),
              ),
          ],
        ),
      ),
      const SliverToBoxAdapter(
        child: SectionTitle('Find What You Qualify For', subtitle: 'Answer a few questions. Nothing is saved or sent.'),
      ),
      SliverToBoxAdapter(
        child: InsetSection(
          children: [
            for (final (icon, title, sub, asset, page) in const [
              (
                CupertinoIcons.checkmark_seal_fill,
                'Benefits Screener',
                'See what you may qualify for',
                'benefits_screener',
                'veteran-benefits-finder',
              ),
              (
                CupertinoIcons.chart_bar_alt_fill,
                'Benefits by VA Rating',
                'Monthly pay and what each rating opens up',
                'rating_chart',
                'benefits-by-va-rating',
              ),
              (
                CupertinoIcons.location_solid,
                'City Benefits Finder',
                'What is open to you in your city',
                'city_finder',
                'city-benefits',
              ),
              (
                CupertinoIcons.person_3_fill,
                'CHAMPVA Eligibility Check',
                'Health coverage for spouses and children',
                'champva_checker',
                'family-benefits',
              ),
            ])
              AppleRow(
                icon: icon,
                title: title,
                subtitle: sub,
                onTap: () => pushScreen(
                  context,
                  WebToolScreen(title: title, asset: asset, webPath: page),
                  title: 'Tools',
                ),
              ),
          ],
        ),
      ),
      const SliverToBoxAdapter(child: SectionTitle('Pay & Retirement')),
      SliverToBoxAdapter(
        child: InsetSection(
          children: [
            for (final (icon, title, sub, asset, page) in const [
              (
                CupertinoIcons.graph_circle_fill,
                'Retirement Planner',
                'Income, taxes, Social Security and more',
                'retirement_planner',
                'retirement-planning',
              ),
              (
                CupertinoIcons.arrow_right_arrow_left_circle_fill,
                'Stay-or-Go Calculator',
                'Staying in past 20 years or retiring now',
                'stay_past_20',
                'retirement-planning',
              ),
              (
                CupertinoIcons.money_dollar_circle_fill,
                '2027 GS Pay by Area',
                'Every grade and step for federal jobs',
                'gs_pay',
                'employment-assistance',
              ),
            ])
              AppleRow(
                icon: icon,
                title: title,
                subtitle: sub,
                onTap: () => pushScreen(
                  context,
                  WebToolScreen(title: title, asset: asset, webPath: page),
                  title: 'Tools',
                ),
              ),
          ],
        ),
      ),
      const SliverToBoxAdapter(child: SectionTitle('Careers & Benefits')),
      SliverToBoxAdapter(
        child: InsetSection(
          children: [
            AppleRow(
              icon: CupertinoIcons.briefcase_fill,
              iconColor: Hue.brown,
              title: 'Career Command Center',
              subtitle: 'Search job boards, track applications, practice interviews',
              onTap: () => pushScreen(context, const CareerCenterScreen(), title: 'Tools'),
            ),
            AppleRow(
              icon: CupertinoIcons.doc_text_search,
              title: 'Resume Match Checker',
              subtitle: 'Compare your resume with a job posting',
              onTap: () => pushScreen(
                context,
                const WebToolScreen(
                  title: 'Resume Match Checker',
                  asset: 'resume_match',
                  webPath: 'employment-assistance',
                ),
                title: 'Tools',
              ),
            ),
            AppleRow(
              icon: CupertinoIcons.checkmark_shield_fill,
              iconColor: Hue.navy,
              title: 'Benefits Finder',
              subtitle: '${Org.benefitCount} benefits across 52 jurisdictions',
              onTap: () => AppShell.selectTab(context, 1),
            ),
            AppleRow(
              icon: CupertinoIcons.videocam_fill,
              iconColor: Hue.navy,
              title: 'Free VA Home Buying Webinar',
              subtitle: '10 common mistakes VA homebuyers make',
              onTap: () => pushScreen(context, const WebinarScreen(), title: 'Tools'),
            ),
            AppleRow(
              icon: CupertinoIcons.person_badge_plus_fill,
              iconColor: Hue.blue,
              title: 'Pay It Forward',
              subtitle: 'Introduce people you know to Steven with a 3-way text',
              onTap: () => pushScreen(context, const ReferScreen(), title: 'Tools'),
            ),
          ],
        ),
      ),
      SliverToBoxAdapter(
        child: InsetSection(
          header: 'Get Personal Help',
          children: [
            for (final (icon, color, title, slug) in const [
              (CupertinoIcons.car_detailed, Hue.orange, 'Nationwide Relocation', 'nationwide-relocation-assistance'),
              (
                CupertinoIcons.sun_max_fill,
                Hue.yellow,
                'Relocating to San Diego / Temecula',
                'relocating-to-southern-california',
              ),
              (CupertinoIcons.rosette, Hue.indigo, 'Scholarship Assistance', 'scholarship-assistance'),
              (CupertinoIcons.square_list_fill, Hue.teal, 'Job Questionnaire', 'job-questionnaire'),
            ])
              AppleRow(icon: icon, iconColor: color, title: title, onTap: () => openLink(context, 'app://$slug')),
          ],
        ),
      ),
      const SliverToBoxAdapter(child: OrgFooter()),
    ],
  );
}
