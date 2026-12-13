import 'dart:convert';

import 'package:flutter/services.dart';

import '../logic/calculators.dart';

/// Data for the website's property tax and military pay calculators
/// (assets/content/calculators.json, refreshed by tool/content/refresh.sh).
class CalculatorData {
  const CalculatorData(this.sb296, this.pay);
  final Sb296Data sb296;
  final PayData pay;

  static Future<CalculatorData>? _loading;

  static Future<CalculatorData> load([AssetBundle? bundle]) => _loading ??= (bundle ?? rootBundle)
      .loadString('assets/content/calculators.json')
      .then((s) => parse(jsonDecode(s) as Map<String, dynamic>));

  static CalculatorData parse(Map<String, dynamic> j) => CalculatorData(
    Sb296Data.fromJson(j['sb296'] as Map<String, dynamic>),
    PayData.fromJson(j['pay2027'] as Map<String, dynamic>),
  );
}
