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
