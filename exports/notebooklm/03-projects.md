# Projects and their status

Second Brain export for NotebookLM · as of 2026-12-27 · bundle `03-projects`.
Every section below begins with `# FILE: <path>` naming the page in the repo (chitown034/Repo, branch claude/stoic-cori-pvn3f8).
Client pages are never exported; phone numbers and e-mails are masked. Facts carry the page's own dates, not today's.


---

<!-- source file: projects/ai-team.md -->
# FILE: projects/ai-team.md

# Project — AI Team

**What.** The org of AI seats that runs behind Vanessa: **185 agents** (tier 1: 17, tier 2: 106, tier 3: 62;
184 on Opus 5.5 + Vanessa on Fable 5.2 — `integrations/agent-os/agents.json`, 2026-11-15; `context/decisions.md`
2026-11-10), **11 MCP servers** (`bin/brain toolkit`); **61 scheduled Mac tasks**, 57 enabled (the mid-December
`runnerStatus`). Full seat-by-seat detail is in `wiki/ai-team/index.md` — do not read the
roster dump to answer a "who owns X" question.

## The shape

- **Steven** — principal. Every licensed decision.
- **Vanessa** — Chief of Staff / COO, orchestrator, single point of contact, council chair.
- **Steve** — Steven's digital twin, Tier-1 work.
- **Executives:** Marcus (CFO) · Sofia (CMO) · Derek (CTO) · Alexandra (CCO) · Nadia (CAIO) ·
  Victor (CRO) · Elena (CISO) · Elon (CTO Innovator).
- **Mentors:** Maxwell (broker coach) · Apex (trade advisor) · James (wealth / family office) ·
  **Kevin** (personal development — one name everywhere since 2026-10-07; skill `kevin-mentor`).
- **Human:** ISA / EA, Mon–Fri 12–4 PM PT.

Lead agents by fan-out (`agents.json`): cto-derek 57 · cro-victor 29 · vanessa-orchestrator 25 · cmo-sofia 18 ·
cco-alexandra 13 · caio-nadia 10 · cfo-marcus 8 · ciso-elena 6 · portfolio-manager 6 · cto-innovator 4.

## The engineering loop (under Elon, vetted before anything ships)

Stress Test · Reliability · Efficiency · Capability · Integration engineers, plus Sandbox QA and the
Chief Automation Strategist. **ECC** (standards, test, observability, accessibility, security,
dependency and agent-safety officers, under Derek) reviews every change — it is a **gate, not a store**.
Nadia scans outward and proposes; Elon vets inward and decides feasibility; both are proposal-only and
report to Steven cc Vanessa.

## Status (2026-09-22) — honest

- Model tiering is decided and recorded (`context/decisions.md`); since 2026-11-08/11-10 it is written into the
  generated agent files (`brain/agentfiles.py`) — every seat on Opus 5.5, Vanessa on Fable 5.2, the Sonnet tier retired.
  The Mac takes it at its next repo-sync paste.
- **Skills present on the Mac:** continuous-process-improvement, automation-audit, automation-audit-ops,
  ai-ecosystem-backup, deck-backup, `fub-followups` (legacy template library — needs porting to
  Lofty; the folder name on the Mac is left as-is until Steven renames the skill there).
  **Not present:** interview-me, prompt-master, vanessa-orchestrator (it exists as an agent,
  and the CI log records a Mac skill on 2026-09-08, but it is not in the snapshot's 1,400 names),
  loop-engineering, scale-growth-engine. `skills-refresh` exists as a **Sunday task that has never run**,
  not as a skill.
- `weekly-self-update` (Fri 23:10 PT) has run since, but its last recorded run (2026-11-13) ended in **error**;
  `improvementProposals` was empty when this was written.
- `steve-twin-sweep` (weekdays 12:55 PM PT) now reports **ok** in the mid-December `runnerStatus` (it was refused
  in September on a `~/Shearrill-Vault` write). The cloud Steve-twin routine was disabled when this was written.

## Freshness check

_Live facts not re-checked from the cloud: which skills are present on the Mac, the `improvementProposals` doc, and the cloud Steve-twin routine's state — needs the Mac (`toolkitSnapshot`) or an attended deck read._


---

<!-- source file: projects/command-deck.md -->
# FILE: projects/command-deck.md

# Project — Command Deck

**What.** Steven's single-file personal/business dashboard, published as a claude.ai artifact.
~4 MB, ~25.6k lines, one HTML file with an inline script and a seed JSON block.

**Status (2026-09-22).** Live. Last build stamp in the footer: 2026-09-15 02:19 PT. Latest CI-log
entry 2026-09-20. This cycle is Loop Cycle 6.

## Where the live data lives

Not in this repo. The deck reads an **artifact database, collection `state`** — **217 documents** by the
latest weekly backup's live count (`backupStatus.liveDocCount`; it was 175 at a read on 2026-09-23 and 161 in the
2026-09-22 export — anything quoting those is an old count).
Ask the doc, never the page source, for a current number.

| Question | Doc |
|---|---|
| Weather / news / feeds | `weatherSnapshot`, `newsSnapshot`, `liveFeeds` |
| Calendar (next 7 days) | `calendarSnapshot` |
| Mortgage rates | `ratesSnapshot` |
| Markets, strategies | `marketSnapshot`, `strategySnapshot`, `openTerminalSnapshot` |
| Real-estate CRM leads | `loftyLeads` (written by lofty-crm-sync since 2026-10-07 — 54 leads, stage totals; firstResponse not computable until the lead id is resolved), `leadTriage`, `leadResponse` |
| Mortgage CRM | `zohoSync` (exists at v1, body is the 403 `NO_PERMISSION` block); `zohoLeads` and `zohoDeals` **do not exist** — the Deals module has never been read |
| Health | `appleHealth` (last real ingest 2026-09-13), `healthAnalysis` |
| Knowledge stores | `knowledgeFabric`, `secondBrain`, `toolkitSnapshot` |
| Automation truth | `runnerStatus`, `routineHealth`, `ciLog`, `backupStatus` |

Every doc is `{"v": ...}` — **no exceptions.** Write `data:{v:<whole doc>}`, never the bare value.
`stravaSnapshot` was written bare (top-level `activities`/`syncedAt`/`via`) until 2026-09-22, when it
was repaired to `{v:{activities,syncedAt,via}}`. Readers still accept both shapes defensively, but a
doc whose top level is not a single `v` key is a **writer bug to fix**, not a shape to reproduce.

## Rules for working on it

- Edit only an assigned region. Locate by element id or marker text, never by line number.
- Never touch the footer build stamp, `var PAGE_DEFS`, `function panelStampRegistry`, the
  `<!-- PANEL: MASTER PLAN -->` marker, or the final `</script>` line.
- A seed array plus its `*_SYNCED_AT` constant is a fallback. Re-bake it from the live doc **only**
  when the doc is newer, keeping the seed's exact structure.
- Validate before commit: the static quickcheck, `node --check` on the extracted inline script, and
  a grep that every element id the JS references exists.

## Known open items (listed 2026-09-22 · re-verified 2026-09-23 03:10 UTC)

- `stravaSnapshot`: repaired to `{v:…}` on 2026-09-22 and still wrapped at the guard's last check
  (2026-10-22: `foundBare false`, 0 activities). The Mac task `strava-daily-sync` is now **disabled**
  (last end 2026-10-23) and the cloud *Strava wrapper guard* was disabled on 2026-10-22 — re-enable them
  together, after the `routines/mac-task-repairs.md` §1 paste.
- `openrouterFeeds` was frozen at 2026-09-13 while its writer `openrouter-feeds-refresh` reported
  `ok`; the cloud checks now treat the doc as retired (no page reads it), and the Mac task still runs and
  reports `ok`.
- Still broken on the runner in the mid-December `runnerStatus`: `nightly-self-test` and `brain-deck-sync`
  (error); `r4-quantvue-sync`, `feeds-weekly`, `fabric-deck-sync`, `brain-learn-daily`, `revenue-scan-weekly`
  (refused). `lead-triage-daily` is fixed (ok). Every weekly task has run at least once, but none has completed
  since mid-November.
- The Orca card says "Not installed yet". The stack reports "Orca Computer Use" v1.4.220 (Mac snapshot 2026-10-05; v1.4.203 on 09-16) (Stably AI)
  installed on the Mac as a standalone computer-use app, with the IDE/worktree integration **not**
  done — but that install has never been verified from anywhere but the Mac (`./mac-verify.sh`).
- **Closed since this list was written:** `r17-trading-day-log` is no longer failing (`ok`,
  last end 2026-09-22); and the old line here — "cloud routines cannot write to the artifact DB
  unattended" — is **disproved**, see `README.md` and `docs/CLOUD-WRITE-ARCHITECTURE.md`.

## Status (2026-11-01) — version 271 (dashboards: Hormozi Offer Workbench, Music School, AI Academy)

- Live: version 271 [phone masked]-1bac), published 2026-11-01. The dashboards menu now reads 41 dashboards and 3 job sites.
- Daily writers still running: Big moves (bigMoves, vanessaRecommendations, aiTeamOrg), the health sync (appleHealth,
  stravaSnapshot, healthDriveSync), the Fieldy desk, presenceAudit (new, monthly) and the hourly agentInbox sweep.
- The layers report used to read only these status notes, so it showed the deck as stale for 11 days. It now also reads
  `brain/deck-sync.json` and the daily Big-moves date (`brain/layers.py` `_deck_last`).

## Status (2026-10-22) — version 230 (list intake forms, tools per seat, Text me the brief, Zoom recaps)

Published as **version 224** on 2026-10-22 (session note; the footer stamp is not re-read here). What this
version carries, all drafts-only (`wiki/ai-team/push-button-system.md`, `context/decisions.md` 2026-10-22):

- **One Vanessa queue** — `vanessaQueue`, written by "Hand to Vanessa" on kanban, lead and deal rows, Vanessa's
  `queue_task` tool, `/queue`, the ISA Portal's outbox and the routines; worked first by the 6:25 AM cycle.
- **Push-buttons on the Vanessa panel** — Today from Vanessa (`cosBrief`), Run cycle now, TC desk + intake form
  (`tcDeals`), Draft follow-ups, Triage inbox and Recap meetings (Gmail / Fieldy / Zoom through the page's own
  connectors, writing `inboxDesk`), Text me this brief (Inkbox, Steven's own mobile only, number in localStorage).
- **Morning brief** read from `morningBrief` (6:34 AM PT, three dashboards) — the same text the Mac sends by
  iMessage and voice at 6:40.
- **Refi list and sphere list forms** writing `refiWatchList` and `sphereList`; cards for `refiWatchDesk` and
  `sphereTouches` (both routines live and running on schedule — refi watch Mondays, sphere touches on the 11th).
- **WhatsApp — Kapso** card (`whatsappKapso`), Zoom beside Fieldy in the meeting recap, Gondola travel desk through
  connect-all 4b.
- Freshness sweep once a day (15:40 UTC) with per-key cadence; routine usage cut about 34%; backup moved to Sunday
  21:07 UTC after the allowance reset.
- Still open from the earlier lists: the Mac runner was silent from 2026-10-13 (it reports again — see the
  mid-December `runnerStatus`); Zoho waits on the API tick; Strava guard disabled until the Mac task runs again.

## Freshness check

_Live facts not re-checked from the cloud: the footer build stamp and page size, the dashboards-menu count, the list of daily writers, `appleHealth`'s last real ingest, `zohoSync`'s body, and the Orca install — needs an attended read of the page, or the Mac (`./mac-verify.sh`). The live published version is now `[phone masked]-4ad9` (late December); what changed since version 271 is not recorded here._


---

<!-- source file: projects/isa-portal.md -->
# FILE: projects/isa-portal.md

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

_Live facts not re-checked from the cloud: the cloud ISA comms bridge routine's state, the 39-program / 61-lender counts, the Lofty lead count, what the portal's early-December republish (version id `[phone masked]-a325`) changed, and whether the portal has been shared with the ISA — needs an attended read of both artifacts, or Steven._


---

<!-- source file: projects/nonprofit.md -->
# FILE: projects/nonprofit.md

# Project — Active Duty Veteran & Hometown Hero Homeowners Club, Inc.

**What.** Steven's 501(c)(3). Mission: getting active-duty, veteran and hometown-hero families into
homes. Tracked on the Command Deck's Nonprofit & Future Ventures panel (Panel 31).

## Status — honest, from the deck's own counters (docs last written 2026-10-27, values unchanged since 2026-09-22)

| Metric | Value |
|---|---|
| Families housed (cumulative) | 0 |
| Grant funding secured YTD | $0 |
| Volunteer hours YTD | 0 |
| Google Ad Grant | $10,000/month (the grant allowance, not money raised) |

These are real zeros, not missing data. The organisation is in its build-out phase. Do not present
the $10,000 Ad Grant as revenue.

## Grant pipeline (live doc: `grantPipeline`)

| Funder | Status |
|---|---|
| PenFed Foundation — Military Heroes Program | Researching partnership |
| California GrantWatch | Building eligible-grant pipeline |
| Grants.gov (federal) | Not started |

No amounts and no deadlines are recorded yet on any of the three.

## Who works it

**Paloma** — grant writer (501(c)(3)), under Marcus. **Corinne** — nonprofit & grants lead.
**Hazel** — incentives & programs scout, feeds the `incentives-daily-scan` task (daily 7:50 AM PT,
still enabled and reporting ok in the mid-December `runnerStatus`).

## Open work

- Website redesign — tracked on the deck as its own artifact.
- Google Ad Grant setup for the $10K/month webinar plan (kanban, priority 3, no due date).
- The grant pipeline needs amounts and deadlines before it can be scheduled against.

## Where the live data lives

`grantPipeline`, `npFamilies`, `npGrantFunding`, `npHours` in the deck's `state` collection.
Never hand-type these numbers into a document — read the doc.

## Freshness check

_Live facts not re-checked from the cloud: the two "Open work" items (website redesign artifact, the Ad Grant kanban card and its priority) — needs Steven or an attended session reading `kanbanCards`._


---

<!-- source file: projects/usc-pjmt-530.md -->
# FILE: projects/usc-pjmt-530.md

# Project — USC, PJMT 530

**What.** Steven's current course in the **USC MS Project Management** program. Year 2 of 2,
expected graduation **August 2027**. Deadlines are synced from the Canvas calendar (last sync
recorded on the deck: 2026-08-28).

**Live classroom.** Wednesdays 5:30–7:00 PM PT (Zoom).

## Deadlines (live doc: `uscDeadlines`)

| Item | Due |
|---|---|
| Week 1 — Discussion | 2026-09-02 |
| Week 1 — Assignment & Participation | 2026-09-06 |
| Week 2 — Discussion | 2026-09-09 |
| Week 2 — Assignment & Participation | 2026-09-13 |
| Week 3 — Discussion | 2026-09-16 |
| Week 3 — Assignment & Participation | 2026-09-20 |
| **Week 4 — Discussion** | **2026-09-23** |
| **Week 4 — Assignment & Participation** | **2026-09-27** |
| **Week 8 — Final Assessment** | **2026-10-19** |

Every row above is now past — the last, the Week 8 Final Assessment, was due 2026-10-19 — so the course's
eight weeks are over. Rows dated before today must render as passed, not upcoming.

## Why it is in the brain

- It competes for the same calendar as the loan desk. Any capacity planning that ignores a Wednesday
  evening class or a Sunday assignment deadline is wrong.
- The MS PM track plus the Chicago Booth CAIO program (starts Sep 2027) is the stated path to the
  CAIO/consulting line of business — it is a business project, not only schoolwork.

## Where the live data lives

`uscDeadlines` and `uscSchedule` in the deck's `state` collection, plus `calendarSnapshot` for the
week's actual calendar. Read the doc; do not re-type the table.

## Freshness check

_Live facts not re-checked from the cloud: whether PJMT 530 is still the current course, the next term's course, its deadlines and live-class time, and the August 2027 graduation date — needs Steven or a fresh Canvas sync. The deck's `uscDeadlines` and `uscSchedule` docs still hold only PJMT 530 (last written 2026-10-27, no new rows)._
