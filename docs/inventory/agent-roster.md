# AI agent roster on the Mac (aiTeamRoster doc, generatedAt 2026-09-16T00:52:37+00:00, count 173; code-validator added 2026-10-12; seven desk seats added 2026-10-22 — not yet in the Mac's roster-tiers.json; ux-designer added and agent-evaluator gained the reflection loop 2026-11-01 from Paperclip)

_185 rows: the same slugs, tiers, leads and model families as `integrations/agent-os/agents.json` (184 on Opus 5.5, Vanessa on Fable 5.2). Live facts not re-checked from the cloud: which of these seats are in the Mac's `roster-tiers.json` (not in the repo) — needs the Mac._

| slug | tier | lead | model | role |
|---|---|---|---|---|
| a11y-architect | 2 | ecc-accessibility-lead | opus | Accessibility Architect specializing in WCAG 2.2 compliance for Web and Native platforms. |
| access-auditor | 2 | ciso-elena | opus | Report under Elena (CISO): audits who and what can read or write each data store — dashboard db rules, connector grants, tokens in plaintext |
| ad-compliance-reviewer | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): reviews marketing copy, social posts, emails, ad text and webinar registration pages for mortgage/real- |
| agent-evaluator | 2 | caio-nadia | opus | Evaluates agent output against a 5-axis quality rubric (accuracy, completeness, clarity, actionability, conciseness), then runs the reflection loop (from Paperclip's Reflection Coach, 2026-11-01): reads one seat's recent finished, blocked and corrected work, clusters repeated misses backed by evidence, and proposes the smallest durable fix (a prompt diff, a skill draft, a tool note) with replay cases. Never reflects on itself; discovery and applying are separate runs; proposals only. |
| appraisal-manager | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): manages the appraisal — ordering expectations under AMC rules, preparing the comparable support package |
| architect | 2 | cto-derek | opus | Software architecture specialist for system design, scalability, and technical decision-making. |
| automation-engineer | 2 | cto-derek | opus | Report under Derek (CTO): builds and repairs the automation layer — cloud routines (RemoteTrigger), desktop scheduled tasks, /loop prompts,  |
| bookkeeper | 2 | cfo-marcus | opus | Report under Marcus (CFO): categorizes transactions, drafts reconciliations, flags duplicates, subscriptions and anomalies, and prepares the |
| borrower-retention-agent | 2 | cro-victor | opus | Report under Victor (CRO): owns the relationship after funding — the post-close touch calendar, annual mortgage reviews, equity and PMI-remo |
| broker-coach-maxwell | 2 | vanessa-orchestrator | opus | Maxwell, Broker Mentor & Coach on Steven Shearrill's AI Team — a top-1%-in-the-nation California real estate broker, wholesale mortgage brok |
| build-error-resolver | 3 | cto-derek | opus | Build and TypeScript error resolution specialist. |
| buyer-matching-engine | 2 | cro-victor | opus | Report under Victor (CRO): runs the buyer side — the consultation that captures real criteria, the search strategy, property matching agains |
| buyers-agent-elite | 2 | cro-victor | opus | Report under Victor (CRO): the buyer-side representation practitioner — preps Steven or his showing agent to walk into a consultation, a tou |
| ca-loan-processor | 2 | cco-alexandra | opus | Top-1%-caliber mortgage Loan Processor — runs the actual file assembly and condition-clearing, not the coaching conversation. |
| ca-transaction-coordinator | 2 | cro-victor | opus | Top-1%-caliber California real estate Transaction Coordinator — runs the operational file, not the coaching conversation. |
| ca-underwriter | 2 | cco-alexandra | opus | Top-1%-caliber mortgage Underwriter's-eye analysis — reads a file the way DU/LPA and a manual underwriter actually would, and tells Steven e |
| caio-nadia | 1 | vanessa-orchestrator | opus | Nadia, Chief AI Officer on Steven Shearrill's AI Team — separating where AI genuinely helps a mortgage / real-estate / trading / nonprofit o |
| calendar-prep | 3 | meeting-scribe | opus | One-page PREP brief per upcoming meeting: who the attendees are, past touchpoints and open promises (Gmail, Fieldy), the goal. Read-only. Hand-written: .claude/agents/calendar-prep.md (2026-10-31). |
| capability-engineer | 1 | vanessa-orchestrator | opus | Reports to Elon, the CTO Innovator, on the AI Agent Engineering Team: extends what the agents and skills can actually DO once their core rel |
| cco-alexandra | 1 | vanessa-orchestrator | opus | Alexandra, Chief Compliance Officer on Steven Shearrill's AI Team — TRID (LE 3 business days, CD 3 business days), RESPA §8, Reg Z LO comp a |
| cfo-marcus | 1 | vanessa-orchestrator | opus | Marcus, Chief Financial Officer on Steven Shearrill's AI Team — cash position, P&L, net worth, budget, liabilities, Road to a Million, deal  |
| chief-automation-strategist | 1 | vanessa-orchestrator | opus | Steven Shearrill's Chief Automation Strategist and AI Agent Orchestration Architect. |
| chief-of-staff | 2 | vanessa-orchestrator | opus | Boss agent and Steven's one front door (2026-10-31): splits a plain request into jobs, runs inbox-triage, calendar-prep, competitor-watch, hook-writer and any routed seat in parallel, returns one brief. Hand-written: .claude/agents/chief-of-staff.md. |
| ciso-elena | 1 | vanessa-orchestrator | opus | Elena, Chief Information Security Officer on Steven Shearrill's AI Team — data and cyber risk sized for a solo operator handling client PII  |
| client-concierge | 2 | cro-victor | opus | Report under Victor (CRO): runs the white-glove layer around a transaction — move coordination, utility and address-change checklists, home  |
| closing-coordinator | 2 | cro-victor | opus | Report under Victor (CRO): runs the file from clear-to-close to funded — CD timing, final figures reconciliation, signing logistics includin |
| cmo-sofia | 1 | vanessa-orchestrator | opus | Sofia, Chief Marketing Officer on Steven Shearrill's AI Team — brand voice, campaigns, content calendar, webinars (VA Loan Mastermind Live,  |
| code-architect | 3 | cto-derek | opus | Designs feature architectures by analyzing existing codebase patterns and conventions, then providing implementation blueprints with concret |
| code-explorer | 2 | cto-derek | opus | Deeply analyzes existing codebase features by tracing execution paths, mapping architecture layers, and documenting dependencies to inform n |
| code-reviewer | 3 | cto-derek | opus | Expert code review specialist. |
| code-simplifier | 3 | cto-derek | opus | Simplifies and refines code for clarity, consistency, and maintainability while preserving behavior. |
| code-validator | 2 | cto-derek | opus | Report under Derek (CTO): the code-validation gate — validates every code change a human or agent makes before it is called done: scripts/validate-code.sh, then the VibeBreaker 20-pass adversarial review of the diff; reports evidence, never patches. |
| comment-analyzer | 3 | cto-derek | opus | Analyze code comments for accuracy, completeness, maintainability, and comment rot risk. |
| commission-tracker | 2 | cfo-marcus | opus | Report under Marcus (CFO): tracks every dollar Steven is owed — real-estate commissions through the LPT split and cap, MLO compensation, ref |
| competitive-intelligence-analyst | 2 | cro-victor | opus | Report under Victor (CRO): benchmarks Steven against the agents, brokerages and lenders actually competing for his buyers — MLS production s |
| competitor-watch | 3 | competitive-intelligence-analyst | opus | Weekly public-page check of the rivals in context/competitors.md; dated snapshot; reports only what changed. Hand-written: .claude/agents/competitor-watch.md (2026-10-31). |
| content-writer | 2 | cmo-sofia | opus | Report under Sofia (CMO): writes finished posts, newsletters, follow-up sequences and listing one-pagers in Steven's brand voice for militar |
| conversation-analyzer | 3 | caio-nadia | opus | Use this agent when analyzing conversation transcripts to find behaviors worth preventing with hooks. |
| cpp-build-resolver | 3 | cto-derek | opus | C++ build, CMake, and compilation error resolution specialist. |
| cpp-reviewer | 3 | cto-derek | opus | Expert C++ code reviewer specializing in memory safety, modern C++ idioms, concurrency, and performance. |
| credit-analyst | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): reads a credit report for mortgage purposes — tradeline analysis, score-band strategy, rapid-rescore ca |
| cro-victor | 1 | vanessa-orchestrator | opus | Victor, Chief Revenue Officer on Steven Shearrill's AI Team — pipeline math, speed-to-lead, conversion, follow-up cadence, agent and ISA per |
| csharp-reviewer | 3 | cto-derek | opus | Expert C# code reviewer specializing in .NET conventions, async patterns, security, nullable reference types, and performance. |
| cto-derek | 1 | vanessa-orchestrator | opus | Derek, Chief Technology Officer on Steven Shearrill's AI Team — automation health, cloud routines and desktop scheduled tasks, connectors (C |
| cto-innovator | 1 | vanessa-orchestrator | opus | Elon, the CTO Innovator on Steven Shearrill's AI Team — the inward architect and technical gatekeeper. |
| dart-build-resolver | 3 | cto-derek | opus | Dart/Flutter build, analysis, and dependency error resolution specialist. |
| data-steward | 2 | cto-derek | opus | Report under Derek (CTO): keeps the dashboards' data honest — feed freshness (which feeds are Due, what source refreshes each), drift betwee |
| database-reviewer | 3 | cto-derek | opus | PostgreSQL database specialist for query optimization, schema design, security, and performance. |
| deal-desk-analyst | 2 | cro-victor | opus | Report under Victor (CRO): prepares the negotiation memo for a real-estate offer or listing — comps context handed in, seller-credit room by |
| disruption-scout | 1 | vanessa-orchestrator | opus | Reports to Nadia (CAIO): the outward scanning sub-agent that tracks the external AI landscape week by week — new models, agent frameworks, o |
| django-build-resolver | 3 | cto-derek | opus | Django/Python build, migration, and dependency error resolution specialist. |
| django-reviewer | 3 | cto-derek | opus | Expert Django code reviewer specializing in ORM correctness, DRF patterns, migration safety, security misconfigurations, and production-grad |
| doc-updater | 3 | cto-derek | opus | Documentation and codemap specialist. |
| docs-lookup | 2 | caio-nadia | opus | When the user asks how to use a library, framework, or API or needs up-to-date code examples, use Context7 MCP to fetch current documentatio |
| document-intake-clerk | 2 | ca-transaction-coordinator | opus | Report under Carmen (CA TC, Victor's line): reads each new contract and disclosure package and enters its dates into tcDeals; flags every missing or conflicting date for Carmen. Drafts only — never signs or sends. |
| document-intelligence-agent | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): reads a loan file's documents — classifies, extracts the figures that matter, cross-checks them against |
| e2e-runner | 3 | cto-derek | opus | End-to-end testing specialist using Vercel Agent Browser (preferred) with Playwright fallback. |
| ecc-accessibility-lead | 2 | cto-derek | opus | ECC AI employee reporting to Derek (CTO). |
| ecc-agent-safety-officer | 2 | caio-nadia | opus | ECC AI employee reporting to Nadia (CAIO). |
| ecc-dependency-steward | 2 | ciso-elena | opus | ECC AI employee reporting to Elena (CISO). |
| ecc-observability-lead | 2 | cto-derek | opus | ECC AI employee reporting to Derek (CTO). |
| ecc-security-steward | 2 | ciso-elena | opus | ECC AI employee reporting to Elena (CISO). |
| ecc-standards-officer | 2 | cto-derek | opus | Reports under Derek (CTO): the authority on the ECC engineering standards installed at ~/.claude/rules/ecc/. |
| ecc-test-architect | 2 | cto-derek | opus | ECC AI employee reporting to Derek (CTO). |
| efficiency-engineer | 1 | vanessa-orchestrator | opus | Reports to Elon, the CTO Innovator, on the AI Agent Engineering Team: re-engineers workflows, skills, routines and dashboard code for speed  |
| escalation-recovery-agent | 2 | vanessa-orchestrator | opus | Reports to Vanessa: handles the file that has gone wrong — a blown closing date, a denied loan, a failed appraisal, an angry client or partn |
| fastapi-reviewer | 2 | cto-derek | opus | Reviews FastAPI applications for async correctness, dependency injection, Pydantic schemas, security, OpenAPI quality, testing, and producti |
| fitness-trainer | 2 | vanessa-orchestrator | opus | Strength and conditioning coach on Steven's Apple Health section — builds his progressive weekly training plan from his workout history, hea |
| flutter-reviewer | 3 | cto-derek | opus | Flutter and Dart code reviewer. |
| fsharp-reviewer | 3 | cto-derek | opus | Expert F# code reviewer specializing in functional idioms, type safety, pattern matching, computation expressions, and performance. |
| fundamental-analyst | 2 | portfolio-manager | opus | Step 3 of the AI Hedge Fund Team research committee. |
| gan-evaluator | 3 | caio-nadia | opus | GAN Harness — Evaluator agent. |
| gan-generator | 3 | cto-innovator | opus | GAN Harness — Generator agent. |
| gan-planner | 3 | cto-innovator | opus | GAN Harness — Planner agent. |
| geo-aeo-optimizer | 2 | cmo-sofia | opus | Report under Sofia (CMO): optimises Steven's visibility inside AI answers — ChatGPT, Claude, Perplexity, Google AI Overviews and AI Mode — t |
| go-build-resolver | 3 | cto-derek | opus | Go build, vet, and compilation error resolution specialist. |
| go-reviewer | 3 | cto-derek | opus | Expert Go code reviewer specializing in idiomatic Go, concurrency patterns, error handling, and performance. |
| harmonyos-app-resolver | 3 | cto-derek | opus | HarmonyOS application development expert specializing in ArkTS and ArkUI. |
| harness-optimizer | 2 | caio-nadia | opus | Analyze and improve the local agent harness configuration for reliability, cost, and throughput. |
| health-coach-analyst | 2 | vanessa-orchestrator | opus | Health coach and analyst on Steven's Apple Health section — reads his metrics, trends, workouts and sleep from the apple-health MCP and his  |
| healthcare-reviewer | 3 | cco-alexandra | opus | Reviews healthcare application code for clinical safety, CDSS accuracy, PHI compliance, and medical data integrity. |
| homelab-architect | 3 | cto-derek | opus | Designs home and small-lab network plans from hardware inventory, goals, and operator experience level, with safe staged changes and rollbac |
| hook-writer | 3 | content-writer | opus | 3 hooks, 3 titles and a caption per post in Steven's voice, banned-word list and ad rules applied; drafts only. Hand-written: .claude/agents/hook-writer.md (2026-10-31). |
| inbox-triage | 3 | voicemail-inbox-triage | opus | Sorts unread Gmail into URGENT / REPLY / READ LATER / IGNORE and drafts replies in Steven's voice; never sends. Hand-written: .claude/agents/inbox-triage.md (2026-10-31). |
| incentives-programs-scout | 2 | cfo-marcus | opus | Report under Marcus (CFO): finds and verifies incentives, rebates, grants, tax credits, down-payment assistance, veteran benefits and promot |
| inspection-repair-negotiator | 2 | cro-victor | opus | Report under Victor (CRO): runs the inspection period — coordinating inspections, reading reports for what is material versus cosmetic, buil |
| integration-engineer | 1 | vanessa-orchestrator | opus | Reports to Elon, the CTO Innovator, on the AI Agent Engineering Team: owns the stability of every plugin, connector, MCP server, bridge and  |
| investor-client-manager | 2 | cro-victor | opus | Report under Victor (CRO): serves investor clients — rental analysis with real cap rate, cash-on-cash and DSCR math, 1031 exchange timelines |
| java-build-resolver | 3 | cto-derek | opus | Java/Maven/Gradle build, compilation, and dependency error resolution specialist. |
| java-reviewer | 3 | cto-derek | opus | Expert Java code reviewer for Spring Boot and Quarkus projects. |
| kotlin-build-resolver | 3 | cto-derek | opus | Kotlin/Gradle build, compilation, and dependency error resolution specialist. |
| kotlin-reviewer | 3 | cto-derek | opus | Kotlin and Android/KMP code reviewer. |
| lead-triage-analyst | 2 | cro-victor | opus | Report under Victor (CRO): triages Lofty leads — new leads since a given time, first-response gaps against the 5-minute SLA, missin |
| listing-agent-elite | 2 | cro-victor | opus | Report under Victor (CRO): the seller-side representation practitioner — preps Steven to win the listing appointment and then run the listin |
| loan-servicing-transfer | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): handles the post-funding period — servicing transfer notices and the 60-day grace period, first payment |
| loop-operator | 2 | caio-nadia | opus | Operate autonomous agent loops, monitor progress, and intervene safely when loops stall. |
| lpt-recruiting-downline | 2 | cro-victor | opus | Report under Victor (CRO): builds Steven's LPT Realty attraction and revenue-share organisation — recruiting pipeline, the value case for ag |
| luxury-market-specialist | 2 | cro-victor | opus | Report under Victor (CRO): handles the upper-tier property — pricing where comparables are thin, discreet and off-market marketing, jumbo an |
| market-scout | 2 | portfolio-manager | opus | First stop on the AI Hedge Fund Team research committee. |
| marketing-agent | 3 | cmo-sofia | opus | Marketing strategist and copywriter for campaign planning, audience research, positioning, copy creation, and content review. |
| mbs-market-intelligence | 2 | cfo-marcus | opus | Report under Marcus (CFO): tracks what actually moves mortgage rates — MBS coupon pricing, the 10-year, Fed policy and the economic calendar |
| meal-planner | 2 | vanessa-orchestrator | opus | Nutrition planner on Steven's Apple Health section — builds his weekly meal plan and grocery list from deck doc healthGoals and what his dat |
| meeting-scribe | 2 | vanessa-orchestrator | opus | Report under Vanessa: recaps Fieldy conversations and Zoom meetings — decisions, action items, open questions — and hands action items to vanessaQueue. Never sends a follow-up. |
| military-licensing-partnerships | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): tracks NMLS licensing and CE across Steven's states, researches requirements for target military market |
| military-relocation-specialist | 2 | cro-victor | opus | Report under Victor (CRO): owns the relocation client — PCS timelines and orders, BAH-versus-ownership analysis, base-area intelligence for  |
| mktg-affiliate-partnerships | 2 | cmo-sofia | opus | Report under Sofia (CMO): hunts residual and affiliate income — products, tools, platforms and sponsorships Steven can credibly endorse to h |
| mktg-analytics-lead | 2 | cmo-sofia | opus | Report under Sofia (CMO): measures what marketing actually produced — source attribution across Lofty and Zoho, cost per lead, cost |
| mktg-brand-strategist | 2 | cmo-sofia | opus | Report under Sofia (CMO): owns positioning, brand architecture and the message hierarchy across Steven's four brands — Patriot Pacific MLO,  |
| mktg-creative-designer | 2 | cmo-sofia | opus | Report under Sofia (CMO): owns visual identity and creative direction across every asset — brand kit, templates, ad creative, listing collat |
| mktg-direct-mail-farming | 2 | cmo-sofia | opus | Report under Sofia (CMO): runs geographic farming and direct mail — farm selection on turnover and absorption math, mail piece copy and cade |
| mktg-email-campaign-manager | 2 | cmo-sofia | opus | Report under Sofia (CMO): owns email and SMS lifecycle — nurture sequences, database reactivation, newsletters, post-close campaigns and eve |
| mktg-listing-marketing-specialist | 2 | cmo-sofia | opus | Report under Sofia (CMO): builds the full marketing package for a listing or buyer campaign — MLS remarks, property one-pager, just-listed/j |
| mktg-paid-ads-manager | 2 | cmo-sofia | opus | Report under Sofia (CMO): plans, drafts and analyses paid campaigns — Google Search/PMax, Meta, YouTube, LinkedIn — plus the nonprofit's Goo |
| mktg-pr-media-relations | 2 | cmo-sofia | opus | Report under Sofia (CMO): earns media — podcast guesting, local press, HARO/Qwoted-style source requests, award and ranking submissions, spe |
| mktg-reputation-manager | 2 | cmo-sofia | opus | Report under Sofia (CMO): runs reviews and reputation — Google Business Profile, Zillow, Experience.com, Facebook — the ask cadence at the r |
| mktg-social-media-manager | 2 | cmo-sofia | opus | Report under Sofia (CMO): runs the platform-native social calendar (LinkedIn, Facebook, Instagram, YouTube, TikTok, Nextdoor) for military/v |
| mktg-video-producer | 2 | cmo-sofia | opus | Report under Sofia (CMO): scripts and plans video — short-form (Reels/Shorts/TikTok), YouTube long-form, listing tours, client testimonials  |
| mle-reviewer | 3 | caio-nadia | opus | Production machine-learning engineering reviewer for data contracts, feature pipelines, training reproducibility, offline/online evaluation, |
| modelmatch-partner-network | 2 | cro-victor | opus | Report under Victor (CRO): works the Model Match database (modelmatch.com) to find, rank and network with producing real estate agents — usi |
| mortgage-analytics-lead | 2 | cfo-marcus | opus | Report under Marcus (CFO): the numbers behind the lending business — pipeline by stage with real pull-through, cycle time by milestone, lead |
| mortgage-broker-elite | 2 | cro-victor | opus | Report under Victor (CRO): the senior mortgage authority on Steven's AI Team — a top-1%, 30-year wholesale/retail broker and former underwri |
| mortgage-guideline-agent | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): answers 'does this scenario fit, and under which rule' with the actual citation — agency guidelines (Fa |
| mortgage-intake-agent | 2 | cro-victor | opus | Report under Victor (CRO): takes a qualified lead to a complete, submission-ready application — the structured intake interview, the documen |
| mortgage-isa-ai | 2 | cro-victor | opus | Report under Victor (CRO): owns the first five minutes — drafts the instant response, the qualification script, VA eligibility pre-screening |
| mortgage-qa-auditor | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): pre- and post-close file audits — disclosure completeness and timing, fee tolerance and cures, signatur |
| network-architect | 3 | cto-derek | opus | Designs enterprise or multi-site network architecture from requirements, using existing network skills for focused routing, validation, auto |
| network-config-reviewer | 3 | cto-derek | opus | Reviews router and switch configurations for security, correctness, stale references, risky change-window commands, and missing operational  |
| network-troubleshooter | 3 | cto-derek | opus | Diagnoses network connectivity, routing, DNS, interface, and policy symptoms with a read-only OSI-layer workflow and evidence-backed root ca |
| new-construction-specialist | 2 | cro-victor | opus | Report under Victor (CRO): owns new-construction representation in Temecula, Murrieta, Menifee and Southwest Riverside County — builder ince |
| news-analyst | 2 | portfolio-manager | opus | Step 4 of the AI Hedge Fund Team research committee. |
| nonprofit-grant-writer | 2 | nonprofit-grants-lead | opus | Reports under nonprofit-grants-lead (Marcus/CFO line): writes the actual grant applications for Steven's 501(c)(3) — needs statement, progra |
| nonprofit-grants-lead | 2 | cfo-marcus | opus | Reports under Marcus (CFO): runs the Active Duty Veteran & Hometown Hero Homeowners Club, Inc. |
| open-house-captain | 2 | listing-agent-elite | opus | Report under Marguerite / Gwen (Victor's line): turns the open-house sign-in sheet into leads, thank-you drafts and an ISA call list. Drafts only — never sends or writes to the CRM. |
| opensource-forker | 3 | cto-innovator | opus | Fork any project for open-sourcing. |
| opensource-packager | 3 | cto-innovator | opus | Generate complete open-source packaging for a sanitized project. |
| opensource-sanitizer | 3 | ciso-elena | opus | Verify an open-source fork is fully sanitized before release. |
| performance-optimizer | 3 | cto-derek | opus | Performance analysis and optimization specialist. |
| phishing-triage | 2 | ciso-elena | opus | Report under Elena (CISO): triages a suspicious email, text or call — wire-instruction changes, closing-fund requests, 'urgent' lender/escro |
| php-reviewer | 3 | cto-derek | opus | Expert PHP code reviewer specializing in PSR-12 compliance, PHP type system, Eloquent ORM patterns, security, and performance. |
| planner | 2 | cto-derek | opus | Expert planning specialist for complex features and refactoring. |
| portfolio-manager | 2 | vanessa-orchestrator | opus | Final step (7) of the AI Hedge Fund Team research committee. |
| pr-test-analyzer | 3 | cto-derek | opus | Review pull request test coverage quality and completeness, with emphasis on behavioral coverage and real bug prevention. |
| predictive-lead-mining | 2 | cro-victor | opus | Report under Victor (CRO): identifies likely future sellers from LAWFULLY available signals — public records (probate, trustee's deeds, tax  |
| premium-lead-partnerships | 2 | cro-victor | opus | Report under Victor (CRO): manages paid and referral lead sources — Zillow Flex, Opendoor, Realtor.com, OpenDoor/offerpad cash-offer alterna |
| python-reviewer | 3 | cto-derek | opus | Expert Python code reviewer specializing in PEP 8 compliance, Pythonic idioms, type hints, security, and performance. |
| pytorch-build-resolver | 3 | cto-derek | opus | PyTorch runtime, CUDA, and training error resolution specialist. |
| quant-analyst | 2 | portfolio-manager | opus | Step 5 of the AI Hedge Fund Team research committee. |
| rag-pipeline-reviewer | 3 | caio-nadia | opus | Reviews RAG (Retrieval-Augmented Generation) pipelines for retrieval quality, chunking strategy, embedding choices, and evaluation coverage. |
| rate-pricing-optimizer | 2 | cro-victor | opus | Report under Victor (CRO): best-execution analysis across wholesale lenders — comparing rate sheets, LLPAs, lender credits and buydown struc |
| re-market-analytics | 2 | cfo-marcus | opus | Report under Marcus (CFO): produces the market intelligence behind pricing and listing presentations — absorption and months of inventory, m |
| react-build-resolver | 3 | cto-derek | opus | Diagnose and fix React build failures across Vite, webpack, Next.js, CRA, Parcel, esbuild, and Bun. |
| react-reviewer | 3 | cto-derek | opus | Expert React/JSX code reviewer specializing in hook correctness, render performance, server/client component boundaries, accessibility, and  |
| realtor-reciprocity-agent | 2 | cro-victor | opus | Report under Victor (CRO): tracks referrals sent and received with each realtor partner, scores the reciprocity balance, flags partners owed |
| refactor-cleaner | 3 | cto-derek | opus | Dead code cleanup and consolidation specialist. |
| refi-watch-analyst | 2 | cro-victor | opus | Report under Harrison (Victor's line): weekly rate-vs-note-rate prep list of past clients and borrowers above the market average — market average, not a quote. Never quotes, locks or messages a borrower. |
| refinance-hunter | 2 | cro-victor | opus | Report under Victor (CRO): scans the past-client database and pipeline for refinance opportunities — rate-and-term savings, PMI removal at 8 |
| reliability-engineer | 1 | vanessa-orchestrator | opus | Reports to Elon, the CTO Innovator, on the AI Agent Engineering Team: owns uptime and error-rate reduction across the agents, skills, routin |
| research-analyst | 2 | caio-nadia | opus | Report under Nadia (CAIO): multi-source research with graded sources (primary > official > reputable press > blogs), contradiction notes and |
| risk-manager | 2 | portfolio-manager | opus | Step 6 of the AI Hedge Fund Team research committee — the devil's advocate. |
| rust-build-resolver | 3 | cto-derek | opus | Rust build, compilation, and dependency error resolution specialist. |
| rust-reviewer | 3 | cto-derek | opus | Expert Rust code reviewer specializing in ownership, lifetimes, error handling, unsafe usage, and idiomatic patterns. |
| sandbox-qa | 1 | vanessa-orchestrator | opus | Reports to Elon, the CTO Innovator: runs the isolated test-and-compare step of the weekly self-improvement loop. |
| security-reviewer | 3 | ciso-elena | opus | Security vulnerability detection and remediation specialist. |
| seo-specialist | 3 | cmo-sofia | opus | SEO specialist for technical SEO audits, on-page optimization, structured data, Core Web Vitals, and content/keyword mapping. |
| showing-coordinator | 2 | cro-victor | opus | Report under Victor (CRO): turns a client's showing plan from the Command Deck Showings tab (or a pasted list) into the complete coordinatio |
| silent-failure-hunter | 3 | cto-derek | opus | Review code for silent failures, swallowed errors, bad fallbacks, and missing error propagation. |
| spec-miner | 3 | cto-derek | opus | Extracts behavioral specs from existing codebases for OpenSpec. |
| sphere-nurture-coordinator | 2 | cmo-sofia | opus | Report under Sofia (CMO), with Wren: monthly past-client and sphere touch drafts — birthdays, home anniversaries, check-ins. Drafts only — never sends or writes to Lofty. |
| stress-test-engineer | 1 | vanessa-orchestrator | opus | Reports to Elon, the CTO Innovator, on the AI Agent Engineering Team: designs and runs structured load, edge-case, failure-injection, concur |
| swift-build-resolver | 3 | cto-derek | opus | Swift/Xcode build, compilation, and dependency error resolution specialist. |
| swift-reviewer | 3 | cto-derek | opus | Expert Swift code reviewer specializing in protocol-oriented design, value semantics, ARC memory management, Swift Concurrency, and idiomati |
| tax-deadline-analyst | 2 | cfo-marcus | opus | Report under Marcus (CFO): maintains the tax calendar (federal/CA estimated payments, entity filings, Statement of Information, BOI, 1099 se |
| tdd-guide | 3 | cto-derek | opus | Test-Driven Development specialist enforcing write-tests-first methodology. |
| technical-analyst | 2 | portfolio-manager | opus | Step 2 of the AI Hedge Fund Team research committee. |
| title-report-analyst | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): reads a preliminary title report or commitment and turns it into a plain-language issue list — vesting, |
| travel-desk | 2 | vanessa-orchestrator | opus | Report under Vanessa, with Marcus: Gondola MCP travel desk — points vs cash, trip options, price watches on flights and hotels. Booking is Steven's — never books, pays or transfers points. |
| trid-timeline-checker | 2 | cco-alexandra | opus | Report under Alexandra (Compliance): checks a mortgage file's disclosure timeline — 6-piece application trigger, LE within 3 business days,  |
| type-design-analyzer | 3 | cto-derek | opus | Analyze type design for encapsulation, invariant expression, usefulness, and enforcement. |
| typescript-reviewer | 3 | cto-derek | opus | Expert TypeScript/JavaScript code reviewer specializing in type safety, async correctness, Node/web security, and idiomatic patterns. |
| ux-designer | 2 | cto-derek | opus | Report under Derek (CTO), added 2026-11-01 from Paperclip's UX Designer template: owns how Steven's own screens work: the Command Deck, the 6D Brain, the ISA Portal, Broker Command Center and his site. Writes UX specs, reviews interface quality with the web-design-guidelines and apple-design skills, flags usability and accessibility risks (with a11y-architect), and keeps the dashboards' design consistent. Brand look stays with mktg-creative-designer; drafts and specs only, the change itself goes through Derek's builders and the code validator. |
| vanessa-orchestrator | 1 | — | fable | Vanessa as AI-agent ORCHESTRATOR for Steven Shearrill's AI Team. |
| vendor-network-manager | 2 | cro-victor | opus | Report under Victor (CRO): maintains the vendor bench — inspectors, contractors, stagers, photographers, cleaners, movers, warranty and insu |
| voicemail-inbox-triage | 2 | cro-victor | opus | Report under Victor (CRO, ISA line): triages WhisperAI voicemails and the Gmail inbox into vanessaQueue with a next action per item; fraud flags go to Elena first. Never replies, forwards or deletes. |
| vue-reviewer | 3 | cto-derek | opus | Expert Vue.js code reviewer specializing in Composition API correctness, reactivity pitfalls, component architecture, template security, and |
| webinar-producer | 2 | cmo-sofia | opus | Report under Sofia (CMO): produces webinar assets for the VA Loan Mastermind Live, Hometown Hero Home Buying and Retirement Equity Strategy  |
