#!/usr/bin/env python3
"""Insert or replace the Agentic Loop blocks in a copy of the live Command Deck. Never commit the result: it holds private data.
    python3 splice-agentic-loop.py live.html out.html"""
import re, sys
from pathlib import Path
here = Path(__file__).parent
html = Path(sys.argv[1]).read_text(encoding="utf-8")
panel, block = (here / n for n in ("agentic-loop-panel.html", "agentic-loop.html"))
panel, block = panel.read_text(encoding="utf-8"), block.read_text(encoding="utf-8")
html = re.sub(r"[ \t]*<!-- == AGENTIC LOOP PANEL .*?<!-- == /AGENTIC LOOP PANEL == -->\n", "", html, flags=re.S)
html = re.sub(r"<!-- == AGENTIC LOOP \d{4}.*?<!-- == /AGENTIC LOOP == -->\n", "", html, flags=re.S)
anchor = '  <section class="panel" id="panel-orchestration"'
assert html.count(anchor) == 1, "orchestration panel anchor not found exactly once"
html = html.replace(anchor, panel + anchor)
if '"panel-agenticloop":' not in html:  # the deck's own review-date and data-source registries
    for a, b in (('    "panel-orchestration":    { at: ', '    "panel-agenticloop":      { at: "2026-12-24", scope: "review" },\n'),
                 ('      "panel-orchestration":    { kind: "you",', '      "panel-agenticloop":      { kind: "you",    keys: ["agiTrack", "weeklyImprovements", "trustLevels", "loopLog"] },\n')):
        assert html.count(a) == 1, a
        html = html.replace(a, b + a)
end = html.rindex("</body>")
Path(sys.argv[2]).write_text(html[:end] + block + html[end:], encoding="utf-8")
