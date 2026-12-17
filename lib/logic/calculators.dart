import 'dart:math' as math;

/// Calculator math, ported 1:1 from veteransresourcenetwork.org/calculators.
/// Estimates only, for education.

enum VaLoanType { purchase, cashout, irrrl }

enum VaLoanUse { first, subsequent }

/// VA funding fee percentage (VA rates effective April 7, 2023).
double fundingFeeRate({
  required VaLoanType type,
  required VaLoanUse use,
  required double downPct,
  required bool exempt,
}) {
  if (exempt) return 0;
  if (type == VaLoanType.irrrl) return 0.5;
  if (type == VaLoanType.cashout) return use == VaLoanUse.first ? 2.15 : 3.3;
  if (downPct >= 10) return 1.25;
  if (downPct >= 5) return 1.5;
  return use == VaLoanUse.first ? 2.15 : 3.3;
}

/// Monthly principal & interest payment.
double monthlyPayment(double principal, double ratePct, int years) {
  final r = ratePct / 100 / 12;
  final k = years * 12;
  if (k <= 0) return 0;
  if (r == 0) return principal / k;
  return principal * r / (1 - math.pow(1 + r, -k));
}

class PaymentResult {
  const PaymentResult({
    required this.principalInterest,
    required this.tax,
    required this.insurance,
    required this.hoa,
    required this.fundingFee,
    required this.fundingFeeRate,
    required this.loanAmount,
  });
  final double principalInterest;
  final double tax;
  final double insurance;
  final double hoa;
  final double fundingFee;
  final double fundingFeeRate;
  final double loanAmount;
  double get total => principalInterest + tax + insurance + hoa;
}

PaymentResult vaPayment({
  required double price,
  required double downPct,
  required double ratePct,
  required int years,
  required double taxRatePct,
  required double insurancePerYear,
  required double hoaPerMonth,
  required VaLoanUse use,
  required bool exempt,
}) {
  final base = price * (1 - downPct / 100);
  final rate = fundingFeeRate(type: VaLoanType.purchase, use: use, downPct: downPct, exempt: exempt);
  final fee = base * rate / 100;
  final loan = base + fee;
  return PaymentResult(
    principalInterest: monthlyPayment(loan, ratePct, years),
    tax: price * taxRatePct / 100 / 12,
    insurance: insurancePerYear / 12,
    hoa: hoaPerMonth,
    fundingFee: fee,
    fundingFeeRate: rate,
    loanAmount: loan,
  );
}

class FundingFeeResult {
  const FundingFeeResult(this.rate, this.loanAmount);
  final double rate;
  final double loanAmount;
  double get fee => loanAmount * rate / 100;
}

FundingFeeResult vaFundingFee({
  required VaLoanType type,
  required VaLoanUse use,
  required double priceOrBase,
  required double downPct,
  required bool exempt,
}) {
  final down = type == VaLoanType.purchase ? downPct : 0.0;
  final loan = priceOrBase * (1 - down / 100);
  return FundingFeeResult(fundingFeeRate(type: type, use: use, downPct: down, exempt: exempt), loan);
}

class AffordResult {
  const AffordResult(this.grossIncome, this.maxPayment, this.availableForHousing, this.homePrice);
  final double grossIncome;
  final double maxPayment;
  final double availableForHousing;
  final double homePrice;
}

/// Buying power using VA's 41% debt-to-income guideline, BAH counted as income.
AffordResult buyingPower({
  required double basePay,
  required double bahAndOther,
  required double monthlyDebts,
  required double ratePct,
  required double taxRatePct,
  required double insuranceHoa,
}) {
  final income = basePay + bahAndOther;
  final max = income * 0.41;
  final house = math.max(0.0, max - monthlyDebts);
  final r = ratePct / 100 / 12;
  const k = 360;
  final taxRate = taxRatePct / 100 / 12;
  final factor = (r == 0 ? 1 / k : r / (1 - math.pow(1 + r, -k))) * 1.0215 + taxRate;
  final price = math.max(0.0, (house - insuranceHoa) / factor);
  return AffordResult(income, max, house, price);
}

class RatingResult {
  const RatingResult(this.exact, this.rounded);
  final int exact;
  final int rounded;
  bool get fundingFeeExempt => rounded >= 10;
}

/// VA combined ratings ("VA math"); bilateral factor not included.
RatingResult combinedRating(Iterable<double> ratings) {
  final vals = ratings.map((v) => v.clamp(0, 100).toDouble()).where((v) => v > 0).toList()
    ..sort((a, b) => b.compareTo(a));
  if (vals.isEmpty) return const RatingResult(0, 0);
  var combined = 0;
  for (final v in vals) {
    combined = _jsRound(combined + (100 - combined) * v / 100);
  }
  return RatingResult(combined, _jsRound(combined / 10) * 10);
}

/// JavaScript Math.round semantics (half rounds toward +infinity).
int _jsRound(num x) => (x + 0.5).floor();

// ---------------------------------------------------------------------------
// California SB 296 disabled veterans' property tax exemption (website calculator 5).
// Amounts come from assets/content/calculators.json (refreshed from the website).

class Sb296Data {
  const Sb296Data({
    required this.counties,
    required this.rates,
    required this.places,
    required this.zips,
    required this.defaultPlace,
    required this.incomeLimit,
    required this.lowIncomeCap,
    required this.floorUnder,
    required this.floor,
    required this.basicCap,
    required this.priorIncomeLimit,
    required this.priorLowIncome,
    required this.priorBasic,
    required this.homeownersExemption,
  });

  final List<String> counties;

  /// Average property tax rate (%) for each county, same order as [counties].
  final List<double> rates;

  /// Lowercase place name to (display name, county index).
  final Map<String, (String, int)> places;

  /// ZIP ranges: (first, last, county index).
  final List<(int, int, int)> zips;
  final String defaultPlace;
  final double incomeLimit, lowIncomeCap, floorUnder, floor, basicCap;
  final double priorIncomeLimit, priorLowIncome, priorBasic, homeownersExemption;

  factory Sb296Data.fromJson(Map<String, dynamic> j) {
    double d(String k) => (j[k] as num).toDouble();
    return Sb296Data(
      counties: [for (final c in j['counties'] as List) c as String],
      rates: [for (final r in j['rates'] as List) (r as num).toDouble()],
      places: {
        for (final e in (j['places'] as Map<String, dynamic>).entries) e.key.toLowerCase(): (e.key, e.value as int),
      },
      zips: [for (final z in j['zips'] as List) ((z as List)[0] as int, z[1] as int, z[2] as int)],
      defaultPlace: j['defaultPlace'] as String,
      incomeLimit: d('incomeLimit'),
      lowIncomeCap: d('lowIncomeCap'),
      floorUnder: d('floorUnder'),
      floor: d('floor'),
      basicCap: d('basicCap'),
      priorIncomeLimit: d('priorIncomeLimit'),
      priorLowIncome: d('priorLowIncome'),
      priorBasic: d('priorBasic'),
      homeownersExemption: d('homeownersExemption'),
    );
  }

  /// County index for a California place name or 5-digit ZIP code, or null if unknown.
  int? countyFor(String query) {
    final q = query.trim();
    if (q.isEmpty) return null;
    if (RegExp(r'^\d{5}$').hasMatch(q)) {
      final x = int.parse(q);
      for (final (lo, hi, county) in zips) {
        if (x >= lo && x <= hi) return county;
      }
      return null;
    }
    return places[q.toLowerCase()]?.$2;
  }

  /// Place names starting with [prefix], for search suggestions.
  List<String> suggest(String prefix, {int limit = 6}) {
    final p = prefix.trim().toLowerCase();
    if (p.length < 2 || RegExp(r'^\d').hasMatch(p)) return const [];
    return [
      for (final e in places.entries)
        if (e.key.startsWith(p)) e.value.$1,
    ].take(limit).toList();
  }
}

class Sb296Result {
  const Sb296Result({
    required this.eligible,
    required this.tier,
    required this.exemption,
    required this.taxable,
    required this.taxWith,
    required this.taxWithout,
    required this.mello,
    required this.loanAmount,
    required this.financedFee,
    required this.principalInterest,
    required this.insuranceHoa,
    required this.yearsLeft,
  });

  final bool eligible;
  final String tier;
  final double exemption, taxable, taxWith, taxWithout, mello;
  final double loanAmount, principalInterest, insuranceHoa;
  final bool financedFee;

  /// Lien years left through 2031, counting the chosen year (0 under prior law).
  final int yearsLeft;

  double get paymentWith => principalInterest + taxWith / 12 + insuranceHoa;
  double get paymentWithout => principalInterest + taxWithout / 12 + insuranceHoa;
  double get monthlySavings => (taxWithout - taxWith) / 12;
}

String _money0(double x) {
  final s = x.round().toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');
  return '\$$s';
}

/// Exemption amount and the tier that applies (same rules as the website).
(double, String) sb296Exemption(Sb296Data d, {required double assessed, required double income, required int year}) {
  if (year >= 2027) {
    if (income <= d.incomeLimit) {
      return (
        math.min(assessed, d.lowIncomeCap),
        'Low-income: 100% of assessed value, up to ${_money0(d.lowIncomeCap)}',
      );
    }
    if (assessed < d.floorUnder) {
      return (math.min(assessed, d.floor), 'Basic: ${_money0(d.floor)} (assessed under ${_money0(d.floorUnder)})');
    }
    return (
      math.min(assessed * 0.5, d.basicCap),
      assessed > d.basicCap * 2 ? 'Basic: capped at ${_money0(d.basicCap)}' : 'Basic: 50% of assessed value',
    );
  }
  return income <= d.priorIncomeLimit
      ? (math.min(assessed, d.priorLowIncome), 'Low-income (prior law): up to ${_money0(d.priorLowIncome)}')
      : (math.min(assessed, d.priorBasic), 'Basic (prior law): up to ${_money0(d.priorBasic)}');
}

Sb296Result sb296({
  required Sb296Data data,
  required bool eligible,
  required int year,
  required double income,
  required double assessed,
  required double taxRatePct,
  required double mello,
  required double down,
  required double ratePct,
  required int years,
  required double fundingFeePct,
  required double insurancePerYear,
  required double hoaPerMonth,
}) {
  final (exemption, tier) = eligible
      ? sb296Exemption(data, assessed: assessed, income: income, year: year)
      : (0.0, 'Not eligible: the ${_money0(data.homeownersExemption)} homeowners exemption applies instead');
  final rate = taxRatePct / 100;
  final taxable = math.max(0.0, assessed - (eligible ? exemption : data.homeownersExemption));
  final taxWith = taxable * rate + mello;
  final taxWithout = math.max(0.0, assessed - data.homeownersExemption) * rate + mello;
  final loan = math.max(0.0, assessed - down) * (1 + fundingFeePct / 100);
  return Sb296Result(
    eligible: eligible,
    tier: tier,
    exemption: exemption,
    taxable: taxable,
    taxWith: taxWith,
    taxWithout: taxWithout,
    mello: mello,
    loanAmount: loan,
    financedFee: fundingFeePct > 0,
    principalInterest: monthlyPayment(loan, ratePct, years),
    insuranceHoa: insurancePerYear / 12 + hoaPerMonth,
    yearsLeft: year >= 2027 ? 2031 - year + 1 : 0,
  );
}

// ---------------------------------------------------------------------------
// 2027 military pay (website calculator 6). Built from the January 2026 DFAS table.

enum PayRaise { ndaa, president, formula, none }

class PayData {
  const PayData({
    required this.grades,
    required this.years,
    required this.table,
    required this.bah,
    required this.cap,
    required this.basEnlisted,
    required this.basOfficer,
  });

  final List<String> grades;

  /// Years-of-service column labels ("2 or less", "Over 2", ...).
  final List<String> years;

  /// 2026 monthly basic pay by grade, one value per [years] column (0 = not paid).
  final Map<String, List<double>> table;
  final List<BahArea> bah;
  final double cap, basEnlisted, basOfficer;

  factory PayData.fromJson(Map<String, dynamic> j) => PayData(
    grades: [for (final g in j['grades'] as List) g as String],
    years: [for (final y in j['years'] as List) y as String],
    table: {
      for (final e in (j['table'] as Map<String, dynamic>).entries)
        e.key: [for (final v in e.value as List) (v as num).toDouble()],
    },
    bah: [for (final b in j['bah'] as List) BahArea.fromJson(b as Map<String, dynamic>)],
    cap: (j['cap'] as num).toDouble(),
    basEnlisted: (j['basEnlisted'] as num).toDouble(),
    basOfficer: (j['basOfficer'] as num).toDouble(),
  );

  /// Raise percentage for a grade under a scenario.
  static double raisePct(String grade, PayRaise raise) {
    final o4Up = RegExp(r'^O-(4|5|6|7|8|9|10)$').hasMatch(grade);
    switch (raise) {
      case PayRaise.none:
        return 0;
      case PayRaise.formula:
        return 3.6;
      case PayRaise.ndaa:
        return o4Up ? 5 : 6;
      case PayRaise.president:
        if (o4Up) return 5;
        return RegExp(r'^E-[1-5]$').hasMatch(grade) ? 7 : 6;
    }
  }

  /// Monthly basic pay, rounded to 10 cents, capped for general officers. 0 = not paid.
  double rate(String grade, int yearsIndex, PayRaise raise) {
    final v = table[grade]?[yearsIndex] ?? 0;
    if (v == 0) return 0;
    var r = _jsRound(v * (1 + raisePct(grade, raise) / 100) * 10) / 10;
    if (RegExp(r'^O-(7|8|9|10)$').hasMatch(grade)) r = math.min(r, cap);
    return r;
  }

  double bas(String grade) => grade.startsWith('E-') ? basEnlisted : basOfficer;
}

class BahArea {
  const BahArea(this.code, this.name, this.withDependents, this.withoutDependents);
  final String code;
  final String name;
  final List<double> withDependents;
  final List<double> withoutDependents;

  factory BahArea.fromJson(Map<String, dynamic> j) => BahArea(
    j['code'] as String,
    j['name'] as String,
    [for (final v in j['with'] as List) (v as num).toDouble()],
    [for (final v in j['without'] as List) (v as num).toDouble()],
  );
}
