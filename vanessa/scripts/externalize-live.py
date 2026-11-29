"""Move large inline <script> data blocks of the LIVE VANESSA page into supporting files (same load order, synchronous
<script src>), to keep the page under the 16 MB artifact limit.

    python3 vanessa/scripts/externalize-live.py <live.html> <out.html> <outdir> steve_voice.js vanessa_voice.js ...

A block is matched to a repo file by its first 60 characters; the LIVE block content (not the repo copy) is written to
<outdir>/data/<name>, so other sessions' edits are preserved. Already-externalized names are skipped.
Publish the files with the page: files={"data/<name>": "<outdir>/data/<name>"}.
"""
import re, sys, pathlib
V = pathlib.Path(__file__).resolve().parent.parent
live, out, outdir, names = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3]), sys.argv[4:]
s = open(live, encoding="utf-8").read()
(outdir / "data").mkdir(parents=True, exist_ok=True)
moved = 0
for n in names:
    if f'src="data/{n}"' in s: print("already external:", n); continue
    head = (V / n).read_text(encoding="utf-8").strip()[:60]
    hits = [m for m in re.finditer(r"<script>\n?(.*?)</script>", s, re.S) if m.group(1).strip()[:60] == head]
    if len(hits) != 1: print("SKIP", n, "matches:", len(hits)); continue
    m = hits[0]; body = m.group(1).replace("<\\/script", "</script")
    (outdir / "data" / n).write_text(body, encoding="utf-8")
    s = s[:m.start()] + f'<script src="data/{n}"></script>' + s[m.end():]; moved += len(m.group(0))
open(out, "w", encoding="utf-8").write(s)
print(f"moved {moved:,} bytes → page {len(s.encode('utf-8')):,} bytes")
