import importlib.util, unittest
from datetime import date
from pathlib import Path

spec = importlib.util.spec_from_file_location("agi_track", Path(__file__).with_name("agi_track.py"))
agi = importlib.util.module_from_spec(spec)
spec.loader.exec_module(agi)

LAST = {"doctor": True, "bench_correct": 70, "bench_total": 70, "route_correct": 23, "route_total": 23, "agents_reachable": 185,
        "agents_total": 185, "stale_pages": 77, "untested_wiki_pages": 0, "tune_proposals": 0, "learned_promoted": 0}


def run(last=LAST, ledger=({"decision": "approved", "at": "2026-11-09T10:00:00Z"},)):
    return agi.score(last, ["fresh"] * 7 + ["stale", "live"], [8, 4, 4, 4], 184, list(ledger), {"steven": 1.7, "money": 1}, 8, date(2026, 12, 24))


class AgiTrack(unittest.TestCase):
    def test_todays_numbers(self):
        out = run()
        self.assertEqual(out["level"], 4)
        self.assertEqual({c["name"]: c["score"] for c in out["caps"]}["Memory"], 58)

    def test_no_approval_stops_the_ladder_before_acting(self):
        self.assertEqual(run(ledger=())["level"], 2)

    def test_failed_doctor_cannot_verify_itself(self):
        self.assertEqual(run(last={**LAST, "doctor": False})["level"], 3)

    def test_empty_run_scores_without_crashing(self):
        out = agi.score({}, [], [], 1, [], {}, 0, date(2026, 12, 24))
        self.assertEqual(out["level"], 0)
        self.assertTrue(all(0 <= c["score"] <= 100 for c in out["caps"]))


if __name__ == "__main__":
    unittest.main()
