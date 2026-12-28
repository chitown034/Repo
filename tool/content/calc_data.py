"""Extract the data behind two website calculators into assets/content/calculators.json.

- SB 296 disabled veterans' property tax exemption: county names and tax rates, place names,
  ZIP ranges, and the exemption amounts.
- 2027 military pay: the DFAS pay table, BAS, the pay cap and the BAH areas.

The math lives in lib/logic/calculators.dart. If the website changes a number this script
reads, the new number flows into the app on the next refresh. If the website changes its
script shape, this fails loudly instead of writing bad data.

Usage: python3 -I calc_data.py <calculators.html> <out.json>
"""
import json
import re
import sys

from bs4 import BeautifulSoup


def script_with(soup, marker):
    for sc in soup.find_all("script"):
        t = sc.string or ""
        if marker in t:
            return t
    raise SystemExit(f"calc_data: no script containing {marker!r}")


def js_value(src, name):
    """The JSON literal assigned to `name` (array, object or string)."""
    m = re.search(r"(?:var\s+|,\s*)" + re.escape(name) + r"\s*=\s*", src)
    if not m:
        raise SystemExit(f"calc_data: {name} not found")
    i = m.end()
    opener = src[i]
    if opener == '"':
        j = i + 1
        while src[j] != '"':
            j += 2 if src[j] == "\\" else 1
        return json.loads(src[i:j + 1])
    close = {"[": "]", "{": "}"}[opener]
    depth, j, in_str = 0, i, False
    while True:
        ch = src[j]
        if in_str:
            if ch == "\\":
                j += 1
            elif ch == '"':
                in_str = False
        elif ch == '"':
            in_str = True
        elif ch == opener:
            depth += 1
        elif ch == close:
            depth -= 1
            if depth == 0:
                break
        j += 1
    text = src[i:j + 1].replace("'", '"')
    return json.loads(text)


def number(src, pattern):
    m = re.search(pattern, src)
    if not m:
        raise SystemExit(f"calc_data: pattern {pattern!r} not found")
    return float(m.group(1))


def sb296(src):
    places_src = re.search(r'"(0=[^"]+)"\.split\(\'~\'\)', src)
    zips_src = re.search(r'var ZR="([^"]+)"', src)
    if not places_src or not zips_src:
        raise SystemExit("calc_data: SB 296 place or ZIP data not found")
    # Same rule as the website: keyed by lowercase name, a later county wins.
    by_lower = {}
    for part in places_src.group(1).split("~"):
        idx, names = part.split("=", 1)
        for nm in names.split(","):
            by_lower[nm.lower()] = (nm, int(idx))
    places = {nm: idx for nm, idx in by_lower.values()}
    zips = []
    for part in zips_src.group(1).split(";"):
        rng, county = part.split(":")
        lo, _, span = rng.partition("-")
        zips.append([int(lo), int(lo) + (int(span) if span else 0), int(county)])
    ex = src[src.index("function ex("):src.index("var last")]
    nums = [float(x) for x in re.findall(r"\b\d{5,7}\b", ex)]
    # Order in the website's ex(): 2027 income limit, low-income cap, floor threshold,
    # floor, basic cap, (1000000 again), prior-law income limit, prior low-income, prior basic.
    want = [83474, 1000000, 371778, 185889, 500000, 1000000, 81131, 271009, 180671]
    if len(nums) < len(want):
        raise SystemExit(f"calc_data: SB 296 exemption amounts changed shape: {nums}")
    lim, cap_low, floor_under, floor, cap_basic, _, prior_lim, prior_low, prior_basic = nums[:9]
    if nums[:9] != [float(x) for x in want]:
        print(f"calc_data: note, SB 296 amounts changed on the website: {nums[:9]}")
    return {
        "counties": js_value(src, "CN"),
        "rates": js_value(src, "CR"),
        "places": places,
        "zips": zips,
        "defaultPlace": re.search(r"\$\('sb-q'\)\.value='([^']+)'", src).group(1),
        "incomeLimit": lim,
        "lowIncomeCap": cap_low,
        "floorUnder": floor_under,
        "floor": floor,
        "basicCap": cap_basic,
        "priorIncomeLimit": prior_lim,
        "priorLowIncome": prior_low,
        "priorBasic": prior_basic,
        "homeownersExemption": number(ex + src, r"\?exm:(\d+)\)"),
    }


def packed_bah(src):
    """BAH rates packed as "CODE|Name|base36,...;..." (each value times a multiplier)."""
    m = re.search(r'B=\(function\(\)\{var o=\{\};"([^"]+)"\.split\(";"\)', src)
    if not m:
        return None
    mult = int(number(src, r"parseInt\(x,36\)\*(\d+)"))
    split = int(number(src, r"w:v\.slice\(0,(\d+)\)"))
    out = {}
    for row in m.group(1).split(";"):
        code, name, vals = row.split("|")
        v = [int(x, 36) * mult for x in vals.split(",")]
        out[code] = {"n": name, "w": v[:split], "o": v[split:]}
    return out


def pay(src):
    bah = packed_bah(src) or js_value(src, "B")
    return {
        "grades": js_value(src, "G"),
        "years": js_value(src, "YL"),
        "table": js_value(src, "T"),
        "bah": [{"code": k, "name": v["n"], "with": v["w"], "without": v["o"]} for k, v in bah.items()],
        "cap": number(src, r"CAP=([\d.]+)"),
        "basEnlisted": number(src, r"BASE=([\d.]+)"),
        "basOfficer": number(src, r"BASO=([\d.]+)"),
    }


def main():
    soup = BeautifulSoup(open(sys.argv[1], encoding="utf-8"), "html.parser")
    out = {"sb296": sb296(script_with(soup, "sb-county")), "pay2027": pay(script_with(soup, "py-bah"))}
    json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, separators=(",", ":"))
    s, p = out["sb296"], out["pay2027"]
    print(f"calc_data: {len(s['counties'])} counties, {len(s['places'])} places, {len(s['zips'])} ZIP ranges, "
          f"{len(p['grades'])} pay grades, {len(p['bah'])} BAH areas")


if __name__ == "__main__":
    main()
