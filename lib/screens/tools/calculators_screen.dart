import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/calculator_data.dart';
import '../../data/site_content.dart';
import '../../logic/calculators.dart';
import '../../services/links.dart';
import '../../ui/apple.dart';
import '../../ui/search_picker.dart';
import '../../widgets/block_list.dart';
import '../../widgets/data_table_view.dart';

String _usd(double x) {
  if (!x.isFinite || x.abs() >= 1e15) return '—';
  final n = x.round();
  final s = n.abs().toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');
  return '${n < 0 ? '-' : ''}\$$s';
}

String _pct(double x) => '${x == x.roundToDouble() ? x.toStringAsFixed(0) : x.toString()}%';

String _num(double v) => v == v.roundToDouble() ? v.toStringAsFixed(0) : v.toString();

String _usd2(double x) {
  if (!x.isFinite || x.abs() >= 1e15) return '—';
  final whole = x.truncate().abs().toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');
  final cents = ((x.abs() - x.abs().truncate()) * 100).round().toString().padLeft(2, '0');
  return cents == '100' ? _usd2(x.roundToDouble()) : '${x < 0 ? '-' : ''}\$$whole.$cents';
}

/// Reads a typed amount: "6.25", "6,25" (comma decimal) or "1,250,000"
/// (comma thousands). Anything unreadable counts as 0.
@visibleForTesting
double parseCalcNumber(String text) {
  var t = text.trim();
  final commas = ','.allMatches(t).length;
  if (commas == 1 && !t.contains('.') && RegExp(r',\d{1,2}$').hasMatch(t)) {
    t = t.replaceAll(',', '.');
  } else {
    t = t.replaceAll(',', '');
  }
  final v = double.tryParse(t) ?? 0;
  return v.isFinite ? v : 0;
}

/// Military & VA home buying calculators (same math as the website).
class CalculatorsScreen extends StatefulWidget {
  const CalculatorsScreen({super.key, this.initial = 0});
  final int initial;

  @override
  State<CalculatorsScreen> createState() => _CalculatorsScreenState();
}

class _CalculatorsScreenState extends State<CalculatorsScreen> {
  late int _tab = widget.initial;

  // Payment
  double price = 650000, down = 0, rate = 6.25, tax = 1.1, ins = 1800, hoa = 0;
  int years = 30;
  VaLoanUse use = VaLoanUse.first;
  bool exempt = false;

  // Funding fee
  VaLoanType feeType = VaLoanType.purchase;
  VaLoanUse feeUse = VaLoanUse.first;
  double feePrice = 650000, feeDown = 0;
  bool feeExempt = false;

  // Buying power
  double pay = 5200, bah = 3300, debt = 600, aRate = 6.25, aTax = 1.1, aIns = 150;

  // Rating
  final List<double> ratings = [50, 30, 20, 10];

  // Website data for the property tax and pay calculators.
  CalculatorData? _data;

  // California property tax (SB 296)
  bool e1 = true, e2 = true, e3 = true;
  int lienYear = 2027;
  double income = 90000, assessed = 750000, mello = 2400, sbDown = 0, sbRate = 6.25, sbIns = 1800, sbHoa = 0;
  int sbTerm = 30, county = 0;
  double sbFee = 0, taxRate = 1;
  String place = '';
  bool placeFound = true;

  // Military pay
  PayRaise raise = PayRaise.ndaa;
  bool reserve = false, withDeps = true;
  String grade = 'E-5';
  int yos = 4;
  String bahCode = '';
  double ownBah = 0, drills = 48, atDays = 14;

  @override
  void initState() {
    super.initState();
    CalculatorData.load().then((d) {
      if (!mounted) return;
      setState(() {
        _data = d;
        place = d.sb296.defaultPlace;
        _setCounty(d.sb296.countyFor(place) ?? 0);
        // San Diego first, as on the website.
        bahCode = d.pay.bah.any((a) => a.code == 'CA038') ? 'CA038' : (d.pay.bah.firstOrNull?.code ?? 'none');
      });
    });
  }

  void _setCounty(int i) {
    county = i;
    taxRate = double.parse(_data!.sb296.rates[i].toStringAsFixed(3));
  }

  @override
  Widget build(BuildContext context) {
    final (intro, result, inputs) = switch (_tab) {
      0 => _payment(),
      1 => _fee(),
      2 => _afford(),
      3 => _rating(),
      4 => _tax(),
      _ => _pay(),
    };
    return LargeTitleScaffold(
      title: 'Calculators',
      slivers: [
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(kGutter, 0, kGutter, 14),
            child: AppleSegmented<int>(
              value: _tab,
              segments: const {0: 'Payment', 1: 'Fee', 2: 'BAH', 3: 'Rating', 4: 'Tax', 5: 'Pay'},
              onChanged: (v) => setState(() => _tab = v),
            ),
          ),
        ),
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(kGutter + 4, 0, kGutter + 4, 14),
            child: Text(intro, style: context.t.bodyMedium?.copyWith(color: context.c.secondaryLabel)),
          ),
        ),
        SliverToBoxAdapter(
          child: Padding(padding: const EdgeInsets.fromLTRB(kGutter, 0, kGutter, 22), child: result),
        ),
        SliverToBoxAdapter(
          child: KeyedSubtree(key: ValueKey(_tab), child: inputs),
        ),
        if (_notes() case (final title, final page, final notes) when notes.isNotEmpty) ...[
          SliverToBoxAdapter(child: SectionTitle(title)),
          SliverToBoxAdapter(
            child: BlockList(page: page, blocks: notes),
          ),
        ],
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(kGutter, 0, kGutter, 0),
            child: Column(
              children: [
                AppleButton(
                  kind: ButtonStyleKind.tinted,
                  label: 'Free VA Home Buying Webinar',
                  onPressed: () => openLink(context, 'app://va-home-buying-webinar'),
                ),
                CupertinoButton(
                  onPressed: () => openLink(
                    context,
                    'https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/',
                  ),
                  child: Text('VA Funding Fee Rules', style: context.t.bodyLarge?.copyWith(color: context.c.tint)),
                ),
                Text(
                  'Estimates only, for education. Not a loan offer, credit decision, or VA rating decision. '
                  'Taxes, insurance, rates, and VA rules vary. Confirm with your lender and VA.gov.',
                  textAlign: TextAlign.center,
                  style: context.t.labelSmall?.copyWith(color: context.c.secondaryLabel, height: 1.4),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  /// What the website explains under this calculator: its FAQs, the SB 296 rules or the pay notes.
  (String, SitePage, List<Block>)? _notes() {
    final page = SiteContent.isLoaded ? SiteContent.instance['calculators'] : null;
    if (page == null) return null;
    List<Block> bulletsAfter(String heading) => page.blocks
        .skipWhile((b) => !(b is HeadingBlock && b.text.startsWith(heading)))
        .skip(1)
        .takeWhile((b) => b is! HeadingBlock)
        .whereType<BulletBlock>()
        .toList();
    return switch (_tab) {
      4 => ('SB 296 at a Glance', page, bulletsAfter('SB 296 at a glance')),
      5 => ('About 2027 Military Pay', page, bulletsAfter('2027 military pay')),
      _ => ('Questions', page, page.blocks.whereType<FaqBlock>().toList()),
    };
  }

  (String, Widget, Widget) _payment() {
    final r = vaPayment(
      price: price,
      downPct: down,
      ratePct: rate,
      years: years,
      taxRatePct: tax,
      insurancePerYear: ins,
      hoaPerMonth: hoa,
      use: use,
      exempt: exempt,
    );
    return (
      'Principal, interest, taxes, insurance, and HOA, with the VA funding fee financed into the loan.',
      _Result(
        label: 'Estimated Monthly Payment',
        value: _usd(r.total),
        rows: [
          ('Principal & interest', _usd(r.principalInterest)),
          ('Property tax', _usd(r.tax)),
          ('Insurance', _usd(r.insurance)),
          ('HOA', _usd(r.hoa)),
          ('Funding fee (financed)', '${_usd(r.fundingFee)} (${_pct(r.fundingFeeRate)})'),
          ('Total loan amount', _usd(r.loanAmount)),
        ],
      ),
      Column(
        children: [
          InsetSection(
            header: 'Loan',
            dividerIndent: 16,
            children: [
              _NumRow(label: 'Home Price', prefix: '\$', value: price, onChanged: (v) => setState(() => price = v)),
              _NumRow(label: 'Down Payment', suffix: '%', value: down, onChanged: (v) => setState(() => down = v)),
              _NumRow(label: 'Interest Rate', suffix: '%', value: rate, onChanged: (v) => setState(() => rate = v)),
              _SegRow<int>(
                label: 'Term',
                value: years,
                segments: const {30: '30 yr', 20: '20 yr', 15: '15 yr'},
                onChanged: (v) => setState(() => years = v),
              ),
            ],
          ),
          InsetSection(
            header: 'Costs',
            dividerIndent: 16,
            children: [
              _NumRow(label: 'Property Tax', suffix: '%/yr', value: tax, onChanged: (v) => setState(() => tax = v)),
              _NumRow(
                label: 'Insurance',
                prefix: '\$',
                suffix: '/yr',
                value: ins,
                onChanged: (v) => setState(() => ins = v),
              ),
              _NumRow(label: 'HOA', prefix: '\$', suffix: '/mo', value: hoa, onChanged: (v) => setState(() => hoa = v)),
            ],
          ),
          InsetSection(
            header: 'VA Funding Fee',
            footer: 'Veterans receiving VA disability compensation are generally exempt.',
            dividerIndent: 16,
            children: [
              _SegRow<VaLoanUse>(
                label: 'VA Loan Use',
                value: use,
                segments: const {VaLoanUse.first: 'First', VaLoanUse.subsequent: 'After First'},
                onChanged: (v) => setState(() => use = v),
              ),
              _SwitchRow(label: 'Exempt from Funding Fee', value: exempt, onChanged: (v) => setState(() => exempt = v)),
            ],
          ),
        ],
      ),
    );
  }

  (String, Widget, Widget) _fee() {
    final r = vaFundingFee(type: feeType, use: feeUse, priceOrBase: feePrice, downPct: feeDown, exempt: feeExempt);
    return (
      "Uses VA's published rates effective April 7, 2023. The fee is a percentage of the loan amount.",
      _Result(
        label: 'Estimated Funding Fee',
        value: _usd(r.fee),
        rows: [('Rate applied', _pct(r.rate)), ('Loan amount', _usd(r.loanAmount))],
      ),
      InsetSection(
        header: 'Loan',
        footer: 'Exempt: VA disability compensation, Purple Heart on active duty, or eligible surviving spouse.',
        dividerIndent: 16,
        children: [
          _SegRow<VaLoanType>(
            label: 'Loan Type',
            value: feeType,
            segments: const {
              VaLoanType.purchase: 'Purchase',
              VaLoanType.cashout: 'Cash-Out',
              VaLoanType.irrrl: 'IRRRL',
            },
            onChanged: (v) => setState(() => feeType = v),
          ),
          _SegRow<VaLoanUse>(
            label: 'VA Loan Use',
            value: feeUse,
            segments: const {VaLoanUse.first: 'First', VaLoanUse.subsequent: 'After First'},
            onChanged: (v) => setState(() => feeUse = v),
          ),
          _NumRow(
            label: 'Price or Loan Base',
            prefix: '\$',
            value: feePrice,
            onChanged: (v) => setState(() => feePrice = v),
          ),
          if (feeType == VaLoanType.purchase)
            _NumRow(label: 'Down Payment', suffix: '%', value: feeDown, onChanged: (v) => setState(() => feeDown = v)),
          _SwitchRow(label: 'Exempt', value: feeExempt, onChanged: (v) => setState(() => feeExempt = v)),
        ],
      ),
    );
  }

  (String, Widget, Widget) _afford() {
    final r = buyingPower(
      basePay: pay,
      bahAndOther: bah,
      monthlyDebts: debt,
      ratePct: aRate,
      taxRatePct: aTax,
      insuranceHoa: aIns,
    );
    return (
      "Estimates a home price using VA's 41% debt-to-income guideline. Lenders also review residual income and credit.",
      _Result(
        label: 'Estimated Home Price',
        value: _usd(r.homePrice),
        rows: [
          ('Gross monthly income', _usd(r.grossIncome)),
          ('Max payment at 41% DTI', _usd(r.maxPayment)),
          ('Available for housing', _usd(r.availableForHousing)),
        ],
      ),
      Column(
        children: [
          InsetSection(
            header: 'Monthly Income & Debts',
            dividerIndent: 16,
            children: [
              _NumRow(
                label: 'Base Pay',
                prefix: '\$',
                suffix: '/mo',
                value: pay,
                onChanged: (v) => setState(() => pay = v),
              ),
              _NumRow(
                label: 'BAH & Other Income',
                prefix: '\$',
                suffix: '/mo',
                value: bah,
                onChanged: (v) => setState(() => bah = v),
              ),
              _NumRow(
                label: 'Debts',
                prefix: '\$',
                suffix: '/mo',
                value: debt,
                onChanged: (v) => setState(() => debt = v),
              ),
            ],
          ),
          InsetSection(
            header: 'Home',
            dividerIndent: 16,
            children: [
              _NumRow(label: 'Interest Rate', suffix: '%', value: aRate, onChanged: (v) => setState(() => aRate = v)),
              _NumRow(label: 'Property Tax', suffix: '%/yr', value: aTax, onChanged: (v) => setState(() => aTax = v)),
              _NumRow(
                label: 'Insurance + HOA',
                prefix: '\$',
                suffix: '/mo',
                value: aIns,
                onChanged: (v) => setState(() => aIns = v),
              ),
            ],
          ),
        ],
      ),
    );
  }

  (String, Widget, Widget) _rating() {
    final r = combinedRating(ratings);
    final options = [for (var v = 0; v <= 100; v += 10) v == 0 ? 'None' : '$v%'];
    return (
      'Applies VA\'s combined ratings method ("VA math"). Bilateral factor not included.',
      _Result(
        label: 'Combined VA Rating',
        value: '${r.rounded}%',
        rows: [
          ('Combined value (VA table)', '${r.exact}'),
          ('Funding fee exempt if compensated', r.fundingFeeExempt ? 'Generally yes' : 'No'),
        ],
      ),
      InsetSection(
        header: 'Individual Ratings',
        dividerIndent: 16,
        children: [
          for (var i = 0; i < ratings.length; i++)
            AppleRow(
              title: 'Rating ${i + 1}',
              value: ratings[i] == 0 ? 'None' : '${ratings[i].round()}%',
              accessory: RowAccessory.none,
              trailing: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const SizedBox(width: 4),
                  Icon(CupertinoIcons.chevron_up_chevron_down, size: 15, color: context.c.tertiaryLabel),
                  if (ratings.length > 1)
                    CupertinoButton(
                      padding: const EdgeInsets.only(left: 12),
                      minimumSize: const Size(30, 30),
                      onPressed: () => setState(() => ratings.removeAt(i)),
                      child: Icon(CupertinoIcons.minus_circle_fill, color: context.c.red, size: 22),
                    ),
                ],
              ),
              onTap: () async {
                final pick = await showApplePicker(
                  context,
                  title: 'Rating ${i + 1}',
                  options: options,
                  initial: (ratings[i] / 10).round(),
                );
                if (pick != null) setState(() => ratings[i] = pick * 10.0);
              },
            ),
          if (ratings.length < 12)
            AppleRow(
              leading: Icon(CupertinoIcons.plus_circle_fill, color: context.c.green, size: 22),
              title: 'Add Rating',
              titleColor: context.c.tint,
              accessory: RowAccessory.none,
              onTap: () => setState(() => ratings.add(10)),
            ),
        ],
      ),
    );
  }

  static final _sbFees = <double, String>{
    0.0: 'Exempt (receives VA disability pay)',
    2.15: '2.15% first use, under 5% down',
    3.3: '3.3% later use, under 5% down',
    1.5: '1.5% with 5% to 9.99% down',
    1.25: '1.25% with 10% or more down',
  };

  static const _raises = {
    PayRaise.ndaa: 'Final NDAA text: 6% (E-1 to O-3, W), 5% (O-4+)',
    PayRaise.president: "President's plan: 7% (E-1 to E-5), 6% (E-6 to O-3, W), 5% (O-4+)",
    PayRaise.formula: 'Statutory formula: 3.6% for all',
    PayRaise.none: '2026 official rates (no raise)',
  };

  (String, Widget, Widget) _loading() => (
    '',
    const Padding(
      padding: EdgeInsets.all(30),
      child: Center(child: CupertinoActivityIndicator()),
    ),
    const SizedBox.shrink(),
  );

  Future<void> _pick<T>(String title, Map<T, String> options, T current, ValueChanged<T> onPicked) async {
    final keys = options.keys.toList();
    final i = await showApplePicker(
      context,
      title: title,
      options: options.values.toList(),
      initial: keys.indexOf(current).clamp(0, keys.length - 1),
    );
    if (i != null) setState(() => onPicked(keys[i]));
  }

  Future<void> _pickArea(Map<String, String> options) async {
    final keys = options.keys.toList();
    final i = await showSearchPicker(
      context,
      title: 'BAH Area',
      placeholder: 'City, state or code',
      options: options.values.toList(),
      selected: keys.indexOf(bahCode),
    );
    if (i != null && mounted) setState(() => bahCode = keys[i]);
  }

  void _lookUpPlace(String q) {
    final i = _data!.sb296.countyFor(q);
    setState(() {
      place = q;
      placeFound = i != null || q.trim().isEmpty;
      if (i != null) _setCounty(i);
    });
  }

  /// Copies this home into the VA loan payment calculator, as the website's button does.
  void _sendToPayment(Sb296Result r) {
    setState(() {
      price = assessed.roundToDouble();
      down = assessed > 0 ? double.parse((sbDown / assessed * 100).toStringAsFixed(1)) : 0;
      rate = sbRate;
      years = sbTerm;
      tax = assessed > 0 ? double.parse((r.taxWith / assessed * 100).toStringAsFixed(3)) : 0;
      ins = sbIns;
      hoa = sbHoa;
      exempt = sbFee == 0;
      use = sbFee == 3.3 ? VaLoanUse.subsequent : VaLoanUse.first;
      _tab = 0;
    });
  }

  (String, Widget, Widget) _tax() {
    final data = _data;
    if (data == null) return _loading();
    final d = data.sb296;
    final eligible = e1 && e2 && e3;
    final r = sb296(
      data: d,
      eligible: eligible,
      year: lienYear,
      income: income,
      assessed: assessed,
      taxRatePct: taxRate,
      mello: mello,
      down: sbDown,
      ratePct: sbRate,
      years: sbTerm,
      fundingFeePct: sbFee,
      insurancePerYear: sbIns,
      hoaPerMonth: sbHoa,
    );
    final yearly = r.monthlySavings * 12;
    final years = {
      2026: '2026 (prior law)',
      for (var y = 2027; y <= 2031; y++) y: y == 2031 ? '2031 (SB 296, last year)' : '$y (SB 296)',
    };
    return (
      "For lien dates January 1, 2027 through 2031, SB 296 raises California's disabled veterans' exemption to "
          "50% of assessed value up to ${_usd(d.basicCap)}, or 100% up to ${_usd(d.lowIncomeCap)} for low-income "
          'households. Pick a California city or ZIP code and see the payment with and without the exemption.',
      Column(
        children: [
          _Result(
            label: 'Property Tax Savings a Month',
            value: _usd(r.monthlySavings),
            sub:
                '${eligible ? 'Eligible' : 'Not eligible'} · ${d.counties[county]} County, '
                '${taxRate.toStringAsFixed(3)}% tax rate',
            rows: [
              (
                'Savings a year',
                r.yearsLeft > 0 && yearly > 0
                    ? '${_usd(yearly)} (${_usd(yearly * r.yearsLeft)} through 2031)'
                    : _usd(yearly),
              ),
              ('Monthly payment with exemption', _usd(r.paymentWith)),
              ('Without exemption', _usd(r.paymentWithout)),
              ('Exemption tier', r.tier),
              ('Exemption amount', _usd(r.exemption)),
              ('Taxable value', _usd(r.taxable)),
              ('Property tax with exemption', '${_usd(r.taxWith)}/yr'),
              ('Property tax without', '${_usd(r.taxWithout)}/yr'),
              ('Mello-Roos and special assessments (not exempt)', '${_usd(r.mello)}/yr'),
              (r.financedFee ? 'VA loan amount with funding fee' : 'VA loan amount', _usd(r.loanAmount)),
              ('Principal and interest', '${_usd(r.principalInterest)}/mo'),
              ('Insurance and HOA', '${_usd(r.insuranceHoa)}/mo'),
            ],
          ),
          const SizedBox(height: 12),
          AppleButton(
            kind: ButtonStyleKind.tinted,
            label: 'Send to Payment Calculator',
            onPressed: () => _sendToPayment(r),
          ),
        ],
      ),
      Column(
        children: [
          InsetSection(
            header: 'Eligibility (All Must Be True)',
            footer:
                'Also counts: the unmarried surviving spouse of such a veteran, or of a veteran who died from a '
                'service-connected cause or in the line of duty.',
            dividerIndent: 16,
            children: [
              _SwitchRow(
                label:
                    'Rated 100% service-connected, paid at 100% through TDIU, blind in both eyes, or lost the use of '
                    'two or more limbs',
                value: e1,
                onChanged: (v) => setState(() => e1 = v),
              ),
              _SwitchRow(
                label: 'The veteran, spouse or both own the home and it is the main residence on January 1',
                value: e2,
                onChanged: (v) => setState(() => e2 = v),
              ),
              _SwitchRow(
                label: 'Can give the county assessor proof of the rating, such as a VA award letter',
                value: e3,
                onChanged: (v) => setState(() => e3 = v),
              ),
            ],
          ),
          InsetSection(
            header: 'Home and Property Tax',
            footer: placeFound
                ? 'County rates are 2026-27 averages. Enter the exact rate from your tax bill for the best estimate.'
                : 'No California place or ZIP code matched. Choose the county instead.',
            dividerIndent: 16,
            children: [
              _PickRow(
                label: 'Lien Year',
                value: years[lienYear]!,
                onTap: () => _pick('Lien Year', years, lienYear, (v) => lienYear = v),
              ),
              _NumRow(
                label: 'Household Income Last Year',
                prefix: '\$',
                value: income,
                onChanged: (v) => setState(() => income = v),
              ),
              _TextRow(label: 'City or ZIP', value: place, suggestions: d.suggest(place), onChanged: _lookUpPlace),
              _PickRow(
                label: 'County',
                value: d.counties[county],
                onTap: () => _pick(
                  'County',
                  {
                    for (var i = 0; i < d.counties.length; i++)
                      i: '${d.counties[i]} (${d.rates[i].toStringAsFixed(3)}%)',
                  },
                  county,
                  _setCounty,
                ),
              ),
              _NumRow(
                key: ValueKey('rate-$county'),
                label: 'Property Tax Rate',
                suffix: '%',
                value: taxRate,
                onChanged: (v) => setState(() => taxRate = v),
              ),
              _NumRow(
                label: 'Home Price or Assessed Value',
                prefix: '\$',
                value: assessed,
                onChanged: (v) => setState(() => assessed = v),
              ),
              _NumRow(
                label: 'Mello-Roos and Assessments',
                prefix: '\$',
                suffix: '/yr',
                value: mello,
                onChanged: (v) => setState(() => mello = v),
              ),
            ],
          ),
          InsetSection(
            header: 'VA Loan',
            dividerIndent: 16,
            children: [
              _NumRow(label: 'Down Payment', prefix: '\$', value: sbDown, onChanged: (v) => setState(() => sbDown = v)),
              _NumRow(label: 'Interest Rate', suffix: '%', value: sbRate, onChanged: (v) => setState(() => sbRate = v)),
              _SegRow<int>(
                label: 'Term',
                value: sbTerm,
                segments: const {30: '30 yr', 20: '20 yr', 15: '15 yr'},
                onChanged: (v) => setState(() => sbTerm = v),
              ),
              _PickRow(
                label: 'VA Funding Fee',
                value: _sbFees[sbFee]!,
                onTap: () => _pick('VA Funding Fee', _sbFees, sbFee, (v) => sbFee = v),
              ),
              _NumRow(
                label: 'Home Insurance',
                prefix: '\$',
                suffix: '/yr',
                value: sbIns,
                onChanged: (v) => setState(() => sbIns = v),
              ),
              _NumRow(
                label: 'HOA',
                prefix: '\$',
                suffix: '/mo',
                value: sbHoa,
                onChanged: (v) => setState(() => sbHoa = v),
              ),
            ],
          ),
          InsetSection(
            header: 'How to File',
            footer:
                'Household income counts everyone living in the home, and some counties count VA disability pay, '
                'so confirm with your assessor.',
            dividerIndent: 16,
            children: [
              AppleRow(
                title: 'File form BOE-261-G with your county assessor, with proof of the rating',
                subtitle:
                    'Current holders of the basic exemption do not need to reapply. The low-income tier must be '
                    'claimed every year between January 1 and February 15. It cannot be combined with the '
                    '${_usd(d.homeownersExemption)} homeowners exemption and does not reduce Mello-Roos, parcel '
                    'taxes or other fixed charges.',
                subtitleLines: 6,
                accessory: RowAccessory.none,
              ),
            ],
          ),
        ],
      ),
    );
  }

  (String, Widget, Widget) _pay() {
    final data = _data;
    if (data == null) return _loading();
    final p = data.pay;
    final bp = p.rate(grade, yos, raise);
    final old = p.rate(grade, yos, PayRaise.none);
    final bas = p.bas(grade);
    final area = p.bah.where((a) => a.code == bahCode).firstOrNull;
    final gi = p.grades.indexOf(grade);
    final bah = bahCode == 'none'
        ? 0.0
        : bahCode == 'other'
        ? ownBah
        : (withDeps ? area!.withDependents : area!.withoutDependents)[gi];
    final pct = PayData.raisePct(grade, raise);

    final Widget result;
    if (bp == 0) {
      result = const _Result(
        label: 'Monthly Basic Pay',
        value: 'Not paid',
        sub: 'No rate at this grade and years of service.',
        rows: [],
      );
    } else if (!reserve) {
      final total = bp + bas + bah;
      result = _Result(
        label: 'Monthly Basic Pay',
        value: _usd2(bp),
        sub: raise == PayRaise.none ? '2026 official rate' : 'Up ${_usd2(bp - old)} a month from 2026 (${_pct(pct)})',
        rows: [
          ('BAS (2026 official rate)', _usd2(bas)),
          (area != null && bahCode != 'other' ? 'BAH, ${area.name}' : 'BAH', _usd(bah)),
          ('Total monthly pay and allowances', _usd(total)),
          ('Yearly basic pay', _usd(bp * 12)),
          ('Yearly total', _usd(total * 12)),
          ('Tax-free allowances a year', _usd((bas + bah) * 12)),
        ],
      );
    } else {
      final perDrill = bp / 30;
      final at = atDays * (perDrill + bas / 30 + bah / 30);
      result = _Result(
        label: 'Pay per Drill Period',
        value: _usd2(perDrill),
        sub: 'Drill weekend (4 periods): ${_usd2(perDrill * 4)}',
        rows: [
          ('Monthly basic pay (full-time rate)', _usd2(bp)),
          ('Drills a year (${_num(drills)})', _usd(drills * perDrill)),
          ('Annual training (${_num(atDays)} days, with BAS and BAH)', _usd(at)),
          ('Estimated yearly total', _usd(drills * perDrill + at)),
          ('Raise vs 2026', raise == PayRaise.none ? 'None' : _pct(pct)),
        ],
      );
    }

    final reversed = p.grades.reversed.toList();
    final table = TableBlock(
      head: ['Grade', ...p.years],
      rows: [
        for (final g in reversed)
          [
            TableCellData(g),
            for (var i = 0; i < p.years.length; i++)
              TableCellData(p.rate(g, i, raise) == 0 ? '' : _usd2(p.rate(g, i, raise)).substring(1)),
          ],
      ],
    );
    final bahOptions = {
      'none': 'No BAH (in government quarters)',
      'other': 'Enter my own BAH amount',
      for (final a in p.bah) a.code: '${a.name} (${a.code})',
    };

    return (
      'Monthly basic pay, drill pay, BAS and BAH for every grade and years of service. Choose a 2027 raise to '
          'compare. Figures are built from the official DFAS January 2026 tables.',
      result,
      Column(
        children: [
          InsetSection(
            header: 'Service',
            dividerIndent: 16,
            children: [
              _PickRow(
                label: '2027 Raise',
                value: _raises[raise]!,
                onTap: () => _pick('2027 Raise', _raises, raise, (v) => raise = v),
              ),
              _SegRow<bool>(
                label: 'Component',
                value: reserve,
                segments: const {false: 'Active Duty', true: 'Guard or Reserve'},
                onChanged: (v) => setState(() => reserve = v),
              ),
              _PickRow(
                label: 'Pay Grade',
                value: grade,
                onTap: () => _pick('Pay Grade', {for (final g in p.grades) g: g}, grade, (v) => grade = v),
              ),
              _PickRow(
                label: 'Years of Service',
                value: p.years[yos],
                onTap: () => _pick(
                  'Years of Service',
                  {for (var i = 0; i < p.years.length; i++) i: p.years[i]},
                  yos,
                  (v) => yos = v,
                ),
              ),
            ],
          ),
          InsetSection(
            header: 'Housing',
            footer: 'BAH and BAS are tax-free. BAH shown is the 2027 rate for the area.',
            dividerIndent: 16,
            children: [
              _SegRow<bool>(
                label: 'Dependents',
                value: withDeps,
                segments: const {true: 'With', false: 'Without'},
                onChanged: (v) => setState(() => withDeps = v),
              ),
              _PickRow(label: 'BAH Area', value: bahOptions[bahCode] ?? '', onTap: () => _pickArea(bahOptions)),
              if (bahCode == 'other')
                _NumRow(
                  label: 'Your BAH',
                  prefix: '\$',
                  suffix: '/mo',
                  value: ownBah,
                  onChanged: (v) => setState(() => ownBah = v),
                ),
            ],
          ),
          if (reserve)
            InsetSection(
              header: 'Guard and Reserve',
              footer:
                  'Each drill period pays 1/30 of monthly basic pay. A drill weekend is usually 4 periods. On annual '
                  'training, members earn a full day of basic pay plus BAS and BAH for each day.',
              dividerIndent: 16,
              children: [
                _NumRow(label: 'Drills a Year', value: drills, onChanged: (v) => setState(() => drills = v)),
                _NumRow(label: 'Annual Training Days', value: atDays, onChanged: (v) => setState(() => atDays = v)),
              ],
            ),
          Padding(
            padding: const EdgeInsets.fromLTRB(kGutter + 16, 0, kGutter, 7),
            child: Align(
              alignment: Alignment.centerLeft,
              child: Caption(raise == PayRaise.none ? 'Monthly Basic Pay, 2026' : 'Monthly Basic Pay, 2027 Estimate'),
            ),
          ),
          DataTableView(table: table, highlightRow: reversed.indexOf(grade)),
          Padding(
            padding: const EdgeInsets.fromLTRB(kGutter + 16, 0, kGutter + 16, 22),
            child: Text(
              '2027 rates are estimates until DFAS publishes the official table, usually in early January. Raises '
              'are applied to the January 2026 DFAS table and rounded to the nearest 10 cents. Pay for O-7 through '
              'O-10 is capped at ${_usd2(p.cap)} a month. Not an official pay statement.',
              style: context.t.labelSmall?.copyWith(color: context.c.secondaryLabel, height: 1.4),
            ),
          ),
        ],
      ),
    );
  }
}

class _Result extends StatelessWidget {
  const _Result({required this.label, required this.value, required this.rows, this.sub});
  final String label;
  final String value;
  final String? sub;
  final List<(String, String)> rows;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return AppleCard(
      padding: const EdgeInsets.fromLTRB(18, 18, 18, 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Caption(label),
          const SizedBox(height: 4),
          Text(
            value,
            style: context.t.displayMedium?.copyWith(color: c.tint, fontFeatures: const [FontFeature.tabularFigures()]),
          ),
          if (sub != null)
            Padding(
              padding: const EdgeInsets.only(top: 2),
              child: Text(sub!, style: context.t.bodyMedium?.copyWith(color: c.secondaryLabel)),
            ),
          const SizedBox(height: 8),
          for (final (k, v) in rows) ...[
            Container(height: 0.5, color: c.separator),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 9),
              child: Row(
                children: [
                  Expanded(
                    child: Text(k, style: context.t.bodyMedium?.copyWith(color: c.secondaryLabel)),
                  ),
                  const SizedBox(width: 12),
                  Flexible(
                    child: Text(
                      v,
                      textAlign: TextAlign.end,
                      style: context.t.titleSmall?.copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// "Label ........ value" numeric input row, as in iOS Settings.
class _NumRow extends StatelessWidget {
  const _NumRow({
    super.key,
    required this.label,
    required this.value,
    required this.onChanged,
    this.prefix,
    this.suffix,
  });
  final String label;
  final double value;
  final ValueChanged<double> onChanged;
  final String? prefix;
  final String? suffix;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 11, 16, 11),
      child: Row(
        children: [
          Expanded(child: Text(label, style: context.t.bodyLarge)),
          if (prefix != null) Text(prefix!, style: context.t.bodyLarge?.copyWith(color: c.secondaryLabel)),
          ConstrainedBox(
            constraints: const BoxConstraints(minWidth: 24, maxWidth: 130),
            child: IntrinsicWidth(
              child: TextFormField(
                initialValue: _num(value),
                textAlign: TextAlign.end,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                // Commas too: the decimal key is "," in many regions, and pasted amounts use them.
                inputFormatters: [
                  FilteringTextInputFormatter.allow(RegExp(r'[0-9.,]')),
                  LengthLimitingTextInputFormatter(12),
                ],
                style: context.t.bodyLarge?.copyWith(color: c.secondaryLabel),
                // The iPhone number pad has no Done key: tapping elsewhere closes it.
                onTapOutside: (_) => FocusManager.instance.primaryFocus?.unfocus(),
                onChanged: (v) {
                  final n = parseCalcNumber(v);
                  onChanged(suffix != null && suffix!.startsWith('%') ? n.clamp(0, 100).toDouble() : n);
                },
              ),
            ),
          ),
          if (suffix != null)
            Padding(
              padding: const EdgeInsets.only(left: 2),
              child: Text(suffix!, style: context.t.bodyLarge?.copyWith(color: c.tertiaryLabel)),
            ),
        ],
      ),
    );
  }
}

class _SegRow<T extends Object> extends StatelessWidget {
  const _SegRow({required this.label, required this.value, required this.segments, required this.onChanged});
  final String label;
  final T value;
  final Map<T, String> segments;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: context.t.bodyLarge),
        const SizedBox(height: 8),
        AppleSegmented<T>(value: value, segments: segments, onChanged: onChanged),
      ],
    ),
  );
}

class _SwitchRow extends StatelessWidget {
  const _SwitchRow({required this.label, required this.value, required this.onChanged});
  final String label;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(16, 7, 12, 7),
    child: Row(
      children: [
        Expanded(child: Text(label, style: context.t.bodyLarge)),
        CupertinoSwitch(value: value, activeTrackColor: context.c.green, onChanged: onChanged),
      ],
    ),
  );
}

/// A tappable row that opens a wheel picker; the current choice shows on the right.
class _PickRow extends StatelessWidget {
  const _PickRow({required this.label, required this.value, required this.onTap});
  final String label;
  final String value;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 11, 16, 11),
        child: Row(
          children: [
            Text(label, style: context.t.bodyLarge),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                value,
                textAlign: TextAlign.end,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: context.t.bodyLarge?.copyWith(color: c.secondaryLabel),
              ),
            ),
            const SizedBox(width: 4),
            Icon(CupertinoIcons.chevron_up_chevron_down, size: 15, color: c.tertiaryLabel),
          ],
        ),
      ),
    );
  }
}

/// Text input row with tappable suggestions under it (California place names).
class _TextRow extends StatelessWidget {
  const _TextRow({required this.label, required this.value, required this.onChanged, this.suggestions = const []});
  final String label;
  final String value;
  final ValueChanged<String> onChanged;
  final List<String> suggestions;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final exact = suggestions.any((s) => s.toLowerCase() == value.trim().toLowerCase());
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 11, 16, 11),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Text(label, style: context.t.bodyLarge),
              const SizedBox(width: 12),
              Expanded(
                child: _SyncedField(value: value, onChanged: onChanged),
              ),
            ],
          ),
          if (!exact && suggestions.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                alignment: WrapAlignment.end,
                children: [
                  for (final s in suggestions)
                    CupertinoButton(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      minimumSize: const Size(0, 30),
                      color: c.fill,
                      borderRadius: BorderRadius.circular(15),
                      onPressed: () {
                        FocusScope.of(context).unfocus();
                        onChanged(s);
                      },
                      child: Text(s, style: context.t.labelMedium?.copyWith(color: c.tint)),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

/// A text field whose text follows [value] when it is changed from outside (a tapped suggestion).
class _SyncedField extends StatefulWidget {
  const _SyncedField({required this.value, required this.onChanged});
  final String value;
  final ValueChanged<String> onChanged;

  @override
  State<_SyncedField> createState() => _SyncedFieldState();
}

class _SyncedFieldState extends State<_SyncedField> {
  late final TextEditingController _c = TextEditingController(text: widget.value);

  @override
  void didUpdateWidget(_SyncedField old) {
    super.didUpdateWidget(old);
    if (widget.value != _c.text) {
      _c.value = TextEditingValue(
        text: widget.value,
        selection: TextSelection.collapsed(offset: widget.value.length),
      );
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => TextField(
    controller: _c,
    textAlign: TextAlign.end,
    textCapitalization: TextCapitalization.words,
    autocorrect: false,
    style: context.t.bodyLarge?.copyWith(color: context.c.secondaryLabel),
    decoration: const InputDecoration.collapsed(hintText: 'City or ZIP code'),
    onChanged: widget.onChanged,
  );
}
