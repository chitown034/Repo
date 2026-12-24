#!/usr/bin/env python3
"""AGI-track scorecard for the Command Deck (state/agiTrack). Plain code, no model call.

Same nine measurements and the same ladder as agenticPanel() in template.html, so the deck and the 6D Brain
show one number. It scores this system's own loop. It is not a claim of AGI.

    python3 dashboard/brain-4d/agi_track.py [out.json]     # prints {"v": {...}}, ready for db_write_files
"""
import json, sys
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

LEVELS = ["manual", "assisted recall", "plans its day", "acts on approval", "verifies itself", "improves itself"]
KEEP = ("ts", "bench_correct", "bench_total", "stale_pages", "untested_wiki_pages", "agents_reachable", "agents_total")


def ratio(a, b):
    return max(0.0, min(1.0, (a or 0) / b)) if b else 0.0


def score(last, layers, lanes, pages, ledger, weights, halt, today):
    """Pure function: raw measurements in, scorecard out. Mirrors agenticPanel()."""
    fresh = sum(1 for x in layers if x == "fresh")
    stamped = sum(1 for x in layers if x in ("fresh", "stale"))
    moves, filled = sum(lanes), sum(1 for n in lanes if n)
    moved = sum(1 for v in weights.values() if isinstance(v, (int, float)) and abs(v - 1.0) > 1e-6)
    approved = sum(1 for d in ledger if d.get("decision") == "approved")
    declined = sum(1 for d in ledger if d.get("decision") == "declined")
    at = max((d.get("at") or "" for d in ledger), default="")
    age = (today - datetime.fromisoformat(at.replace("Z", "+00:00")).date()).days if at else None
    g = lambda k: last.get(k) or 0
    untested, promoted = g("untested_wiki_pages"), g("learned_promoted")
    caps = [
        ("Perception", "Sense", ratio(fresh, stamped), f"{fresh}/{stamped} stamped layers inside their cadence"),
        ("Memory", "Sense", 1 - ratio(g("stale_pages"), pages), f"{g('stale_pages')} of {pages} pages carry live facts older than 21 days"),
        ("Reasoning recall", "Plan", ratio(g("bench_correct"), g("bench_total")), f"{g('bench_correct')}/{g('bench_total')} gold questions answered with no model call"),
        ("Planning", "Plan", ratio(filled, len(lanes)) * ratio(moves, 16), f"{moves} moves across {filled}/{len(lanes) or 4} courses of action"),
        ("Tool use", "Act", ratio(g("agents_reachable"), g("agents_total")), f"{g('agents_reachable')}/{g('agents_total')} agents reachable"),
        ("Delegation", "Act", ratio(g("route_correct"), g("route_total")), f"{g('route_correct')}/{g('route_total')} routing self-tests"),
        ("Self-evaluation", "Check", (0.5 if last.get("doctor") else 0) + 0.5 * (1 - ratio(untested, pages)),
         f"doctor {'PASS' if last.get('doctor') else 'FAIL'}, {untested} wiki pages without a gold question"),
        ("Self-improvement", "Learn", min(1, 0.25 * min(2, moved) + 0.25 * min(1, promoted) + (0.25 if age is not None and age <= 14 else 0)),
         f"{moved} learned weights moved, {promoted} synonyms promoted, last decision {'never' if age is None else str(age) + ' days ago'}"),
        ("Human alignment", "Check", 1 if halt >= 6 else ratio(halt, 6), f"{halt} HALT rules, {approved} approvals and {declined} declines recorded"),
    ]
    gates = [True, ratio(g("bench_correct"), g("bench_total")) >= 0.8, moves >= 8 and filled >= 3,
             approved > 0 and ratio(g("agents_reachable"), g("agents_total")) >= 0.9,
             bool(last.get("doctor")) and ratio(g("route_correct"), g("route_total")) >= 0.95 and untested <= 5,
             moved > 0 and promoted > 0 and g("tune_proposals") == 0]
    level = 0
    while level + 1 < len(gates) and gates[level + 1]:
        level += 1
    nxt = {1: "answer 80% of gold questions", 2: "fill 3 of 4 lanes with 8 or more moves",
           3: "record an approval and keep 90% of agents reachable",
           4: "doctor PASS, routing at 95%, and 5 or fewer wiki pages without a gold question",
           5: f"promote a learned synonym and clear the self-tune queue (weights moved {moved}, promoted {promoted})"}
    return {"index": round(100 * sum(c[2] for c in caps) / len(caps)), "level": level, "levels": LEVELS,
            "next": nxt.get(level + 1, ""), "halt": halt, "approved": approved, "declined": declined,
            "caps": [{"name": n, "phase": p, "score": round(100 * v), "detail": d} for n, p, v, d in caps]}


def build(root=ROOT, today=None):
    from brain import layers as _layers
    lines = lambda p: [json.loads(l) for l in (root / p).read_text(encoding="utf-8").splitlines() if l.strip()] if (root / p).exists() else []
    load = lambda p: json.loads((root / p).read_text(encoding="utf-8")) if (root / p).exists() else {}
    hist = lines("brain/loop-history.jsonl")
    claude = (root / "CLAUDE.md").read_text(encoding="utf-8")
    halt = sum(1 for l in claude.split("## HALT", 1)[1].splitlines() if l.startswith("- ")) if "## HALT" in claude else 0
    lanes = [len(g.get("items") or []) for g in load("brain/recs/big-moves.json").get("coas") or []]
    index = load("brain/index.json")
    pages = len(index.get("files") or {}) or 1
    out = score(hist[-1], [r.get("verdict") for r in _layers.collect(root)], lanes, pages, lines("brain/recs/ledger.jsonl"),
                load("brain/recs/weights.json"), halt, today or date.today())
    out.update(asOf=hist[-1]["ts"], source="bin/brain loop, via dashboard/brain-4d/agi_track.py",
               history=[{k: h.get(k) for k in KEEP} for h in hist[-20:]],
               note="A scorecard of this system's own loop. It is not a claim of AGI.")
    return {"v": out}


if __name__ == "__main__":
    text = json.dumps(build(), ensure_ascii=False, indent=1)
    if len(sys.argv) > 1:
        Path(sys.argv[1]).write_text(text, encoding="utf-8")
    print(text)
