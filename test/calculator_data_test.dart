import 'dart:convert';
import 'dart:io';

import 'package:active_duty/data/calculator_data.dart';
import 'package:active_duty/logic/calculators.dart';
import 'package:flutter_test/flutter_test.dart';

/// Expected values were produced by running the website's own calculator scripts.
void main() {
  final data = CalculatorData.parse(
    jsonDecode(File('assets/content/calculators.json').readAsStringSync()) as Map<String, dynamic>,
  );
  final d = data.sb296;

  Sb296Result run({
    bool eligible = true,
    int year = 2027,
    double income = 90000,
    double assessed = 750000,
    double rate = 1.183,
    double mello = 2400,
    double down = 0,
    double fee = 0,
    int term = 30,
    double ir = 6.25,
    double ins = 1800,
    double hoa = 0,
  }) => sb296(
    data: d,
    eligible: eligible,
    year: year,
    income: income,
    assessed: assessed,
    taxRatePct: rate,
    mello: mello,
    down: down,
    ratePct: ir,
    years: term,
    fundingFeePct: fee,
    insurancePerYear: ins,
    hoaPerMonth: hoa,
  );

  group('SB 296 property tax', () {
    test('place names and ZIP codes find the county', () {
      expect(d.counties, hasLength(58));
      expect(d.counties[d.countyFor('Temecula')!], 'Riverside');
      expect(d.counties[d.countyFor('san diego')!], 'San Diego');
      expect(d.counties[d.countyFor('92101')!], 'San Diego');
      expect(d.counties[d.countyFor('90012')!], 'Los Angeles');
      expect(d.countyFor('Atlantis'), isNull);
      expect(d.suggest('Murr'), contains('Murrieta'));
    });

    test('basic 50% tier', () {
      final r = run();
      expect(r.tier, 'Basic: 50% of assessed value');
      expect(r.exemption, 375000);
      expect(r.taxWith, closeTo(6836.25, 0.01));
      expect(r.taxWithout, closeTo(11189.69, 0.01));
      expect(r.paymentWith, closeTo(5337.5665, 0.001));
      expect(r.monthlySavings, closeTo(362.7867, 0.001));
      expect(r.yearsLeft, 5);
    });

    test('low-income tier', () {
      final r = run(income: 60000);
      expect(r.tier, 'Low-income: 100% of assessed value, up to \$1,000,000');
      expect(r.taxWith, 2400);
      expect(r.monthlySavings, closeTo(732.4742, 0.001));
    });

    test('floor for lower values, with a financed funding fee', () {
      final r = run(
        year: 2028,
        assessed: 300000,
        rate: 1.1,
        mello: 0,
        down: 10000,
        fee: 2.15,
        term: 15,
        ir: 6,
        ins: 1200,
        hoa: 50,
      );
      expect(r.tier, 'Basic: \$185,889 (assessed under \$371,778)');
      expect(r.loanAmount, closeTo(296235, 0.01));
      expect(r.principalInterest, closeTo(2499.7993, 0.001));
      expect(r.paymentWith, closeTo(2754.4010, 0.001));
    });

    test('cap above \$1,000,000, prior law, and not eligible', () {
      expect(run(assessed: 1500000, rate: 1.2, mello: 0).tier, 'Basic: capped at \$500,000');
      expect(run(assessed: 1500000, rate: 1.2, mello: 0).monthlySavings, closeTo(493, 0.001));
      final prior = run(year: 2026);
      expect(prior.tier, 'Basic (prior law): up to \$180,671');
      expect(prior.taxWith, closeTo(9135.16207, 0.0001));
      expect(prior.yearsLeft, 0);
      final no = run(eligible: false);
      expect(no.taxable, 743000);
      expect(no.monthlySavings, 0);
    });
  });

  group('2027 military pay', () {
    final p = data.pay;
    test('raises and caps match the website', () {
      expect(p.grades, hasLength(27));
      expect(p.years, hasLength(22));
      expect(p.rate('E-5', 4, PayRaise.ndaa), 4356.6);
      expect(p.rate('E-5', 4, PayRaise.president), 4397.7);
      expect(p.rate('O-4', 10, PayRaise.ndaa), 11035.4);
      expect(p.rate('O-8', 15, PayRaise.formula), 18999.9);
      expect(p.rate('W-2', 6, PayRaise.none), 6282.6);
      expect(p.rate('E-1', 0, PayRaise.president), 2575.7);
      expect(p.rate('O-10', 0, PayRaise.ndaa), 0);
      expect(p.rate('O-10', 12, PayRaise.ndaa), 18999.9);
    });

    test('BAH areas', () {
      final sd = p.bah.firstWhere((a) => a.code == 'CA038');
      expect(sd.name, 'San Diego, CA');
      expect(p.bah.length, 338);
      expect(sd.withDependents[p.grades.indexOf('E-5')], 3945);
      expect(p.bah.firstWhere((a) => a.code == 'CA041').withoutDependents[p.grades.indexOf('O-3')], 3564);
    });
  });
}
