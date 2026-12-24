# Wiki — Dashboard ops

How the Command Deck, its documents and its automations actually behave. This is the page that keeps
the brain honest about what runs.

## The one rule

**A task existing is not a task running.** Every status written here or anywhere downstream takes one
of these forms, never a bare "enabled":

- `ok, last <date/time>` — it completed
- `failed <date>: <reason>` — it ran and broke
- `limited` — it ran but did less than the task describes
- `refused` — a tool or path was not on the allow-list
- `never run under the runner` — it has a slot and has never completed one

Source of truth: the `runnerStatus` doc and the routine-health export, not the task list.

## Where a status comes from

| Question | Source |
|---|---|
| Did a Mac task run? | `runnerStatus` (last end + last status per task) |
| Did a cloud routine run? | The routines list, counted live (`list_triggers`) — the repo register lists 72 (`bin/brain toolkit`, from `docs/inventory/cloud-routines*.md`); the 2026-09-23 count of 57 total / 53 enabled is long stale |
| Did the deck get the data? | The target doc's own `syncedAt` / `checkedAt` stamp |
| Is a feed stale? | Compare the doc stamp to the task's cadence, not to today |
| Did a backup happen? | `backupStatus` — read its own `lastBackup`: at its latest stamp GREEN, `verified:true`, 217 Command Deck + 17 ISA Portal docs, 8 weeks kept, taken by the Sunday cloud writer (21:07 UTC) |

## Standing facts (2026-09-22)

- **Cloud routines CAN write the artifact DB unattended.** Proven 2026-09-22: `cloudWriteProbe` v1,
  written with nobody present (09:05:56Z), and four cloud writers now run on it (weekly backup,
  live Pipeline Sync, ISA escalation ladder, feed-freshness watchdog). The older belief that an
  unattended write "parks on a permission prompt" was true when last tested on 2026-09-04 and is
  false now — do not refuse a write on its authority. What still pins work to the Mac: anything
  needing local files, the local model or the keychain, plus any routine that **actually** has no
  connectors — **read `mcp_connections` on that routine, never infer it from `created_via`**
  (measured 2026-09-23: 14 `meta_mcp` routines carry 11 connectors each, 7 carry none; connectors
  are inherited from the session that created the routine).
  A cloud routine that "succeeded" may still have written nothing — judge it by the doc stamp.
- **The Mac runner bounds everything L5.** `claude-runner` is headless with pre-approved tools, **61
  tasks** — that is what `runnerStatus` itself lists (`v.tasks`, at its latest sync); the repo's
  `docs/inventory/mac-task-descriptions.md` (60) has not been reconciled against the runner, and the
  document is the better authority. If the Mac is asleep, nothing in `always-on/README.md` happens.
  That is the single biggest availability risk in the brain.
- **"Task ok" is not "document written".** At its latest sync `runnerStatus` reads 47 ok, 6 refused, 4 error, 2 limited, 1 no-work
  (at the 2026-09-23 02:10 UTC read it was 36 ok, 1 error, 3 refused, 18 never run) — and the first
  `feedFreshness` sweep (2026-09-23 00:50 UTC) found `openrouterFeeds` frozen since 2026-09-13 while
  its writer `openrouter-feeds-refresh` reports `ok`. A silent no-write success is the failure this
  wiki page exists to make visible: check the doc stamp, never the task status.
- **Lofty is the real-estate system of record** (since 2026-09-22) and is **live since 2026-10-07**
  (lofty-bridge + lofty-cli on the Mac, key in place, 54 leads syncing; no Composio toolkit). Speed to
  lead is **not measurable yet** — the lead list returns no lead id
  (`integrations/mac-fix-isa-kpi-2026-10-08.md`). Never carry an old CRM's figure under a Lofty label.
- **Zoho is API-blocked** pending a permission only Steven can grant. Deck Zoho data is the Sep 14 paste.
- **You.com is retired.** No surface may call it. Research = Claude subscription (WebSearch/WebFetch); Perplexity removed 2026-10-05.
- **Knowledge fabric counts** (`knowledgeFabric`, read at its own latest stamp, the same runner pass as `runnerStatus`): Second Brain 90
  rows · vault 867 notes · Jarvis 4,066 documents · graph 728 nodes / 1,074 edges · Ruflo 239 entries ·
  **Drive folder 0 files** (deck count; on 2026-10-09 the claude.ai connector found 1 file there — see `references/google-drive.md`). The doc is still being written, though the runner's own line for `fabric-deck-sync` reads
  refused at its last run (`integrations/CONNECTIONS.md`, newest section) — judge it by the doc stamp. Two
  counts on that row are still not what they look like: the **graph** figure was the 2026-09-13 build
  (`knowledgeGraph` had not moved and `ops-knowledge-graph` had never run, as of 2026-10-26 — not re-checked), and the **Drive**
  figure is the Mac's count (0), while the claude.ai connector (cloud sessions, read-only) finds 1
  file — the 69-row Notion export, synced 2026-09-22. Steven approved indexing it on 2026-10-09; see
  `references/google-drive.md`.

## Pages

**Status: written.** Each page describes categories and the operating rules, not a row-by-row live
table — a row-by-row table would drift the same day it was written. Ask the named doc for a current
count, per the "one rule" above.

| Page | One-line summary |
|---|---|
| `db-docs.md` | What the `state` collection's documents mean, the `{v:...}` shape rule, and which docs are known to carry a not-really-live body |
| `panel-map.md` | The deck's fifteen tabs and panels, and which docs feed the ones relevant to this repo's wikis |
| `task-catalog.md` | The Mac task rhythm under `claude-runner`, and how to read a task's status honestly |
| `freshness-routines.md` | Which routine refreshes each Command Deck block and how often (daily minimum since 2026-10-12), the sweep safety net, and what only the Mac can write |
| `routine-catalog.md` | Cloud routine categories, the disproved "can't write unattended" rule, and the connector-inheritance gotcha |
| `process-coverage.md` | Every deck document → writer, cadence, owner seat; gaps first; the live Process coverage card and `bin/brain coverage` (Nova, 2026-10-26) |
| `connections.md` | Is a connector, CRM or integration actually working — links to `integrations/CONNECTIONS.md` |

- `integrations/n8n/WORKFLOW-LIBRARY.md` — 2,061 ready-made n8n workflows as a read-only catalog (`workflow-library.sh find/show/stage`); staged inactive only, client-facing writes are Steven's switch (2026-10-12).

## Freshness check

_Live facts not re-checked from the cloud: Lofty's Mac bridge (lofty-bridge, lead count), whether the knowledge-graph build is still the old one, and every Mac task's real slot history — needs the Mac (a fresh `connect-all.sh` REPORT). The counts below were re-read from the Command Deck docs at their own stamps._
