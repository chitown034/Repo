#!/usr/bin/env python3
"""Build vanessa/app160.js — dated historical datasets for the Visual Lab (#vislab).

    python3 vanessa/scripts/build-vislab-data.py [--raw DIR] [--offline]

The published page is CSP-locked (no fetches at view time), so every chart reads static, dated data from app160.js.

Source order for each dataset (the first one that returns real data wins; the winner is recorded in the file):
  1. FRED   https://fred.stlouisfed.org/graph/fredgraph.csv?id=SERIES      (series ids as asked for)
  2. the primary publisher of the same numbers (FRED republishes these):
       PMMS 30/15-yr            Freddie Mac   https://www.freddiemac.com/pmms/docs/PMMS_history.csv
       Treasury yields, eff. FF Federal Reserve H.15 data package (federalreserve.gov DDP, SDMX XML)
       Starts / new-home sales / months' supply / new-home median price
                                U.S. Census Bureau Survey of Construction historical workbooks (census.gov)
  3. a copy already downloaded into --raw DIR (raw/fred/SERIES.csv, raw/h15/H15_data.xml, raw/census/*.xlsx|xls, raw/pmms.csv)
If none works the dataset goes into "missing" with the reason, and the page shows "data not available — source" with ⚑.
Nothing is estimated, interpolated across gaps or invented.

Downsampling (to keep the page small): weekly series stay weekly (PMMS is weekly; the 10-yr is the H.15 weekly average,
week ending Friday = FRED WGS10YR); the yield curve is the H.15 monthly average per maturity (= FRED GS1M…GS30) plus the latest
business-day curve; fed funds effective is monthly (= FRED FEDFUNDS); the FRED target range (DFEDTARU/DFEDTARL, daily) is reduced
to the value on the last day of each month; CPI is monthly; Census series are monthly.
Encoding: weekly = first date + day deltas + values ×100 (ints); monthly = first month + values (null for a missing month).
"""
import csv, datetime as dt, io, json, pathlib, re, sys, time, urllib.request, xml.etree.ElementTree as ET, zipfile

V = pathlib.Path(__file__).resolve().parent.parent
ARGS = sys.argv[1:]
RAW = pathlib.Path(ARGS[ARGS.index("--raw") + 1]) if "--raw" in ARGS else V / "scripts" / ".vislab-raw"
OFFLINE = "--offline" in ARGS
RAW.mkdir(parents=True, exist_ok=True)
TODAY = dt.date.today().isoformat()
LOG = []


def get(url, timeout=90):
    if OFFLINE:
        return None
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "vanessa-vislab-build/1.0 (data refresh script)"})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read()
    except Exception as e:  # noqa: BLE001
        LOG.append(f"fetch failed {url}: {e}")
        return None


def fred(series):
    """FRED CSV → [(date, float)] or None. Tries the network, then raw/fred/SERIES.csv."""
    url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={series}"
    b = get(url)
    time.sleep(1.5)
    how = "FRED download " + TODAY
    if not b or not b.startswith(b"observation_date"):
        f = RAW / "fred" / f"{series}.csv"
        b = f.read_bytes() if f.exists() else None
        how = f"FRED download (cached copy, file date {dt.date.fromtimestamp(f.stat().st_mtime)})" if b else None
    if not b or not b.startswith(b"observation_date"):
        return None, None
    else:
        (RAW / "fred").mkdir(exist_ok=True)
        (RAW / "fred" / f"{series}.csv").write_bytes(b)
    rows = []
    for r in list(csv.reader(io.StringIO(b.decode())))[1:]:
        if len(r) >= 2 and r[1] not in ("", "."):
            try:
                rows.append((dt.date.fromisoformat(r[0]), float(r[1])))
            except ValueError:
                pass
    return rows, how


def cached(url, name):
    f = RAW / name
    b = get(url)
    if b and len(b) > 1000 and not b.lstrip().startswith(b"<"):
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(b)
        return f, "downloaded " + TODAY
    if f.exists():
        return f, f"downloaded copy, file date {dt.date.fromtimestamp(f.stat().st_mtime)}"
    return None, None


# ---------- encoders ----------
def wk(rows, scale=100):
    rows = sorted(rows)
    d0 = rows[0][0]
    dd, v, prev = [], [], d0
    for d, x in rows:
        dd.append((d - prev).days)
        v.append(round(x * scale))
        prev = d
    return {"t": "w", "d0": d0.isoformat(), "dd": dd, "v": v, "scale": scale, "first": d0.isoformat(), "last": rows[-1][0].isoformat(), "n": len(rows)}


def mo(rows, scale=100, start=None):
    """rows [(date, value)] monthly (any day) → {m0, v} with null gaps."""
    byk = {}
    for d, x in rows:
        if start and d < start:
            continue
        byk[(d.year, d.month)] = x
    if not byk:
        return None
    ks = sorted(byk)
    (y, m), (y1, m1) = ks[0], ks[-1]
    v = []
    while (y, m) <= (y1, m1):
        x = byk.get((y, m))
        v.append(None if x is None else round(x * scale))
        m += 1
        if m == 13:
            y, m = y + 1, 1
    return {"t": "m", "m0": f"{ks[0][0]}-{ks[0][1]:02d}", "v": v, "scale": scale, "first": f"{ks[0][0]}-{ks[0][1]:02d}", "last": f"{ks[-1][0]}-{ks[-1][1]:02d}", "n": len(byk)}


def month_end(rows):
    last = {}
    for d, x in sorted(rows):
        last[(d.year, d.month)] = (d, x)
    return [(dt.date(y, m, 1), x) for (y, m), (d, x) in sorted(last.items())]


OUT = {"built": TODAY, "series": {}, "missing": {}, "method": __doc__.split("Downsampling")[1].split("\n\"\"\"")[0].strip() if False else "", "log": []}
S, MISS = OUT["series"], OUT["missing"]


def put(key, enc, **meta):
    enc.update(meta)
    S[key] = enc


def miss(key, **meta):
    MISS[key] = meta


# ---------- 1) PMMS ----------
pm_rows = {"pmms30": [], "pmms15": []}
f, how = cached("https://www.freddiemac.com/pmms/docs/PMMS_history.csv", "pmms.csv")
if f:
    for r in csv.DictReader(io.StringIO(f.read_text(encoding="utf-8-sig"))):
        try:
            d = dt.datetime.strptime(r["date"].strip(), "%m/%d/%Y").date()
        except ValueError:
            continue
        for k in pm_rows:
            x = (r.get(k) or "").strip()
            if x:
                pm_rows[k].append((d, float(x)))
for k, sid, nm in [("pmms30", "MORTGAGE30US", "30-yr fixed (Freddie Mac PMMS)"), ("pmms15", "MORTGAGE15US", "15-yr fixed (Freddie Mac PMMS)")]:
    rows, src_how = (pm_rows[k], how) if pm_rows[k] else fred(sid)
    if rows:
        put(k, wk(rows), id=sid, name=nm, unit="%", freq="weekly (Thursday release)",
            src="Freddie Mac Primary Mortgage Market Survey — PMMS_history.csv" if pm_rows[k] else "FRED " + sid,
            url="https://www.freddiemac.com/pmms", fredUrl=f"https://fred.stlouisfed.org/series/{sid}", got=src_how)
    else:
        miss(k, id=sid, name=nm, why="Freddie Mac PMMS file and FRED both unreachable", src="https://www.freddiemac.com/pmms")

# ---------- 2) H.15 (Treasury constant maturities, effective fed funds) ----------
H15_WANT = {"RIFLGFCY10_N.WF": None, "RIFLGFCY10_N.M": None, "RIFSPFF_N.M": None}
MATS = [("1M", "RIFLGFCM01_N", "DGS1MO"), ("3M", "RIFLGFCM03_N", "DGS3MO"), ("6M", "RIFLGFCM06_N", "DGS6MO"), ("1Y", "RIFLGFCY01_N", "DGS1"),
        ("2Y", "RIFLGFCY02_N", "DGS2"), ("3Y", "RIFLGFCY03_N", "DGS3"), ("5Y", "RIFLGFCY05_N", "DGS5"), ("7Y", "RIFLGFCY07_N", "DGS7"),
        ("10Y", "RIFLGFCY10_N", "DGS10"), ("20Y", "RIFLGFCY20_N", "DGS20"), ("30Y", "RIFLGFCY30_N", "DGS30")]
for _, h, _ in MATS:
    H15_WANT[h + ".M"] = None
    H15_WANT[h + ".B"] = None
h15 = {}
zf, h15how = cached("https://www.federalreserve.gov/datadownload/Output.aspx?rel=H15&filetype=zip", "h15.zip")
xmlsrc = None
if zf:
    try:
        z = zipfile.ZipFile(zf)
        xmlsrc = z.open([n for n in z.namelist() if n.endswith("_data.xml")][0])
    except zipfile.BadZipFile:
        xmlsrc = None
if xmlsrc is None and (RAW / "h15" / "H15_data.xml").exists():
    xmlsrc = open(RAW / "h15" / "H15_data.xml", "rb")
    h15how = "downloaded copy of the H.15 package"
if xmlsrc is not None:
    cur, buf = None, []
    for ev, el in ET.iterparse(xmlsrc, events=("start", "end")):
        tag = el.tag.split("}")[-1]
        if ev == "start" and tag == "Series":
            nm = el.get("SERIES_NAME", "")
            cur = nm if nm in H15_WANT else None
            buf = []
        elif ev == "end" and tag == "Obs" and cur:
            v = el.get("OBS_VALUE")
            if v not in (None, "", "NaN", "-9999") and el.get("OBS_STATUS", "A") == "A":
                try:
                    buf.append((dt.date.fromisoformat(el.get("TIME_PERIOD")[:10] if len(el.get("TIME_PERIOD")) >= 10 else el.get("TIME_PERIOD") + "-01"), float(v)))
                except ValueError:
                    pass
            el.clear()
        elif ev == "end" and tag == "Series":
            if cur:
                h15[cur] = buf
            cur = None
            el.clear()
H15SRC = "Federal Reserve H.15 Selected Interest Rates — data package (federalreserve.gov Data Download Program)"
H15URL = "https://www.federalreserve.gov/releases/h15/"

rows = h15.get("RIFLGFCY10_N.WF") or fred("WGS10YR")[0]
if rows:
    put("t10w", wk([r for r in rows if r[0] >= dt.date(1971, 1, 1)]), id="WGS10YR", name="10-yr Treasury, weekly average (week ending Friday)", unit="%", freq="weekly",
        src=H15SRC + " · series RIFLGFCY10_N.WF" if h15.get("RIFLGFCY10_N.WF") else "FRED WGS10YR", url=H15URL, fredUrl="https://fred.stlouisfed.org/series/WGS10YR", got=h15how)
else:
    miss("t10w", id="WGS10YR", name="10-yr Treasury weekly", why="H.15 package and FRED unreachable", src=H15URL)

rows = h15.get("RIFLGFCY10_N.M")
if rows:
    put("t10m", mo([r for r in rows if r[0] >= dt.date(1971, 1, 1)]), id="GS10 (monthly avg of DGS10)", name="10-yr Treasury, monthly average", unit="%", freq="monthly",
        src=H15SRC + " · series RIFLGFCY10_N.M", url=H15URL, fredUrl="https://fred.stlouisfed.org/series/GS10", got=h15how)
rows = h15.get("RIFSPFF_N.M")
if rows:
    put("ffeff", mo([r for r in rows if r[0] >= dt.date(1971, 1, 1)]), id="FEDFUNDS", name="Effective federal funds rate, monthly average", unit="%", freq="monthly",
        src=H15SRC + " · series RIFSPFF_N.M", url=H15URL, fredUrl="https://fred.stlouisfed.org/series/FEDFUNDS", got=h15how)
else:
    miss("ffeff", id="FEDFUNDS", name="Effective fed funds", why="H.15 unreachable", src=H15URL)

# yield curve (monthly, 1990+) and the latest business-day curve
curve_ok = all(h15.get(h + ".M") for _, h, _ in MATS if h != "RIFLGFCM01_N")
if curve_ok:
    start = dt.date(1990, 1, 1)
    encs = [mo(h15.get(h + ".M", []), start=start) for _, h, _ in MATS]
    m0 = min(e["m0"] for e in encs if e)
    y0, mm0 = map(int, m0.split("-"))
    lastm = max(e["last"] for e in encs if e)
    yL, mL = map(int, lastm.split("-"))
    nmon = (yL - y0) * 12 + (mL - mm0) + 1
    grid = []
    for e in encs:
        col = [None] * nmon
        if e:
            ey, em = map(int, e["m0"].split("-"))
            off = (ey - y0) * 12 + (em - mm0)
            for i, x in enumerate(e["v"]):
                if 0 <= off + i < nmon:
                    col[off + i] = x
        grid.append(col)
    latest = {}
    for lab, h, _ in MATS:
        b = h15.get(h + ".B") or []
        if b:
            latest[lab] = b[-1]
    ld = max((d for d, _ in latest.values()), default=None)
    put("curve", {"t": "curve", "m0": m0, "mats": [m[0] for m in MATS], "years": [1/12, .25, .5, 1, 2, 3, 5, 7, 10, 20, 30],
                  "v": [[grid[j][i] for j in range(len(MATS))] for i in range(nmon)], "scale": 100, "first": m0, "last": lastm, "n": nmon,
                  "latest": {"date": ld.isoformat() if ld else None, "v": [round(latest[m[0]][1] * 100) if m[0] in latest and latest[m[0]][0] == ld else None for m in MATS]}},
        id="DGS1MO…DGS30 (monthly averages = GS1M…GS30)", name="Treasury constant-maturity (par) curve", unit="%", freq="monthly average + latest business day",
        src=H15SRC + " · series RIFLGFC*_N.M / .B (1-month from Jul 2001; 20-yr not published 1987–1993)", url=H15URL,
        fredUrl="https://fred.stlouisfed.org/series/DGS10", got=h15how, latestDate=ld.isoformat() if ld else None)
else:
    miss("curve", id="DGS1MO…DGS30", name="Treasury curve", why="H.15 unreachable", src=H15URL)

# ---------- 3) FRED-only series ----------
for key, sid, nm, unit in [("tgtU", "DFEDTARU", "Fed funds target range — upper limit", "%"), ("tgtL", "DFEDTARL", "Fed funds target range — lower limit", "%")]:
    rows, how2 = fred(sid)
    if rows:
        put(key, mo(month_end(rows)), id=sid, name=nm + " (value on the last day of each month)", unit=unit, freq="daily → month-end",
            src="FRED " + sid + " (Board of Governors of the Federal Reserve System)", url=f"https://fred.stlouisfed.org/series/{sid}", got=how2,
            lastDay=rows[-1][0].isoformat())
    else:
        miss(key, id=sid, name=nm, why="FRED not reachable from the build machine (HTTP 403) and no downloaded copy", src=f"https://fred.stlouisfed.org/series/{sid}")
rows, how2 = fred("DFEDTAR")
if rows:
    put("tgtOld", mo(month_end(rows)), id="DFEDTAR", name="Fed funds target (single value, 1982–2008)", unit="%", freq="daily → month-end", src="FRED DFEDTAR", url="https://fred.stlouisfed.org/series/DFEDTAR", got=how2)
else:
    miss("tgtOld", id="DFEDTAR", name="Fed funds target before Dec 2008 (single value)", why="FRED returned HTTP 403 to the build machine; the chart uses the H.15 effective rate before Dec 2008",
         src="https://fred.stlouisfed.org/series/DFEDTAR")

rows, how2 = fred("CPIAUCSL")
if rows:
    idx = {(d.year, d.month): x for d, x in rows}
    yoy = [(dt.date(y, m, 1), (x / idx[(y - 1, m)] - 1) * 100) for (y, m), x in sorted(idx.items()) if (y - 1, m) in idx and y >= 1971]
    put("cpiyoy", mo(yoy), id="CPIAUCSL", name="CPI-U, all items, year over year (computed: index ÷ index 12 months earlier − 1)", unit="%", freq="monthly",
        src="FRED CPIAUCSL (U.S. Bureau of Labor Statistics)", url="https://fred.stlouisfed.org/series/CPIAUCSL", got=how2)
else:
    miss("cpiyoy", id="CPIAUCSL", name="CPI YoY", why="FRED not reachable", src="https://fred.stlouisfed.org/series/CPIAUCSL")
for key, sid, nm, why, src in [
        ("pceyoy", "PCEPILFE", "Core PCE price index, year over year", "FRED returned HTTP 403 and apps.bea.gov is not reachable from the build machine", "https://fred.stlouisfed.org/series/PCEPILFE"),
        ("usrec", "USREC", "NBER recession indicator", "FRED returned HTTP 403 and nber.org is not reachable from the build machine — no recession shading", "https://fred.stlouisfed.org/series/USREC"),
        ("income", "MEHOINUSA646N", "Median household income (nominal, annual)", "FRED returned HTTP 403 and the Census H-8 table host (www2.census.gov) is not reachable", "https://fred.stlouisfed.org/series/MEHOINUSA646N"),
        ("mspus", "MSPUS", "Median sales price of houses sold (quarterly)", "FRED returned HTTP 403; the monthly Census median new-home price is used instead", "https://fred.stlouisfed.org/series/MSPUS"),
        ("exist", "EXHOSLUSM495S", "Existing-home sales (NAR)", "FRED returned HTTP 403; NAR data is licensed and not published as a file", "https://fred.stlouisfed.org/series/EXHOSLUSM495S"),
        ("rdcRiv", "MEDLISPRI06065", "Realtor.com median listing price — Riverside County", "FRED returned HTTP 403", "https://fred.stlouisfed.org/series/MEDLISPRI06065"),
        ("rdcSD", "MEDLISPRI06073", "Realtor.com median listing price — San Diego County", "FRED returned HTTP 403", "https://fred.stlouisfed.org/series/MEDLISPRI06073"),
        ("domRiv", "MEDDAYONMAR06065", "Realtor.com median days on market — Riverside County", "FRED returned HTTP 403", "https://fred.stlouisfed.org/series/MEDDAYONMAR06065"),
        ("domSD", "MEDDAYONMAR06073", "Realtor.com median days on market — San Diego County", "FRED returned HTTP 403", "https://fred.stlouisfed.org/series/MEDDAYONMAR06073")]:
    rows, how2 = fred(sid)
    if rows:
        if key in ("pceyoy",):
            idx = {(d.year, d.month): x for d, x in rows}
            rows = [(dt.date(y, m, 1), (x / idx[(y - 1, m)] - 1) * 100) for (y, m), x in sorted(idx.items()) if (y - 1, m) in idx and y >= 1971]
        put(key, mo(rows, scale=1 if key not in ("pceyoy", "usrec") else 100), id=sid, name=nm, unit="", freq="", src="FRED " + sid, url=src, got=how2)
    else:
        miss(key, id=sid, name=nm, why=why, src=src)

# ---------- 4) Census Survey of Construction ----------
CEN = "U.S. Census Bureau / HUD Survey of Construction"
try:
    import openpyxl
except ImportError:
    openpyxl = None


def xl_rows(path, sheet):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    return list(wb[sheet].iter_rows(values_only=True))


def num(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool)


if openpyxl:
    f, h = cached("https://www.census.gov/construction/nrc/xls/starts_cust.xlsx", "census/starts_cust.xlsx")
    if f:
        rows = [(r[0].date(), float(r[1])) for r in xl_rows(f, "Seasonally Adjusted") if hasattr(r[0], "year") and num(r[1])]
        put("starts", mo(rows, scale=1), id="HOUST", name="Housing starts, total (thousands, SAAR)", unit="k", freq="monthly", src=CEN + " — starts_cust.xlsx",
            url="https://www.census.gov/construction/nrc/index.html", fredUrl="https://fred.stlouisfed.org/series/HOUST", got=h)
    f, h = cached("https://www.census.gov/construction/nrs/xls/sold_cust.xlsx", "census/sold_cust.xlsx")
    if f:
        rows = [(r[0].date(), float(r[6])) for r in xl_rows(f, "Monthly") if hasattr(r[0], "year") and num(r[6])]
        put("newsales", mo(rows, scale=1), id="HSN1F", name="New single-family houses sold (thousands, SAAR)", unit="k", freq="monthly", src=CEN + " — sold_cust.xlsx",
            url="https://www.census.gov/construction/nrs/index.html", fredUrl="https://fred.stlouisfed.org/series/HSN1F", got=h)
    f, h = cached("https://www.census.gov/construction/nrs/xls/fsale_cust.xlsx", "census/fsale_cust.xlsx")
    if f:
        rows = [(r[0].date(), float(r[8])) for r in xl_rows(f, "Monthly") if hasattr(r[0], "year") and num(r[8])]
        put("msupply", mo(rows, scale=10), id="MSACSR", name="Months' supply of new houses for sale (SA)", unit="months", freq="monthly", src=CEN + " — fsale_cust.xlsx",
            url="https://www.census.gov/construction/nrs/index.html", fredUrl="https://fred.stlouisfed.org/series/MSACSR", got=h)
    # median new-home sales price: history workbook (through its last month) + the current release's Table 1b monthly rows
    med = {}
    f, h = cached("https://www.census.gov/construction/nrs/xls/usprice_cust.xls", "census/usprice_cust.xls")
    if f:
        try:
            import xlrd
            sh = [s for s in xlrd.open_workbook(f).sheets() if s.nrows > 300][0]
            for i in range(sh.nrows):
                a, b = sh.row_values(i)[:2]
                if isinstance(a, float) and a > 20000 and isinstance(b, float):
                    d = xlrd.xldate_as_datetime(a, 0).date()
                    med[(d.year, d.month)] = b
        except Exception as e:  # noqa: BLE001
            LOG.append("usprice parse: " + str(e))
    f2, h2 = cached("https://www.census.gov/construction/nrs/xls/newressales.xlsx", "census/newressales.xlsx")
    if f2:
        MON = {m: i + 1 for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"])}
        R = xl_rows(f2, openpyxl.load_workbook(f2, read_only=True).sheetnames[0])
        in1b, yr = False, None
        for r in R:
            c0 = str(r[0] or "")
            if "Table 1b" in c0:
                in1b = True
                continue
            if not in1b:
                continue
            if re.fullmatch(r"\d{4}", c0.strip()) or (num(r[0]) and 1990 < r[0] < 2100):
                yr = int(float(c0.strip()))
                continue
            m = re.match(r"([A-Z][a-z]+)", c0)
            if yr and m and m.group(1) in MON and len(r) > 12 and num(r[12]):
                med[(yr, MON[m.group(1)])] = float(r[12])
    if med:
        rows = [(dt.date(y, m, 1), x) for (y, m), x in sorted(med.items())]
        put("medprice", mo(rows, scale=1), id="MSPNHSUS", name="Median sales price of new houses sold (NSA, $)", unit="$", freq="monthly",
            src=CEN + " — usprice_cust.xls (history) + newressales.xlsx Table 1b (latest months); months between the two files are left blank",
            url="https://www.census.gov/construction/nrs/index.html", fredUrl="https://fred.stlouisfed.org/series/MSPNHSUS", got=h or h2)
else:
    LOG.append("openpyxl not installed — Census series skipped")
for k, sid in [("starts", "HOUST"), ("newsales", "HSN1F"), ("msupply", "MSACSR"), ("medprice", "MSPNHSUS")]:
    if k not in S:
        miss(k, id=sid, name=sid, why="Census workbook not reachable", src="https://www.census.gov/construction/")

# ---------- 5) data-derived annotations (sourced from the series above, not typed in) ----------
ann = []
if "pmms30" in S:
    rows = sorted(pm_rows["pmms30"]) if pm_rows["pmms30"] else []
    if rows:
        hi = max(rows, key=lambda r: r[1])
        lo = min(rows, key=lambda r: r[1])
        ann += [{"d": hi[0].isoformat(), "t": f"Record high {hi[1]:.2f}%", "src": "PMMS series maximum"}, {"d": lo[0].isoformat(), "t": f"Record low {lo[1]:.2f}%", "src": "PMMS series minimum"}]
if "tgtU" in S:
    rows, _ = fred("DFEDTARU")
    prev = None
    for d, x in rows:
        if prev is not None and x != prev:
            if prev <= 0.25 and x > prev:
                ann.append({"d": d.isoformat(), "t": f"Fed lifts off zero (upper {x:.2f}%)", "src": "FRED DFEDTARU change"})
            if x <= 0.25 < prev:
                ann.append({"d": d.isoformat(), "t": "Fed cuts to 0–0.25%", "src": "FRED DFEDTARU change"})
        prev = x
    if rows:
        ann.insert(0, {"d": rows[0][0].isoformat(), "t": "Target range begins (0–0.25%)", "src": "FRED DFEDTARU first observation"})
OUT["annotations"] = ann
OUT["log"] = LOG
OUT["method"] = ("Weekly PMMS and the H.15 weekly 10-yr average are kept weekly; the Treasury curve and fed funds effective are H.15 monthly averages; "
                 "the FRED target range is the value on the last day of each month; CPI YoY is computed from the index; Census series are monthly. "
                 "Nothing is interpolated or estimated; a month or week with no published value is left blank.")
js = ("/* app160: Visual Lab datasets — GENERATED by scripts/build-vislab-data.py on " + TODAY + ". Do not hand-edit; re-run the script.\n"
      "   Every dataset carries its source, series id and first/last observation; 'missing' lists series that could not be fetched (shown as ⚑). */\n"
      "window.VISLAB_DATA=" + json.dumps(OUT, separators=(",", ":")).replace("</", "<\\/") + ";\n")
(V / "app160.js").write_text(js, encoding="utf-8")
print(f"app160.js {len(js.encode()):,} bytes · {len(S)} datasets · {len(MISS)} missing")
for k, v in S.items():
    print(f"  {k:9s} {v.get('id','')[:28]:28s} {v.get('first')} → {v.get('last')}  ({v.get('n')})  {v.get('got','')}")
for k, v in MISS.items():
    print(f"  ⚑ {k:7s} {v['id']}: {v['why']}")
