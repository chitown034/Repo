"""Build vanessa/hpi.js (window.ADV_HPI) from FHFA's quarterly all-transactions HPI CSVs.

    python3 vanessa/scripts/build-hpi.py <dir with hpi_at_metro.csv hpi_at_state.csv hpi_at_us_and_census.csv> <asof>

Source: https://www.fhfa.gov/data/hpi/datasets (All-Transactions Indexes, not seasonally adjusted, quarterly).
Keeps the third-quarter value of each year (latest quarter in the file must be Q3) plus the latest quarter.
"""
import csv, json, sys, pathlib
d = pathlib.Path(sys.argv[1]); asof = sys.argv[2]
out = pathlib.Path(__file__).resolve().parent.parent / "hpi.js"
SER = [("sd", "San Diego-Chula Vista-Carlsbad metro", "metro", "41740"), ("riv", "Riverside-San Bernardino-Ontario metro", "metro", "40140"),
       ("phx", "Phoenix-Mesa-Chandler metro", "metro", "38060"), ("lv", "Las Vegas-Henderson-North Las Vegas metro", "metro", "29820"),
       ("jax", "Jacksonville metro", "metro", "27260"), ("CA", "California", "state", "CA"), ("AZ", "Arizona", "state", "AZ"),
       ("NV", "Nevada", "state", "NV"), ("FL", "Florida", "state", "FL"), ("IL", "Illinois", "state", "IL"), ("US", "United States", "us", "USA")]
rows = {}
for r in csv.reader(open(d / "hpi_at_metro.csv")):
    rows.setdefault(("metro", r[1]), []).append((int(r[2]), int(r[3]), r[4]))
for r in csv.reader(open(d / "hpi_at_state.csv")):
    rows.setdefault(("state", r[0]), []).append((int(r[1]), int(r[2]), r[3]))
for r in csv.reader(open(d / "hpi_at_us_and_census.csv")):
    rows.setdefault(("us", r[0]), []).append((int(r[1]), int(r[2]), r[3]))
S = []
for k, name, kind, code in SER:
    R = [(y, q, float(v)) for y, q, v in rows[(kind, code)] if v.strip() not in ("-", "")]
    last = R[-1]
    ann = [[y, v] for y, q, v in R if q == last[1] and y >= 1991]
    S.append({"k": k, "name": name, "kind": kind, "code": code, "last": f"{last[0]} Q{last[1]}", "lastIdx": last[2], "annual": ann})
D = {"asOf": asof, "series": S, "index": "FHFA House Price Index, all-transactions, not seasonally adjusted (quarterly)",
     "src": "https://www.fhfa.gov/data/hpi/datasets", "files": ["https://www.fhfa.gov/hpi/download/quarterly_datasets/hpi_at_metro.csv", "https://www.fhfa.gov/hpi/download/quarterly_datasets/hpi_at_state.csv", "https://www.fhfa.gov/hpi/download/quarterly_datasets/hpi_at_us_and_census.csv"],
     "note": "All-transactions includes refinance appraisals as well as sales. Past appreciation does not predict future appreciation."}
out.write_text("/* FHFA HPI (all-transactions) for Loan Advisor — built by scripts/build-hpi.py; public FHFA data. */\nwindow.ADV_HPI=" + json.dumps(D, separators=(",", ":")) + ";\n")
print("wrote", out, out.stat().st_size, "bytes", [s["last"] for s in S])
