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

- Live: version 271 (1793567346-1bac), published 2026-11-01. The dashboards menu now reads 41 dashboards and 3 job sites.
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

_Live facts not re-checked from the cloud: the footer build stamp and page size, the dashboards-menu count, the list of daily writers, `appleHealth`'s last real ingest, `zohoSync`'s body, and the Orca install — needs an attended read of the page, or the Mac (`./mac-verify.sh`). The live published version is now `1797819545-4ad9` (late December); what changed since version 271 is not recorded here._
