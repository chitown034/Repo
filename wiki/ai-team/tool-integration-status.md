# Tool & integration status

What is actually connected, installed, or merely proposed — read this before assuming a seat can do something because its description says so. Status categories follow `wiki/dashboard-ops/index.md`'s rule: a task existing is not a task running, and a connector existing is not a connector enabled.

## Connectors (claude.ai)

**Connected and answering** (newest section of `integrations/CONNECTIONS.md`): Gmail · Google Calendar · Drive · Docs · Sheets · Slides · Notion · Slack · Zoho CRM · Fieldy · TidyCal · Strava · Composio · Inkbox · Canva · Zoom · Pabbly · WhisperAI · Context7 · AccuWeather · Spiral · Hooked Avatar · Eromify, plus the authless travel/shopping tools. **Needs reconnect:** Candid, Turo.
**API-blocked, connection active:** Zoho CRM — the connector answers, but the API path still waits on the Zoho API grant (Developer Permissions → API access, "Zoho CRM API Access") that only Steven can give.
**Mac only, live:** Lofty — `lofty-bridge` MCP + `lofty-cli`, no Composio toolkit; key in place and syncing since 2026-10-07 (54 leads). Speed to lead is not measurable yet: the bridge's lead list carries no lead id (`integrations/mac-fix-isa-kpi-2026-10-08.md`).
**Retired as a research path:** You.com (replaced by the Claude subscription's own search; its connector is still listed as connected, but no surface may call it). **Never completed:** GoHighLevel.
**Connect incomplete:** Lofty (claude.ai connector) · Microsoft 365 · BlackRock Advisor Center · Health Data Avatar · Plaid · PlayMCP · Similarweb · Distribb. **Not connected:** Higgsfield.

## Local MCP / bridges (Mac)

TradingView · Apple Health (+ apple-health-xml, health-export — the ingest daemon has gone unresponsive for stretches; check `runnerStatus` for current state) · Lofty (read-only) · notion-brain · OpenTerminal · OpenRouter (no API key) · ruflo (claude-flow) · API Nation · filesystem · fetch · memory · git. Plus the Plaid bridge (no keys) and Magica.

## Mac scheduled tasks and cloud routines

Both run under their own status doctrine — see `wiki/dashboard-ops/task-catalog.md` and `routine-catalog.md` for the current per-task/per-routine state. In short: the daily research cadence (weather/news, calendar, rates) is the layer that reliably holds; the weekly review/self-improvement layer is the one that has repeatedly failed and needs fixing first.

## Orca — installed on both Macs; the older proposal below is history

Newer record (`integrations/CONNECTIONS.md`, 2026-10-23 sections): Orca is installed on Mac 1 and Mac 2 by `connect-all.sh` step 6c and opened on the Repo folder, and the Agent OS wires the roster into it (`wiki/ai-team/agent-os.md`); phone pairing is still Steven's scan, and the Alienware has not been set up. What follows was the 2026-10-08 reading.

**Orca Computer Use v1.4.220 (Stably AI; Mac toolkit snapshot 2026-10-05, v1.4.203 on 09-16) is reported installed on the Mac as a standalone computer-use app — unverified from the cloud — NOT integrated with Claude Code.** The separate `stablyai/orca` parallel-worktree IDE is **not installed**. This is a **proposal only**: an "Anything/Orca computer-use executor" seat under Elon, for sites without an API, vetted by the CTO Innovator (and Elena, for security) before it becomes real. Do not report Orca as a working executor seat, and do not confuse the installed standalone app with the unbuilt IDE integration.

## Laya — installed on Mac 1; the older proposal below is history

Newer record (`integrations/CONNECTIONS.md`, 2026-10-23 sections): Laya is installed on Mac 1 with its MCP server registered and routed a real test question after the `score_label` fix; on Mac 2 its install stalled (Intel, no wheel) and is unproven; the Alienware has not been set up. What follows was the 2026-10-08 reading.

**Laya** (`github.com/NandhaKishorM/laya`, Apache-2.0) is a local, non-autoregressive "System 1" decision model: typed choice/score/yes-no answers in a single forward pass, roughly 33 ms on GPU, with an MCP server available via `pip install "laya[mcp]"`. It is **proposed** as the brain's zero-token router/ingest classifier under Derek — a fast local pre-filter ahead of a full LLM call — and is **not yet installed on the Mac**. Treat any mention of Laya doing live routing today as wrong until this status changes.

## 77skills.ai — proposed, not purchased

**77skills.ai** is a paid ($77) pack of 77 business skills delivered as markdown/`SKILL.md` files. It is **not purchased and not installed**. The intended import path is a skill-pack importer being built at `integrations/skill-packs/`, with an **ECC security review required before anything from the pack is enabled** — a purchase decision alone does not clear that gate.

## Skills actually in the repo today

The three skills Steven asked for — **interview-me**, **prompt-master**, **skills-refresh** — are among the 60 `SKILL.md` skills now in this repo's `.claude/skills/` (`bin/brain toolkit`). Installing them onto each Mac is the job of `scripts/brain-sync.sh` (now in the repo; its run on each Mac is not confirmed from the cloud) — a skill existing in this repo is not the same as it being live on Steven's Mac until that script has actually run there.

## See also

- `wiki/ai-team/org-chart.md` — which seat each connector or bridge belongs to.
- `wiki/ai-team/model-tiering-dispatch.md` — the ECC review gate every proposal above must clear.
- `wiki/dashboard-ops/task-catalog.md` / `routine-catalog.md` — live status detail for the tasks and routines mentioned here.

Source: Command Deck, "Connectors / Local MCP / Mac tasks / Cloud routines / Skills / Agents" toolbox card (`AI_TEAM_TOOLBOX`) for the connector/bridge/task/routine sections. The Orca/Laya/77skills/repo-skills statuses are Steven's own stated facts about tools outside the deck's current toolbox card, recorded here for the first time — not yet cross-checked against the deck itself.

*Updated 2026-10-08: Perplexity removed (2026-10-05); Lofty live; browser-use and OpenDesign proven in the cloud, Mac install pending (`integrations/browser-use/`, `integrations/open-design/`).*

## API Anything — websites as read-only APIs

**API Anything** (added 2026-10-08, `integrations/api-anything/`): turns a website into read-only operations Claude calls over plain HTTP (MCP server `api-anything`: list_sites, list_operations, call_operation, login). Proven in the cloud; Mac install is one command. Site connections run on the Mac (`integrations/api-anything/mac-connect-sites-2026-10-09.md`): FRED and Freddie Mac PMMS now; Redfin, lender, builder and homes.com pages only after Steven's terms-of-service yes per group; never ShowingTime, Showami, SkySlope or zipForms (client data). Owner Derek; risk owner Elena.

## Remote control — both Macs, Claude sessions and Orca (2026-10-09)

Steven asked for remote control of his two Macs ("this computer" and the other) from his dashboard. Built, tested against stubs, **not yet run on a Mac**:
- **Claude sessions:** `integrations/remote-control/rc-agent.sh` keeps one `claude remote-control` server running per Mac (LaunchAgent, asks first, no poller, needs the claude.ai subscription login; an API key or gateway blocks it). Claude Desktop sessions join the same list through `/remote-control` in its Code tab. Remote Control steers sessions; it does not click the Desktop window.
- **Orca:** `integrations/remote-control/orca-remote.sh` wraps Orca's own `orca serve` / `orca environment add`. A pairing link is a secret equal to control of that Mac's agents: pair only over his own network, never store it, never grant desktop control.
- **Dashboard:** the Command Deck Toolkit tab has a "Remote control" card. It cannot reach the Macs; it shows what Steven pastes from each Mac's `report` line, with its age, and refuses pairing links. Org chart: Derek's team has a "Remote Control" lane (Sam).
- **Failover:** `claude-auto --doctor` and `install-failover.sh` (integrations/omniroute-failover) diagnose and fix why OmniRoute does not take over at the Claude limit.
- **Keep going (2026-10-09):** `claude-auto --keep-going` — Steven's own sessions continue on OmniRoute's free models at the Claude limit (type `/exit`, press Enter) and go back to Claude once it resets, same conversation. Client data never goes free. Built and tested here (265 failover checks); not yet run on the Mac. Owner: Integration Engineer under Elon; security gate Elena.
- **Wave 2 (2026-10-11):** (1) **Computer Hub** — Panel 40 on the Command Deck; Alienware installer `integrations/alienware/alienware-setup.ps1` (Orca, Laya, Bonsai 2 27B, optional Ollama/AnyDesk/Tailscale; lint-clean, never run on Windows); AnyDesk deep-link tool `integrations/anydesk/` (no passwords stored). (2) **Trading Research Desk** — `integrations/trading-desk/` (85 tests pass, paper only, no broker code), Panel 41. (3) **Loan task agents** — tax assessor (San Diego & Riverside public records) and loan pricing prep skills; `integrations/loan-stack/CONNECTIONS.md` lists ARIVE, Zoho, Lofty, SkySlope, Dotloop, Ticor and county records with what Steven must do (accounts and credentials are HALT items; ARIVE API terms unverified). (4) **Events scout** — `integrations/events/` (36 sources, 34 tests; the cloud sandbox could reach none of them, so the first real scan must run on a machine with internet). (5) **Third-party packs** — registry and Mac installer in `integrations/skill-packs/`; the permission checker blocked importing third-party skills into the repo, so they install on the Mac by Steven's hand. (6) **Reverse engineering** — gated skill for REA. (7) Dashboard motion layer and new org-chart nodes spliced into the Command Deck.
- **Browser control + skill discovery (2026-10-10):** `agent-browser` (Vercel, CLI 0.39.0) and Microsoft's Playwright MCP (0.0.83, 25 browser tools) let Claude Code and Claude Desktop open websites, read them, fill forms and click for Steven; `find-skills` + `npx skills find <topic>` find a skill for whatever he is doing; `web-design-guidelines` (deck/portal UI review) and `writing-guidelines` (copy review) vendored from vercel-labs/agent-skills. Skills are in `.claude/skills/`; the Mac installer is `integrations/browser-agents/install.sh` (asks y/N each step, ends with a browser self-test). Tested in the cloud sandbox (fill + click + read PASS; MCP lists 25 tools); not yet installed on the Mac. agenticskills.io does not resolve — nothing installed from it. Guardrails: stop before submit/send/pay/sign, never type a password, CRM sites read-only. Owner: Integration Engineer; Elena gates; every seat may use them through Vanessa. See `integrations/browser-agents/README.md`. **In the weekly loop (2026-10-10):** step 2c of `loop-engineering` (and step 5b of the Sunday 1:05 PM cloud routine) uses all four — find-skills once per open gap, agent-browser to dogfood the Command Deck and ISA Portal read-only, web-design-guidelines on the deck/portal HTML, writing-guidelines on the weekly brief; `skills-refresh` step 5b checks they are installed and pinned; the scout watches their releases for upgrades.
- **Weekly scout (2026-10-09):** `integrations/scout/scout.py` scans GitHub (new/rising repos: MCP servers, Claude Code plugins, skills, hooks, agent CLIs, memory, real-estate/mortgage/CRM APIs), releases of tools already in the stack, the official MCP registry, npm and Hacker News for the last 7 days; scores each for fit with Steven's stack, tags its owner seat, marks NEW, writes `docs/reports/SCOUT.md`. Runs free in the GitHub `scout` workflow (Sat 06:23 UTC) and as step 2b of the weekly loop; Disruption Scout → Nadia grades → Elon gates → Steven approves. Proposal only — installs nothing. First run 2026-10-09 in the cloud sandbox: MCP registry and npm reached (1,051 items, 454 relevant); GitHub and Hacker News are blocked from this sandbox and run in the GitHub workflow and on the Mac.
- **Dispatch planner (2026-10-09):** `bin/brain route "<request>"` turns a request into the org chart's parallel plan — lead seat, seats that join, waves of ≤8, gates (Alexandra, ECC, Vanessa last), HALTs. Rules live in `wiki/ai-team/cross-functional.md`; self-tested by `bin/brain loop`.

## context.dev and the AI Replica Studio (2026-10-09)
- **context.dev** (web scraping, brand intelligence, structured web data) is connected through Composio (account added 2026-10-09). A read-only brand search proved it that day; the free allowance showed 1,000 credits, 1 used. Owner: Sofia (marketing) for brand look-ups; Integration lane for the connection. Rule: public/brand data only, never client data.
- **AI Replica Studio** is a *plan*, not a system yet: `integrations/ai-replica-studio/PLAN.md`. Weekly real-estate and loan-officer videos of Steven's avatar, scripts by the Marketing Agent, compliance read by Alexandra, Steven approves every video, scheduled posting through the connected Facebook / Instagram / LinkedIn / YouTube accounts. Avatar provider and voice are Steven's decisions; he records his own consent and samples.

## Added 2026-10-12 (cloud-built, not yet run on a Mac)

| Item | Status | Where |
|---|---|---|
| OpenStock market viewer (AGPL) | installer + Panel 41 card published (deck v190); loopback only; needs Steven's free Finnhub key | `integrations/openstock/` |
| n8n workflow library (2,061, MIT) | read-only catalog + gated inactive staging; 1,013 with no unsafe flag; nothing activated | `integrations/n8n/WORKFLOW-LIBRARY.md` |
| Agent files for Orca / Claude Code | 172 generated then (179 agent files in `integrations/agent-os/agents/` now, for the 185-seat roster), linked by `install-mac.sh` (never overwrites); `claude --agent <seat>` on any machine | `integrations/agent-os/agents/` |
| setup-health CI | green since run #19 (shellcheck + buffered-output fixes) | `.github/workflows/setup-health.yml` |

## WhatsApp — Kapso (2026-10-13)

Installed by `go.sh` step 11 (`integrations/kapso/install-mac.sh`): Kapso plugin + user-scope MCP `kapso` for every Claude Code session, Orca included. Status: **installed on the next go.sh run, sign-in needed** (Steven: `claude` → `/mcp` → kapso). Phase 1 = sandbox number + Steven's phone; Phase 2 (business number, clients) = Needs-Steven packet. Deck card "WhatsApp — Kapso" reads `whatsappKapso`, written by the `kapso-inbox-sync` task (spec §5b); replies live in any session or unattended by `vanessa-whatsapp-inbox` (§5c, Kapso mode: reads only Steven's number, sends only to it). Rules: `.claude/skills/whatsapp-kapso`.

## Freshness check

_Live facts not re-checked from the cloud: the Mac's local MCP bridges, Lofty's `lofty-bridge` lead sync, Laya and Orca on Mac 2 and the Alienware, and the Mac installs of browser-use, OpenDesign, OpenStock, the browser agents and Kapso — needs the Mac (a fresh `connect-all.sh` REPORT). The claude.ai connector lines were re-read from the newest dated section of `integrations/CONNECTIONS.md`._
