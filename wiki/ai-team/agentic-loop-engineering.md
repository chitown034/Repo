# Agentic loop engineering and the AGI track (added 2026-12-24)

How the second brain and the dashboards improve themselves, in plain words. An **agentic loop** reads the situation,
plans, acts inside set limits, checks its own work and keeps the lesson. **AGI** (artificial general intelligence)
usually means a system that can learn and do most intellectual work as well as a person. There is no agreed test for
it. **This system is an agentic loop, not AGI.** The "AGI track" is a scorecard of the loop, not a claim.

## The five phases
| Phase | What happens | How it is measured here |
|---|---|---|
| Sense | Read the feeds and stores, note the age of each | Feeds on time (`feedFreshness`), layers inside their cadence |
| Plan | Rank the next moves | Four courses of action, `bin/brain recs --coas` |
| Act | Do the work at the allowed level | Trust levels (`trustLevels`), agents reachable |
| Check | Test before trusting | Gold questions, routing self-tests, doctor, a second-agent review |
| Learn | Keep the lesson | Approvals and declines re-weight tomorrow's ranking |

The 6D Brain draws the same loop with six stages, because it counts Remember (the pages) as its own stage.

## L levels and M stages: the difference
- **L levels are permission.** L0 plan only, L1 reports, L2 drafts for approval, L3 internal steps alone, L4 auto-send,
  which is **locked**. Only Steven raises a level, after a full week of correct runs.
- **M stages are maturity.** M0 manual, M1 assisted recall, M2 plans its day, M3 acts on approval, M4 verifies itself,
  M5 improves itself. A high M stage never grants a higher L level.

## Patterns
- **Think, act, observe:** one step, look at the result, choose the next.
- **Plan, then execute:** agree the steps before starting.
- **Maker and checker:** one agent works, a different one tries to break it.
- **Router:** send the question to the one right leaf.
- **Orchestrator and workers:** one lead, at most 8 agents in parallel.
- **Human gate:** stop for anything licensed, paid, sent or irreversible.
- **Learning loop:** feed every decision back into the ranking.

## How agentic loops fail, and the fix
- Ran but produced nothing: score the age of the output, not the run.
- Same recommendation every week: drop duplicates, escalate once, stop.
- Grades its own homework: use a separate checker and hold-out tests.
- Retries forever: 2 retries, another seat, then a Needs-Steven packet.
- Chases the score: tie the metric to a real outcome.

## Three engineering lenses
**Harness** is the scaffolding agents run inside. **Graph** is how the knowledge connects. **Loop** is whether the system
gets better. `bin/brain weekly --write` scores all three into `docs/reports/WEEKLY-IMPROVEMENTS.md`.

## Where it lives
- **Command Deck:** a loop strip on every page, and the Agentic Loop & AGI Track panel on Orchestration & Loop, with a
  loop designer. Source: `dashboard/command-deck/agentic-loop.html`.
- **6D Brain:** the Agentic loop & AGI track panel, a loop-stage lens, and the stage of each page you open.
- **Broker Command Center:** the outreach Agent Loop, `wiki/ai-team/agent-loop.md`.
- **Scorecard:** `dashboard/brain-4d/agi_track.py` writes the deck's `agiTrack` document from the latest `bin/brain loop`.
- **Off switch:** `bin/brain harness kill --all --reason "why"`, and `--release` to resume.
