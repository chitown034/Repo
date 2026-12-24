# References — the register of source documents

This is a **register, not a library.** It records what a source is, where it lives and how current it
is. It never holds the content. A page here is a pointer plus enough description that a router can
decide whether opening the source is worth the tokens.

## Playbooks (digitised, 2026.1 editions, ~1,700 pages combined)

| Source | Pages | What it decides |
|---|---|---|
| The Ultimate Mortgage Broker SOP | 221 | The ARIVE-platform loan flow, end to end |
| The VA Loan Mastery Playbook | 362 | VA deal structuring — the core of the book of business |
| The Complete Loan Programs Mastery Playbook | 526 | Program-selection decision trees |
| The Ultimate Realtor Playbook | 602 | The SPACE / LPT operating manual |

Only extracted content is on the deck. These are the **primary** source for any program or process
question — cite the playbook and the chapter, and say when you are working from the deck's extract
rather than the full document.

## Live systems (pointers, not stores)

| System | What it is | Where its state is reported |
|---|---|---|
| Command Deck | The dashboard artifact | `projects/command-deck.md` |
| ISA Portal | The ISA-facing artifact | `projects/isa-portal.md` |
| Obsidian vault | Visual layer + Jarvis's index source (`50-AI-Team`, `60-Knowledge`, `70-Briefs`) | `OPTIMIZATION.md` |
| Notion Second Brain DB | **The record.** Synced by `brain-deck-sync` | `always-on/README.md` |
| Company Brain Blueprint (AI Horizon flyer, Drive) | Files → vector → entity graph → cache → agents; mapped layer by layer to this brain, with the one-department build challenge answered | `references/company-brain-blueprint.md` |
| Google Drive "Second Brain" folder | Read-only mirror of the Notion DB (1 file, synced 2026-09-22), reached through the claude.ai connector; the brain's own 13 `SB` Docs live in the separate SECOND BRAIN folder | `references/google-drive.md` |
| Jarvis (OpenJarvis `memory.db`) | Local index + on-device voice; verify with `integrations/jarvis/jarvis-setup.sh` | `integrations/jarvis/README.md` |
| Graphify | The knowledge graph in `vault/60-Knowledge` (728 nodes, built 2026-11-15) | `knowledge-graph/README.md` |
| Ruflo | Research-and-memory bench; weekly graph summaries | `OPTIMIZATION.md` |

## External directories (pointers only)

| Source | What it is | How current | Why you would open it |
|---|---|---|---|
| openalternative.co/alternatives/ | A public directory of open-source alternatives to commercial software (Steven's description; site egress-blocked from the cloud on 2026-09-22, not yet read) | Live site, unverified | When a paid SaaS comes up for renewal, or CTO Innovator wants a self-hosted option. Nothing to install. |

## Tools and candidates (2026-09-28)

Same four facts as any other row here — **no content copied, pointers only.**

| Source | What it is | How current | Why you would open it |
|---|---|---|---|
| **Laya** | `integrations/laya/` in this repo (the built package); upstream `github.com/NandhaKishorM/laya` (Apache-2.0, Convai Innovations), docs at `nandhakishorm.github.io/laya`, model `convaiinnovations/laya` on Hugging Face | 0.3.21, cloned `$S/r11/laya` 2026-09-28; proven in the R11 sandbox; **reported installed and registered on Mac 1 with one real test** (Mac report #3, `integrations/CONNECTIONS.md` 2026-10-23). Hugging Face is blocked from the cloud sandbox; see `integrations/laya/README.md` | Before changing `router-questions.json` or `laya_route.py`, or before running `integrations/laya/install.sh` on the Mac |
| **Orca** | `github.com/stablyai/orca` (MIT) — "the AI Orchestrator": runs Claude Code and Codex side by side in worktrees, with an iOS/Android **mobile companion** to monitor and steer agents | Installed on Mac 1 and opened on the Repo folder, phone pairing Steven's (Mac report #3, `integrations/CONNECTIONS.md` 2026-10-23); last version the Mac reported **v1.4.220 — unverified from the cloud** (2026-10-05 snapshot; v1.4.203 on 2026-09-16) (F-V2-23; confirm with Section 3 of `integrations/mac-fix-all-2026-10-05.md` — `./mac-verify.sh` has no Orca check) | Before wiring the mobile companion as the phone view for parallel sub-agents — see `OPTIMIZATION.md`'s dispatch layer and `REMOTE-ACCESS.md` |
| **77 Skills** (77skills.ai) | 77 business-principle skills as Markdown, packaged for Claude Code; **one-time purchase, no subscription** | **Candidate only, 2026-09-28.** `77skills.ai` is egress-blocked from this sandbox — not read, contents unverified | Only after Steven decides to buy it (**HALT: spends money**); then `skills-refresh` plus an ECC security review, before anything from it is enabled |
| **Perplexica (Vane)** | `integrations/perplexica/` (Mac installer, Docker, http://localhost:3010); source `github.com/BunsDev/perplexica-search-engine-ai` pinned `348feca` (MIT, Vane 1.12.2) — self-hosted SearxNG + LLM answer engine | Installed 2026-11-09 (Steven) | Private cited web answers on the Mac; manual tool, not a recall level; never a client detail in a query |
| **AI Engineering from Scratch** | `integrations/ai-engineering-from-scratch/` (Mac installer → `~/Learning/`); `github.com/rohitg00/ai-engineering-from-scratch` (MIT), web `aiengineeringfromscratch.com` — 542 lessons, 20 phases, Claude certification tracks | Installed 2026-11-09 (Steven) | How to build an agent, RAG pipeline or eval from first principles; Derek/Nadia cite a lesson in proposals; never indexed into the brain |
| **OpenMausBot (MausBot)** | `integrations/openmausbot/` (Mac installer: pinned CLI `openmausbot@0.1.160` + bots' browser; `build-team.py` → `team.yaml`); `github.com/milind-soni/OpenMausBot` (Apache-2.0) — chat app where each contact is a local Claude Code agent, in teams with a Chief of Staff | Installed 2026-11-15 (Steven) | The AI org as chat bots: 9 teams (Vanessa + 8 executives as Chiefs), 91 bots, 10 rooms, the other 94 seats on Chiefs' specialist benches (100-bot workspace limit); every bot on Ask, no computer, no browser |
| **Sellbird** | `integrations/sellbird/` (Mac installer: clones at pinned commit `25ec839`, v0.4.0, into `~/sellbird`); `github.com/ethanplusai/sellbird` (AGPL-3.0, not vendored) — cold-email outreach on the Claude Code sign-in with its own local dashboard | Installed locked 2026-11-15 (Steven) | Referral-partner outreach drafts (Hollis, under Riley; configuration in `sellbird.local.yaml`, rules in `email_rules.md`). `install.sh` pins and pauses; licence footer, sign-off and mailbox are Steven's decisions |
| **The Agency (agency-agents)** | `integrations/agency-agents/` (Mac installer; `roster.json`; rules in `brain/agency.py`); `github.com/msitarzewski/agency-agents` (MIT, `8ae6164`) — 283 Claude Code agent prompts in 18 divisions | Installed 2026-11-18 (Steven) | Cross-functional squads under Vanessa, one per department, Opus 5.5: 122 active, 39 already seats, 122 parked (`wiki/ai-team/agency-teams.md`) |
| **OpenWorker** | `github.com/andrewyng/openworker` (MIT, `21f0035`) — desktop AI coworker app + Harness SDK; download via `integrations/skill-packs/install-2026-11-18.sh openworker` | Installed as an app 2026-11-18 (Steven); model choice held | Surface under Vanessa: Derek runs, Elena gates connectors, Elon evaluates. Needs a model: Ollama (free) or an Anthropic key (paid, Steven decides) |
| **image-blaster** | `github.com/neilsonnn/image-blaster` (MIT, `4acb43b`) — Claude project: photo to 3D scene, object models and sound via World Labs + FAL; clone via `install-2026-11-18.sh image-blaster` | Installed 2026-11-18 (Steven); keys held | Sofia's Marketing squad with Elon. Pay-per-run keys typed by Steven into its own `.env`; generated listing visuals labelled (Alexandra) |
| **automate-faceless-content** / **API-mega-list** | `github.com/cporter202/...` (no licence stated) — course and API directory; cloned to `~/reference/` by `install-2026-11-18.sh shelf` | Reference 2026-11-18 (Steven's request) | Reading only, not copied into the repo; paid-product and referral links; Alexandra before any idea becomes advertising or any scraper touches a site |

## Research notes (internal)
| `references/memory-projects.md` | Read of four open-source memory/knowledge projects (Karpathy's LLM-wiki gist, qmd, gbrain, Graphify) against this repo's five levels — steal/skip calls, not a library | Written 2026-09-27, one-time research pass | Before extending `vector-index/`, `knowledge-graph/` or the `brain/` retrieval engine's ingest/lint verbs — see what's already proven elsewhere first |

## Registering a source

One row, four facts: **what it is · where it lives · how current · why you would open it.** If you
cannot write the last one in a clause, it does not need registering.

## Rules

- **No content is copied here.** A register that grows content becomes a fourth copy to maintain.
- **No credentials, no URLs with tokens, no account identifiers.** Name the system; the key lives in
  the Mac keychain or a `.env` that is never read into a prompt.
- **Version and date everything.** "2026.1 edition" and "synced 2026-08-28" are part of the fact.
- A source that nothing has opened in a quarter gets a note, not a deletion — knowing something is
  unused is itself useful to the weekly loop.

## Engineering conventions

| Source | What it decides |
|---|---|
| `vibe-coding-learning.md` | awesome-vibe-coding (CC0 list + dictionary + skills shelf) and Easy-Vibe (CC BY-NC-SA four-stage curriculum), read online, cited by the engineers |
| `../integrations/code-validation/vibebreaker/` | VibeBreaker 20-pass adversarial audit protocol (MIT, vendored 2026-10-12) — the code-validator agent's method |
| `backend-folder-structure.md` | The eight-layer backend layout (config, models, middlewares, controllers, services, routes, utils, tests) every service follows; `bin/brain layout` checks the brain against it |
| `../integrations/openmontage/README.md` | OpenMontage, the agentic video studio installed on the Mac 2026-10-12 (skill `openmontage-video`) |
| AirLLM | `integrations/airllm/README.md` | big open models on the Mac layer by layer (local tier, off until proven), added 2026-11-23 |
| Trader skill pack | `integrations/trader-skill/README.md` | 11 paper-only investing skills (13F copycat, Congress trades, news, sizing, risk, tickets, tax, alerts, rebalance), installed 2026-11-23 |
| NotebookLM source pack | `integrations/notebooklm/README.md` | the brain as 13 uploadable sources; `bin/brain export notebooklm` |
- `vlm-architectures.md` — Awesome VLM Architectures (CC0): 155+ vision-language model architectures with primary sources; Nadia's shelf for document/photo/screen model choices (recorded 2026-10-23)

## Freshness check

_Re-checked 2026-12-24 against `integrations/CONNECTIONS.md` (newest 2026-12-20), the Command Deck docs `knowledgeGraph` and `localModels`, and the Google Drive connector._
