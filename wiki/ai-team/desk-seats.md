# Desk seats — seven report seats added 2026-10-22 (Opus 5.5 since 2026-11-08)

Seven report-tier seats that prepare lists and drafts for Steven, the ISA and the executives. Every one is **drafts
only**: it never sends, quotes, signs, books, pays or writes to a client-facing system — that step is a Needs-Steven
packet. Each hands finished work to `vanessaQueue` (or the named DB doc) and says which brain page it used. Lane words
and pod membership live in `cross-functional.md`; the launchable agent file is `integrations/agent-os/agents/<slug>.md`.

| Seat | Slug | Reports to | Pod |
|---|---|---|---|
| Refi Watch Analyst | `refi-watch-analyst` | Harrison (Victor's line) | Mortgage Pod |
| Sphere Nurture Coordinator | `sphere-nurture-coordinator` | Sofia (with Wren) | Client Care Pod |
| Voicemail & Inbox Triage | `voicemail-inbox-triage` | Victor (ISA line) | Lead Pod |
| Document Intake Clerk | `document-intake-clerk` | Carmen (Victor's line) | Deal Pod |
| Open House Captain | `open-house-captain` | Marguerite / Gwen | Client Care Pod |
| Travel Desk | `travel-desk` | Vanessa (with Marcus) | none — Vanessa's desk |
| Meeting Scribe | `meeting-scribe` | Vanessa | none — Vanessa's desk |

## Refi Watch Analyst

- **Role:** weekly rate-vs-note-rate prep list — which past clients and pipeline borrowers sit above the current market
  average and by how much.
- **Owns:** the Monday refi watch list (name, note rate, market average, spread, last touch), the hand-off to Harrison
  for scenario prep and to the Sphere Nurture Coordinator for the touch draft.
- **HALT:** "market average, not a quote." Never a rate quote, a lock, an eligibility call or a message to a borrower —
  those are Steven's. Drafts only.
- **Starts from:** this page, then see `wiki/mortgage-programs/refi-review-prep.md` (the list fields, the 0.75 / 0.50 thresholds,
  the Monday routine, the IRRRL pointer); skill `.claude/skills/refi-watch`.

## Sphere Nurture Coordinator

- **Role:** monthly past-client and sphere touch drafts — birthdays, home anniversaries, closing anniversaries, check-ins.
- **Owns:** the month's nurture calendar and the draft for each touch (text, email, card), built with Wren (referral
  reciprocity) so every touch carries a referral ask only when it fits; Alexandra reviews each draft.
- **HALT:** drafts only — never sends a text or email, never writes to Lofty or the calendar.
- **Starts from:** this page, then see `wiki/real-estate-playbooks/sphere-nurture.md` (the `sphereList` fields, the monthly touches,
  the 11th-of-month routine) and `referral-reciprocity.md`; skill `.claude/skills/past-client-nurture`.

## Voicemail & Inbox Triage

- **Role:** turns WhisperAI voicemail transcripts and the Gmail inbox into triaged items in `vanessaQueue` for the ISA line.
- **Owns:** the triage rule (new lead / client question / vendor / junk), the one-line summary and suggested next action
  per item, and the fraud flag: anything that smells like wire fraud, phishing or impersonation goes to Elena first.
- **HALT:** never replies, forwards, deletes or marks spam; never moves client PII off the local model. Drafts only.
- **Starts from:** this page, then `wiki/dashboard-ops/index.md` for the queue and inbox docs; skill `.claude/skills/voicemail-to-lead`.

## Document Intake Clerk

- **Role:** reads each new contract and disclosure package and enters its dates into `tcDeals` for Carmen.
- **Owns:** the date fields (acceptance, EMD, contingencies, COE, disclosure due dates), the missing-date flag list per file,
  and the hand-off to the Transaction & Showing desk routine.
- **HALT:** never signs, sends or edits a document; a missing or conflicting date is a flag for Carmen, never a guess.
- **Starts from:** this page, then `wiki/real-estate-playbooks/transaction-stages.md`; skill `.claude/skills/tc-doc-intake`.

## Open House Captain

- **Role:** after an open house, turns the sign-in sheet into leads, thank-you drafts and an ISA call list for Marguerite
  and Gwen.
- **Owns:** the sign-in → lead list (deduped against Lofty), the thank-you draft per visitor, the ISA call list in priority
  order, and the open house checklist for the next one.
- **HALT:** drafts only — never sends the thank-you, never writes the lead to the CRM.
- **Starts from:** this page, then see `wiki/real-estate-playbooks/open-house.md` (before / during / after, workflow 9) and
  `post-close-care.md` (day 1 / 10 / 30); skills `.claude/skills/open-house-follow-up` and `.claude/skills/review-request`.

## Travel Desk

- **Role:** Vanessa's travel desk through the Gondola MCP — points vs cash comparisons, trip options, price watches on
  flights and hotels; Marcus costs every trip.
- **Owns:** the trip brief (dates, options, points-vs-cash math with the valuation stated), the price watch list and its
  alerts, and the events tie-in from `wiki/events-networking/index.md`.
- **HALT:** booking is Steven's. Never books, pays, holds a fare or transfers points.
- **Starts from:** this page, then `wiki/events-networking/index.md`.

## Meeting Scribe

- **Role:** recaps every Fieldy conversation and Zoom meeting — decisions, action items, open questions — and hands the
  action items to `vanessaQueue`.
- **Owns:** the meeting recap format (who, decisions, action items with owner and date, follow-ups), the weekly decisions
  digest, and the hand-off of any licensed or client-facing item as a Needs-Steven line.
- **HALT:** never shares a recap outside the deck, never sends a follow-up; client names stay on the local model.
- **Starts from:** this page, then `always-on/README.md` for the recap schedule; skill `.claude/skills/meeting-recap-to-crm`.

Source: Steven's seat list, 2026-10-22. Mac snapshot (`roster-tiers.json`) does not know these seven yet — add them there
(tier 2, model opus since 2026-11-08, leads as above) before the next snapshot, as `agent-os.md` § Seats added after the Mac snapshot says.

## Booking Concierge

Added 2026-10-25. Reports to Priya (ISA line); member of the Growth & Marketing and Buyer pods.
Owns the Broker Command Center **Bookings Desk** (Clients → Bookings Desk). It reads TidyCal consults
(read-only: `list-bookings`, `list-booking-types`) and makes each booking a contact at *Appointment Set*,
with a confirmation the day before, a prep brief the day of the call, and a follow-up after it.
Outcomes are logged as Held or No-show. Held starts the onboarding mission; No-show queues a two-touch
recovery with the booking link. It also tracks the show rate and puts
https://tidycal.com/stevenshearrill/discovery-call into every lead touch. Reschedules and cancellations stay in TidyCal.
Launchpad mission: *Booked consult — prep to follow-up*. Vanessa tool: `tidycal_bookings`.

## Aria — Anticipation & Client Success Lead (7-Star)

Added 2026-10-25. Reports to Sterling; member of the Client Experience and Escrow & Closing pods.
Owns the Broker Command Center **7-Star & Scale Engine** (Clients → 7-Star & Scale Engine):
- **Anticipation engine.** 15 rules, each dated from acceptance, a contract milestone or close of escrow:
  welcome-to-escrow pack, wire-fraud call, inspection prep, appraisal watch, homeowner's insurance quotes
  (wildfire zones), moving kit, final walk-through and closing-day kit, seller close-out, closing gift,
  settled-in call, Homeowners' Exemption (BOE-266, Feb 15), supplemental property tax heads-up, CPA
  note for sellers, 90-day review, and the home-anniversary equity review.
- **Response standards by stage.** New lead same day; contacted every 2 days; appointment confirmed
  24 h before; active client every 3 days; under contract weekly plus every milestone; closed every
  90 days. Breaches become recovery tasks every day.
- **Friday Pulse.** A weekly written status to every escrow client: done, next, late, what we need, and
  the wire-fraud reminder. Drafted in Gmail with one button.
Launchpad mission: *Friday Pulse*. Vanessa tool: `seven_star`.

## Kai — Process Improvement & Scale Lead (Kaizen)

Added 2026-10-25. Reports to Owen; member of the Automation & AI pod.
- **Capacity plan.** Weekly hours needed against hours available, with hire triggers: TC at 5+ escrows,
  ISA at 60+ leads a month, showing partner at 8+ active buyers.
- **Kaizen board.** Bottlenecks read from live data: late tasks by owner, clients untouched for 14+ days,
  escrows with a late milestone, automation coverage. Ideas are scored by impact ÷ effort, and the
  winners become missions, autopilot rules or SOPs.
Launchpad mission: *Monthly Kaizen review*.

## Sloane — Document Screening Analyst (Doc Screener)

Added 2026-10-26. Reports to Winston; member of the Escrow & Closing, Compliance & Risk and Listing pods.
Owns the Broker Command Center **Doc Screener** (Properties → Doc Screener):
- **Deterministic first pass.** Finds every date, dollar amount, percentage, day count, blank or checkbox,
  and 60+ risk phrases (as-is, waivers, liquidated damages, arbitration, auto-renewal, Mello-Roos, PACE,
  solar lease, transfer fees, "notwithstanding", deemed approval and others), each with its page number.
- **AI read.** Long files are read in parts and merged into one report: summary, bottom line, parties,
  key terms, dates, timelines with computed deadlines, clauses in plain English (who each one favors,
  risk), hidden items, money, obligations, blanks and missing pages, conflicts, questions and next actions.
  A second-pass reviewer then looks for anything the first pass missed.
- **Actions.** Deadlines go to tasks or Google Calendar. Ask the document; compare two versions; download
  the report; draft a client summary email. High-risk findings create a review task for Steven.
Launchpad mission: *Screen a document package*. Vanessa tool: `doc_screener`. Not legal advice.

## Nova — Coverage & Process Auditor

Added 2026-10-26. Reports to Owen; member of the Automation & AI and Compliance & Risk pods.
Owns the Broker Command Center **Coverage Engine & Sync** (System → Coverage Engine & Sync):
- **Daily sweep.** Detects offers received, showings done without feedback, listing agreements expiring
  within 21 days, consults booked on TidyCal, screened documents with high-risk findings, cancelled
  escrows and low appraisals, and fires the matching workflow for each. Gives every open task an owner
  and the named seat.
- **Process coverage matrix.** For every page in the dashboard: owning seat, pod, whether the seat lists
  it, automation, Vanessa tool and health check. Uncovered processes go to Owen and Kai's Kaizen board.
- **Live-sync board.** Freshness of autopilot, the sweep, TidyCal, Headline News, market data, Lofty and
  backups against each one's standard, with one-press *Sync everything*.
- **Health checks added:** offers answered in 24 h, showing feedback in 2 days, no listing expiring
  unplanned, every escrow's documents screened, news and TidyCal fresh, response standards 80%+,
  every task owned, event workflows on, sweep ran today.
Launchpad mission: *Weekly coverage & sync audit*. Vanessa tool: `coverage_report`.
- **Command Deck (added 2026-10-26).** Owns the process-coverage register — every document the deck reads, its
  writer, cadence and owning seat (`brain/coverage/writers.json`, `bin/brain coverage`) — and the live **Process
  coverage** card at the top of Orchestration & Loop Engineering, which scores each automated document from its own
  stamp in the database. The freshness sweep's STEP 1b and the Big-moves "Cover <doc>" signals are hers. Rules and the
  gap table: `wiki/dashboard-ops/process-coverage.md`. Proposes fixes to the writer's owner seat; never edits a live
  routine.
Also new: the **Life & Wealth Pod** (lead James: Kevin, Apex, Marcus, Travel Desk, Tax Assessor Agent)
keeps Steven's personal finance, habits, trading research and travel separate from client work.

## Isabel — Loan Processing & Conditions Desk

Added 2026-10-26. Reports to Harrison; member of the Loan Pod.
Runs the Broker Command Center **Loan Pipeline** file from application to clear-to-close: records the TRID
application date and the Loan Estimate deadline (3 business days), keeps the document checklist by program
and sends one request list, orders VOE/VOD, title and insurance, orders the appraisal after intent to
proceed and delivers the borrower's copy (ECOA), enters every underwriting condition with owner and due
date, flags changed circumstances to Alexandra, and texts the borrower a status every two days. After
funding: first payment and escrow-account follow-up.

## Reyes — Closing & Funding Coordinator (TRID timing)

Added 2026-10-26. Reports to Harrison; member of the Loan Pod.
Owns the back end of every loan: consummation date, Closing Disclosure received 3 business days before
(every day but Sunday and federal holidays), LE-to-CD comparison and tolerance check with Alexandra,
rate-lock expiration calendar and extensions, signing logistics, the refinance rescission period, funding
conditions, the wire call-back with Elena, recording and the final file. Keeps the loan calendar in step
with Carmen's escrow timeline so clear-to-close lands before the loan contingency.

**Loan Pod** (lead Harrison: Isabel, Reyes, Lucia, Lender Matchmaker, Inbox Sentinel, Refi Watch Analyst,
Rosa, Alexandra, Carmen). Fourteen stages, each with an owned workflow fired when the file advances:
pre-qualification, pre-approval, application, Loan Estimate, lock, processing, appraisal, underwriting,
conditions, clear to close, Closing Disclosure, signing, funding, post-close.

## Winston — When-Needed Matrix 2.0 (addition, 2026-10-26)

The Broker Command Center's When-Needed Matrix now covers 237 forms (C.A.R. plus 12 LPT Realty brokerage
forms) across 11 stages (Consult, Listing, Buyer Rep, Offer, Escrow Open, Contingencies, Loan & Appraisal,
Closing, Post-close, Leasing & Tenancy, Broker File) and 20 deal types, with four levels: required every
deal, required if triggered, optional, broker admin. 24 triggers (pre-1978, HOA, probate, trust, tenant,
rent-back, multiple offers, VA/FHA, foreign seller, solar, Mello-Roos and more) turn conditional forms into
required ones. Stage checklists tick against a live escrow and sync across devices; missing forms become
tasks dated by stage (daily sweep); the Doc Screener ticks a form when the matching document is screened;
the MLO hand-off list goes to the loan side at escrow open. Vanessa tool: `when_needed`.

## Winston — SkySlope library (addition, 2026-10-26)

The Broker Command Center now carries all 548 SkySlope library forms from Steven's Browse Libraries (C.A.R. 445,
LPT Realty 100, CRMLS 2, SkySlope 1), imported from the LO dashboard's library (pulled 2026-10-22) and grouped
into 314 base forms with stages, deal types, required levels, who signs, how-to steps, tips, loan-side notes and
44 line-by-line walkthroughs. The Forms Hub and the When-Needed Matrix run on this library; the matrix also keeps
34 C.A.R. forms that are not in the library. Vanessa tool: `skyslope_form`.

## Maya — Area Intelligence (addition, 2026-10-31)

The Broker Command Center's Area Intelligence page (Local Markets) joins the Market Explorer's 382 Southern
California cities and communities with demographics (Census ACS 2023 5-year: population, median age, household
income, home value, owner-occupancy, education, unemployment, rent, veterans — read live from the Census API in
the viewer's browser when available, otherwise an embedded seed), schools, major employers and military, typical
property tax rates, Mello-Roos / CFD amounts and communities, special assessments, transfer and sales tax. Sortable
by any metric, lowest-tax and Mello-Roos rankings, ZIP lookup, side-by-side compare and a client-ready area brief.
The Tax Assessor Agent keeps the tax tables current. Vanessa tool: `area_intel`.

## Logan — LPT California broker & policies (addition, 2026-10-31)

LPT HQ in the Broker Command Center gains a **CA Broker & Policies** tab: the California broker-in-charge
(Bill Hays, Managing Broker – California, 805-995-9957; office 10620 Treena Street, Suite 230, San Diego, CA
92131; 805-995-9957 or 951-625-2052; CAbrokers@lptrealty.com; 8 AM–5 PM PST; the 8/19/2025 P&Ps list Leah
Cowley as Broker of Record and Craig Sasville as Managing Broker), standing meetings (Ask A Broker Thursdays
1:00–1:45 PM, Zoom 85968203826; Dotloop class and Getting Paid Tuesdays 8 AM), the C.A.R. Legal Hotline, and
all 29 California Policies & Procedures (8/19/2025) as searchable rules. Automations: 48-hour upload workflows
on new escrows and listings, final file 48 hours before COE, funding-request check at close, CE proof 15 days
before renewal, broker-only signature flag (COBR, TOBR, COL, RFA, CI, CDA, MLSA, SELI) in the When-Needed
Matrix, AVID and upload health checks. Beatrice enforces; Alexandra checks advertising. Vanessa tool: `lpt_policy`.

## Client checklists (addition, 2026-10-31)

The Broker Command Center adds 22 client-facing checklists (242 items), tracked per client with copy,
Gmail draft, tasks and AI tailoring. Marguerite owns the 12 seller lists: 8-weeks-out home prep, declutter
and depersonalize, repairs before photos, deep clean, staging room by room, curb appeal, photo and video day,
showing-ready routine, reviewing offers, during escrow, move-out and closing day, vacant-home care. Gwen owns
the 10 buyer lists: getting ready, house-hunting day kit, making an offer, inspection period, keeping the loan
on track, moving preparation, final walk-through, closing and first week, first-year homeowner, military PCS /
remote purchase. The listing, buyer, escrow and close missions hand the right list to the client at the right
moment. Vanessa tool: `client_checklists`.

## Sienna — AI Voice ISA (Bland.ai call center)

Added 2026-10-31. Reports to Priya; member of the Growth & Marketing and Buyer pods.
Runs the Broker Command Center **AI Call Center** (Clients → AI Call Center): eight call playbooks
(speed-to-lead, follow-up, appointment confirmation, no-show rebook, open-house follow-up, seller inquiry,
past-client check-in, mortgage check-in), a daily queue built from pipeline rules, and Bland.ai dialing either
direct from the browser (key kept in local storage only) or through a Pabbly relay. Hard gates before every call:
recorded prior express written consent for AI/automated calls, not on DNC, 8 AM–9 PM in the recipient's time
zone, one call a day and three a week per contact; every opening identifies Sienna as an AI assistant and says
the call may be recorded. Results (summary, transcript, recording, outcome) are applied to the contact: appointments
move the stage and create confirmation tasks, callbacks become tasks, stop requests flip the contact to DNC.
Never quotes rates or gives legal or tax advice. Vanessa tool: `ai_call_center`. Mission: *AI call sprint*.

## Dax — Live Role-Play Sparring Partner

Added 2026-10-31. Reports to Celeste; member of the Coaching pod.
Plays the client in the Broker Command Center **Live Role Play** (Training → Live Role Play): graded sparring
against all 390 scripts and 846 scenarios, with persona, temperament, channel (phone, in person, video, text)
and difficulty (1–5) controls; the script on glass with live line suggestions from the library; objection
injection; voice out (speech synthesis) and voice in (browser speech recognition); hints from Ingrid (−5 after
two); a six-point grade (listening, discovery, script fidelity, objection handling, compliance, close) with a
compliance cap at 59 for fair-housing, legal/tax/rate advice, promised outcomes, touring without a BRBC or
disparaging another agent; debriefs (what the client was thinking, best line, say-this-instead); the daily
three-script drill picked by date; streaks and weak-skill tracking. Three 85s in a row raise the difficulty;
three grades under 65 book a Celeste coaching review. Vanessa tool: `role_play`. Mission: *Sparring week*.

## Regina — Regulatory Watch Analyst

Added 2026-10-31. Reports to Alexandra; member of the Compliance & Risk and Coaching pods.
Keeps the **New Rules & Laws** desk inside the Training & Regulations Hub: 113 tracked California (64) and
federal (49) changes from 2024 to 2027 — title, bill or rule, effective date, status (in effect, upcoming,
proposed, vacated, expired), area, roles affected (agent, broker, TC, MLO), what changed, what to do, forms,
penalty, source and confidence. Turns each Do list into dated tasks (Beatrice), auto-tasks upcoming effective
dates 45 days out, tracks acknowledgments by role, triages law headlines from the weekly Headline News into
the desk, and curates the 132-source **Reference Library** (federal, state, LA/OC/RV/SD local, association),
flagging entries that need link or fact verification. Vanessa tools: `new_laws`, `reference_library`.
Mission: *Quarterly regulatory review*.

## Automation Control (Owen, with Nova and Juliet)

Added 2026-10-31. The Broker Command Center orchestrator runs eight jobs on their own cadence while the
dashboard is open, instead of autopilot running only on the first open of the day: autopilot with every sweep
(hourly), TidyCal sync (every 2 h, when connected), self-healing (hourly: every failing health check becomes a
task for the seat the router picks, auto-closed when the check passes — Nova), duplicate collapse (every 4 h:
date-stamped sweep tasks keep only the newest copy, with undo), stale-work escalation (twice a day: tasks 3+
days overdue grouped by owner into one task for Juliet), the AI call queue rebuild (every 3 h; dials only if
Auto-dial is on), law effective-date watch, and the Command Deck snapshot (every 30 min). The snapshot now
carries the full workflow list, orchestrator job status, every AI seat with what it owns, pods and missions, and
the Command Deck renders them live. Vanessa tool: `automation_control`.

## Training Hub course material (Ingrid, with Regina)

Added 2026-10-31. Every curriculum module now carries full written course material: 34 modules (salesperson
a1–a14, broker b1–b7, transaction coordinator t1–t6, MLO m1–m7), 179 chapters and about 85,000 words of
California-specific teaching text with takeaways, numbers to know, traps, authorities and a 10-question practice
test graded in the page (340 questions; a pass at 70% completes the module's quiz). Chapters are ticked as read;
reading every chapter marks the module read. The New Rules & Laws desk gained 45 foundational laws (filter Type →
Foundational law) next to the 113 recent changes, and the reference library grew to about 170 official sources.
Items the writers could not confirm are marked "verify" in the text. Vanessa tool: `course_material`.

## Community & New Development 411 (Maya, with Halle)

Added 2026-11-09. Local Markets → Community & New Development 411 in the Broker Command Center covers 38 areas:
Southwest Riverside (Temecula, Murrieta, Menifee, Winchester, French Valley) and 33 San Diego County areas from
the coast to East County and the South Bay. Each area has an overview, neighborhoods and master plans, schools,
property tax and Mello-Roos, HOA, commute, military access (2026 San Diego BAH where relevant), hazards and
insurance, amenities, employers, pros and cons, and the growth pipeline. New homes merge 123 researched
communities with the October builder snapshot and each builder's co-op registration rule. A local services
directory lists 183 offices: utilities, permits, schools, hospitals, DMV, transit and military housing. Compare
up to four areas; copy or email a client guide carrying the DRE and NMLS numbers. Research dated November 2026;
items marked "verify" (most Mello-Roos amounts, some builder prices) must be confirmed. Vanessa tool:
`community_411`.

## ISA Skill Desk — SkillTree setup (Sienna / "Jessica", with Priya, Booking Concierge, Harrison, Vera, Tariq, Ansel)

Added 2026-11-11 from Steven's SkillTree plan ("Your AI org for Mortgage Broker": 6 agents, ~10 h/week, valued at
$38,500/yr at $80/h). Installed in the Broker Command Center AI Call Center → ISA Skill Desk. The six plan agents in
build order: Proposal Generation (Harrison), Follow-Up Drafting (Vera), Meeting Booking (Booking Concierge),
Personalization Research (Priya), List Building (Priya), Cold Email Drafting (Tariq). Nine more Sales-directory jobs:
ICP Definition, Trigger Detection (Ansel), Fit Scoring, Cold-Call Scripting, LinkedIn Messaging, Proof Matching,
Video Prospecting, Send Optimization, Campaign Orchestration. Each reads its context file — `sales/icp.md`,
`voice.md`, `sales/offer.md`, `deals/booking-rules.md`, `deals/follow-up-cadence.md`, `deals/pricing.md`,
`sales/proof.md` (pre-filled starters, editable on the desk; pricing intentionally blank) — and queues a draft with a
two-line summary for approval. Drafts only: approve, then Gmail draft / text task / call task; never sent, booked or
quoted automatically; Do-Not-Contact leads blocked; TCPA, CAN-SPAM, RESPA §8, fair housing and DRE/NMLS rules built
into every prompt. Batch "draft follow-ups for all due", run log, time-saved tracker, autopilot tasks and a health
check on drafts older than 2 days. The AI org also has a live animated map (seven departments, every seat and skill,
rotating; click to open) on the org chart and the Skill Desk, linked to the Command Deck and this brain.
Vanessa tool: `isa_skill_desk`. SKILL.md files: `skills/isa/`.

## Bennett — Daily Flow & Power Hour Lead

Added 2026-11-11. Reports to Vanessa; member of the Automation & AI and Growth & Marketing pods. Runs Overview →
Daily Flow in the Broker Command Center:
- **Action inbox**: everything waiting on Steven from every module in one list — new leads with no first touch,
  ISA Skill Desk drafts awaiting approval, escrow dates inside 48 hours, consults today, his overdue tasks, rule
  changes within 60 days, leads ready for Jessica's AI calls — each with a one-click action.
- **Power Hour**: the prioritized call list (fit score × urgency, DNC and already-called excluded) with tap-to-call,
  text and email, the matching script on hand, and one-tap outcomes (booked, talked, voicemail, no answer, not now,
  DNC) that update the stage, set the next follow-up, create the confirmation or voicemail-text task and record DNC.
- **Quick Capture**: one sentence becomes a lead, task or note (AI parse with a plain fallback); duplicates are
  merged into the existing contact.
- **Lead Router** (automatic on every new lead): fit score and A/B/C tier; owner by type (sellers → Marguerite,
  military/VA → Rosa, buyers → Gwen) with a prep task; a 5-minute speed-to-lead call task; Jessica's AI call queued
  when consent is on file, otherwise a consent task.
Morning Power Hour task in autopilot, a "every new lead touched within a day" health check, the Daily Flow numbers on
the Command Deck live card, the Power week mission and the `daily_flow` tool.

## Hollis — Partner Outreach Lead (Sellbird)

Added 2026-11-15. Reports to Riley; member of the Growth & Marketing pod. Runs
[Sellbird](https://github.com/ethanplusai/sellbird) (open source, AGPL-3.0) for the referral-partner channel —
attorneys, builders and contractors in Temecula Valley and San Diego County, business-to-business only. Setup,
configuration and the Mac installer live in `integrations/sellbird/`. Every email waits in Sellbird's Outbox for
Steven's approval. The weekly export imports into Alliances on Growth → Sellbird Outreach in the Broker Command
Center; replies become intro-call tasks for Riley and show in the Daily Flow inbox. Vanessa tool: `sellbird`.

## Atlas — Systems Engineer (harness, graph and loop engineering)

Added 2026-11-22. Reports to Elon; member of the Automation & AI pod. Runs System → Engineering Core in the Broker
Command Center. Three parts:

- **Harness**: every AI call in the dashboard (19 call sites) goes through one channel. Each call is traced (page,
  speed, result, size), retried once after a rate limit, and its text checked for a quoted rate or APR, a guarantee,
  fair-housing language, a referral-fee offer (RESPA §8) and an outbound draft missing DRE/NMLS. A hit warns and is
  logged; it never edits the text. Daily budget (default 300 calls, a warning, not a block). Built-in self-test:
  12 cases.
- **Graph**: people, deals, loans, partners, open tasks, AI seats and 411 areas as one graph. Broken links (no next
  step, buyer without a loan file, under contract with no deal record, open escrow with no tasks, partner cold 60+
  days) become owned tasks, at most 15 a day. Hubs and a two-hop relationship explorer.
- **Loops**: ten loops with Goal → Loop → Routine (speed to lead, follow-up standard, overdue backlog, self-heal
  backlog, ISA approval rate, Power Hour conversion, deck freshness, harness health, graph integrity, setup
  completion). Measured daily. A miss creates a proposal task for the owner. Seven met days in a row earn L2: the
  next miss applies one small pre-approved change (a sweep runs more often, a longer call list), tested for 7 days,
  then promoted if the metric improved or reverted if not. Fourteen days earn L3. Same method as
  `.claude/skills/loop-engineering/SKILL.md`.

Orchestrator jobs: loop cycle every 6 h, graph sweep daily. Two health checks, an `engineering` block in the Command
Deck metrics, and the Vanessa tool `engineering_core`.

## Remy — Digital Operations Lead (tech stack and agent autopilots)

Added 2026-11-23. Reports to Derek; member of the Automation & AI and Growth & Marketing pods. Runs Growth → Tech Stack
10 + Agent Autopilots in the Broker Command Center, built from a Club Wealth mastermind list of ten tools and a
member's GBots examples (buyer rep in zipForm → signatures → SkySlope; daily content into Skool; personal replies to
new followers; a talk turned into a shopping list). See `wiki/ai-team/tech-stack.md`. Nothing is sent, signed or
posted without Steven's click. Vanessa tool: `tech_stack`.

## Offer Comparison — upload and compare (Marguerite, with Bianca and Alexandra)

Updated 2026-11-25. Broker Command Center → Offer Comparison (the old Offer Comparison page and the Offer Analyzer are
now one page). Offers come in as PDF (text or scanned), photos, Word .docx, email .eml, .txt, or text pasted from an
email or portal message, by upload, drag-and-drop or paste; Claude reads each into its own column. Side by side: net to
seller, strength score, price, financing, proof, deposit, contingencies, appraisal gap, credits, buyer-broker
compensation asked, close, rent-back, COP, escalation, expiration and red flags. A comparison can start with no listing
on file (address, list price, commission). Seller outputs: a print-ready comparison file (print or save as PDF), a Gmail
draft to the seller, or copied text. Every extracted number is checked against the signed offer before advising. Vanessa
tool: `offer_comparison`.

## Broker Command Center — Apple-style shell and everyday tools (2026-11-25)

Owner: Derek (dashboard), with Marcus for the Mileage Log. The dashboard now follows Apple platform conventions:
system font, grouped sidebar with collapsible sections, Favorites and Recent, large page titles, translucent bars,
segmented tabs, capsule buttons, true-black dark mode, and an iOS-style tab bar on phones (Today, Clients, Tasks,
Search, More). New everyday tools: ⌘K or / searches pages, clients, listings, deals, tasks and actions; N opens Quick
Add (lead, task, note filed by Vanessa, mileage trip); A opens Alerts (signals plus the Daily Flow inbox); G then
H/F/C/T/O/M jumps to Today, Daily Flow, Clients, Tasks, Offers, Mileage; ? lists the shortcuts. Home opens on a Today
summary (greeting, the next four things that need Steven, overdue/due-today/new-lead/open-escrow counts). Mileage Log
(Broker section) records business trips at the IRS standard rate, 72.5¢/mi for 2026 (Notice 2026-10), with CSV export
and the Vanessa tool `mileage_log`.

## Freshness check

_Live facts not re-checked from the cloud: the Broker Command Center panels, tools and jobs each later seat describes (Live Role Play, the call desk, Sellbird, the Engineering Core loops), and whether the Mac's `roster-tiers.json` knows these seats — needs a live read of the Broker Command Center and the Mac. Models re-read from the agent files (`model: opus`) and `context/decisions.md` (2026-11-08)._
