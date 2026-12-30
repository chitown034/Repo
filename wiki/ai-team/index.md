# Wiki — AI team

Who owns what, which model a seat runs on, what it may decide on its own. Use this to route a
question to a seat. For project status use `projects/ai-team.md`; this page is the routing layer.

**Status: written.** The routing table below sends a question to the right seat; the four pages
hold the actual detail once you know which seat or layer you need.

## Pages

| Page | One-line summary |
|---|---|
| `toolkit.md` | **Generated** by `bin/brain toolkit --write`: every skill, plugin, connector (with live status), cloud routine and Mac task, grouped under the seat that owns it; who has no tool of their own. |
| `org-chart.md` | The full seat map: Steven → Vanessa/Steve/ISA → 8 executives with named reports and ruflo benches |
| `model-tiering-dispatch.md` | Which model each layer runs on, ≤8-parallel/≤4-web-research dispatch rules, trust levels, the ECC gate |
| `tool-integration-status.md` | Connectors, MCP bridges, tasks/routines/skills status — plus honest Orca/Laya/77skills proposal status |
| `capability-matrix.md` | Which seat can reach which tool (browser, skill finder, scout, loan agents, trading desk, Computer Hub) |
| `computer-hub.md` | Mac 1, Mac 2, Alienware, tablet, phone: Claude Remote Control, Orca, AnyDesk, local AI |
| `third-party-packs.md` | The repos Steven asked for (18 on 2026-10-11, then later registers): installed, held or declined, and why |
| `agent-os.md` | Every agent through Laya (lane), Jarvis (recall) and Orca (launch): `bin/brain os`, 185/185 reachable |
| `agent-loop.md` | Agent Loop (2026-12-24): goal → sense → plan → act → check → learn in the Broker Command Center, Sellbird + Bland as outreach tools behind approval, guardrails, lessons; seat Loop Orchestrator |
| `agentic-loop-engineering.md` | Agentic loop engineering and the AGI track (2026-12-24): the five phases, L permission levels vs M maturity stages, patterns, failure modes, three lenses, where each dashboard shows it |
| `top-producer.md` | Top Producer (2026-12-24): ten-page operating system in the Broker Command Center, ranked daily moves, scoreboard, prospecting, listing health, deal risk; seat Paige |
| `live-tools.md` | Live Tools (2026-12-29): Quick Command, Inbox Radar, Meeting Prep, Notes to Action, File Finder, Decision Lab, Data Vault in the Broker Command Center; existing seats |
| `ai-workforce.md` | AI Workforce (2026-12-29): 14 specialist bots and Vanessa as Chief of Staff in the Broker Command Center; draft, review, approve, hand off |
| `offer-letters-and-ops-manual.md` | Offer Letters (28 letters, builder, fair-housing checker) and the Operations Manual (576 procedures in one repository) in the Broker Command Center; Word and PDF export (2026-12-29) |
| `va-law-2026-12.md` | New VA rules (checked 2026-12-30): 14-day Guard/Reserve eligibility with a 1-point higher fee, fee table fixed to 2037, Richard Star Act, 2027 partial-entitlement limits |
| `improvement-loop.md` | Improvement Loop (2026-12-30): operating score, ranked proposals, experiments and lessons in the Broker Command Center; 18 bots, 34 letters, 584 procedures |
| `cross-functional.md` | Who leads, who joins, the parallel waves, the gates and the HALT words — the rules `bin/brain route` runs |
| `bot-crew.md` | The Bot Crew: 355 chat agents mirroring this org chart — 13 executive/mentor cards, named and desk seats, 8 pods and 12 workflows runnable, org-chart panel, 20 connectors behind approval cards (2026-10-22) |
| `desk-seats.md` | The seven desk seats (Opus 5.5 since 2026-11-08) added 2026-10-22 (refi watch, sphere nurture, voicemail/inbox triage, document intake, open house, travel desk, meeting scribe): role, owns, HALT, starting page |
| `push-button-system.md` | The 2026-10-22 architecture: one `vanessaQueue`, the 6:05 → 6:25 → 6:34 → 6:40 morning schedule, the deck push-buttons, pods and gates, the one-word mods, Pabbly workflows 1–11, the Mac paste |
| `mentors-and-benches.md` | Maxwell, Apex, James, Kevin (name settled 2026-10-07), and what a "bench" row actually counts |

## Routing by lane

| Owns (ask about) | Seat | Model tier |
|---|---|---|
| Anything at all, first | **Vanessa** — Chief of Staff / COO, orchestrator, council chair | Fable 5.2 masterminds |
| Net worth, income, budget, liabilities, close | **Marcus** — CFO | Opus 5.5 |
| Marketing, campaigns, content, social, email | **Sofia** — CMO | Opus 5.5 |
| Automation health, connectors, stack, what is broken | **Derek** — CTO | Opus 5.5 |
| TRID/RESPA/Reg Z, VA-FHA-USDA compliance, disclosures | **Alexandra** — CCO | Opus 5.5 |
| Where AI genuinely helps vs hype; tooling evaluation | **Nadia** — CAIO, outward disruptor | Opus 5.5 |
| Pipeline, conversion, the Six Levers | **Victor** — CRO | Opus 5.5 |
| Data/cyber risk, credential hygiene, access | **Elena** — CISO | Opus 5.5 |
| Feasibility of anything Nadia proposes; the engineering team | **Elon** — CTO Innovator, inward architect | Opus 5.5 |
| Lending / real-estate specialist work | **Vanessa (broker skill)**, Harrison, Gwen, Marguerite | Opus 5.5 |
| Broker coaching, weekly pipeline review | **Maxwell** — Broker Mentor & Coach | Opus 5.5 |
| Order flow, market structure, a trade idea | **Apex** — Trade Advisor Mentor (research only) | Opus 5.5 |
| Family office, tax strategy, estate | **James** — Wealth Advisor | Opus 5.5 |
| Personal development, the 11-Dimension check | **Kevin** — Personal Development Mentor | Opus 5.5 |
| Execution, reports, benches | The named report seat | Opus 5.5 |
| Refi watch list, sphere touches, voicemail/inbox triage, contract dates, open-house follow-up, travel, meeting recaps | **Refi Watch Analyst**, **Sphere Nurture Coordinator**, **Voicemail & Inbox Triage**, **Document Intake Clerk**, **Open House Captain**, **Travel Desk**, **Meeting Scribe** — drafts only (`desk-seats.md`) | Opus 5.5 |
| Research heavy lifting | **Claude web research** — WebSearch/WebFetch on Steven's Claude subscription (Perplexity removed 2026-10-05) | Opus 5.5 |

**Kevin is the mentor seat's name everywhere** (Steven, 2026-10-07: "replace Cole with Kevin throughout"). The
skill is `kevin-mentor` (`.claude/skills/kevin-mentor/`, and `integrations/claude-desktop/kevin-mentor.zip` for
Claude Desktop); it writes to the deck's `kevinChat` thread. The old `cole-mentor` Desktop skill is retired.

## Delegation rules

- Vanessa routes; the seat answers; Vanessa consolidates into **one** answer. `bin/brain route "<request>"` prints the
  plan (lead, joins, waves, gates, HALTs) from `cross-functional.md`.
- **≤8 sub-agents in parallel. ≤4 web-research sub-agents per wave.** A stall gets 2 retries, then a
  re-route, then a Needs-Steven packet.
- **Proposal-only seats:** Nadia (weekly Disruption Brief — replace / upgrade / adopt), Elon
  (feasibility gate on every Nadia item), the LLM Council, the digital twin, the hedge-fund
  committee. They produce proposals, never changes.
- **ECC** (standards, test, observability, accessibility, security, dependency, agent-safety officers
  under Derek) reviews every change. It is a **gate, not a store** — never recall from it.
- **Integration Engineer** (under Elon) owns CRM & connectors: Lofty (`lofty-bridge` MCP), Zoho
  (Composio, API-blocked), CLI-Anything wrappers for homes.com / SkySlope / zipForms.

## Trust levels

| Level | Means |
|---|---|
| L1 | Report only. Proposes; Steven acts. |
| L2 | Drafts for approval. Nothing leaves without a human yes. |
| L3 | Owns end-to-end inside a named boundary. |

Graduation L1 → L2 → L3 is earned, never assumed: a seat needs a run of consecutive correct runs
under the loop-engineering gate. Nothing goes straight to L3.

## Freshness check

_Re-checked 2026-12-24 against `context/decisions.md` (2026-11-08 every seat on Opus 5.5; 2026-11-10 Vanessa on Fable 5.2), `integrations/agent-os/agents.json` (185 seats) and `bin/brain loop`._
