# Project — ISA Portal

**What.** A second published artifact, separate from the Command Deck: the working surface for the
human ISA / EA and for the mortgage-desk data that has to be shared rather than kept in the deck.
Linked from Command Deck Panel 22.

**Who uses it.** The human **ISA / EA**, Mon–Fri **12–4 PM PT**. Vanessa is the only AI voice that
talks to the ISA — no other seat contacts her directly.

## Status (2026-09-22) — honest

- The **cloud** hourly ISA comms bridge routine is **DISABLED**.
- The Mac task **`isa-comms-bridge-local`** runs hourly at :37, **7:37 AM–9:37 PM PT**; still reporting
  ok in the mid-December `runnerStatus`. It merges the shared message thread both ways. The window was narrowed
  from 24 h because overnight runs moved no messages.
- **The ISA has never posted on the line** — `isaLadder` holds `lastIsaMessageAt: null`, 26 consecutive
  business-day misses, rung `halted`. The bridge running is not the same as traffic flowing; say both.
- `r11-isa-kpi-compile` (Sun 04:40 PT) was refused on 2026-10-04; its last recorded run, 2026-11-15, is **ok**. It must turn **Lofty**
  events into KPI actuals; **Lofty is live since 2026-10-07** (54 leads), but its lead list carries no
  lead id, so speed to lead is not measurable yet — see `integrations/mac-fix-isa-kpi-2026-10-08.md`.
- The `isaKpi` doc (week ending 2026-11-15) holds **no measured speed to lead**: 0 leads created in Lofty that
  week (its note says the newest Lofty lead is dated 2026-08-21 — worth a hand check that leads reach Lofty);
  tasks, appointments and stage changes are "not available from Lofty bridge"; no ISA self-report, because
  `isaScorecard` is still empty. See `integrations/mac-fix-isa-kpi-2026-10-08.md`.

## Where the live data lives

`isaKpi`, `leadTriage`, `leadResponse`, `isaLine` (the shared thread), `showingSchedule`
(currently empty). Loan-program and lender-directory counts on the portal are drift-checked against
the Command Deck: **39 loan programs, 61 lenders**. If those two numbers disagree between the two
artifacts, that is the bug — do not "fix" one side by editing the other's count.

## Rules

- The playbook content is duplicated between the deck and the portal. A playbook fix must be applied
  to both, or it silently diverges.
- Nothing here contacts a client or a listing agent directly. Hand-offs land on the ISA line and
  reach the portal on the next bridge run.

## Update — 2026-09-22 (second pass)

- Published as **version 27**: You.com grant dropped, **Lofty** set as the real-estate system of
  record, the four sync-engine reliability fixes ported.
- **Daily scorecard form added** to the Virtual EA / ISA Operations panel. It writes `isaScorecard`
  rows in the Command Deck's own shape, and "Send to Steven" posts the day's numbers on the ISA line.
- **Sync is real now**: a cloud routine carries `reClients`, `pipeline`, `isaGradingScores`,
  `isaKpiSopActuals` and `isaScorecard` both ways (now twice each weekday, 20:07 and 23:07 UTC) and verifies by reading back.
  The ISA line still crosses on the Mac bridge (hourly 7:37 AM–9:37 PM PT).
- **The seat**: 9 messages on the line, all Steven → ISA; 0 ISA-authored, ever; scorecard never
  filled; last opened 2026-09-13. Decision packet: `docs/ISA-SEAT-DECISION.md`.
- Panels renumbered 01–14 top to bottom; reference panels carry a "Verified <date>" stamp.

## Status (2026-10-22) — version 48 (refi and sphere list intake; another session added a Capability Pack section)

Published as **version 46** on 2026-10-22 (session note). What this version carries
(`wiki/ai-team/push-button-system.md`, `context/decisions.md` 2026-10-22):

- **Panel 01 opens with "Today from Vanessa"** — `isaToday`, copied each weekday from `cosBrief.isaInstructions`
  with the ISA's step-by-step drafts and four standing duties, for the 12 PM huddle.
- **"Hand to Vanessa" box** — writes `vanessaOutbox`; the 6:25 AM cycle moves pending items to the deck's
  `vanessaQueue` and marks them `moved`. Vanessa is still the only AI voice that talks to the ISA.
- **Two intake forms, being added 2026-10-22** — the refi list and the sphere list, written to `listOutbox`
  (`{refi: [...], sphere: [...]}`, rows `pending` → `moved`); the cycle appends them to the deck's
  `refiWatchList.v.clients` / `sphereList.v.people`. First names only; the note rate is the one figure.
- **Rates and feeds re-mirrored** from the deck (the Mac rates task was silent from 2026-10-13; `mortgage-rates-daily` reports ok again in the mid-December `runnerStatus`); the freshness sweep
  keeps `ratesSnapshot` / `liveFeeds` here in step with the deck once a day.
- `tcDeals` intake stays the ISA's one manual step for the Transaction & Showing desk: enter each new deal's dates
  from the RPA; a date the document does not state is a flag, not a guess.
- Docs an automation may write here: `isaToday`, `vanessaOutbox` status, `listOutbox` status, plus `isaKpi` and
  the five Pipeline Sync docs (`wiki/dashboard-ops/db-docs.md`).
- Steven's step: share the portal with the ISA/EA (`docs/STEVEN-STEPS.md` 7). The seat packet
  (`docs/ISA-SEAT-DECISION.md`) is still open.

## Freshness check

_Live facts not re-checked from the cloud: the cloud ISA comms bridge routine's state, the 39-program / 61-lender counts, the Lofty lead count, what the portal's early-December republish (version id `1796586922-a325`) changed, and whether the portal has been shared with the ISA — needs an attended read of both artifacts, or Steven._
