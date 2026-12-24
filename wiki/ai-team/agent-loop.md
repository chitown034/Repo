# Agent Loop: a goal-driven agentic loop with Sellbird and Bland AI (added 2026-12-24)

This is **not AGI**. It is an agentic loop. Claude plans and grades the work. The page acts only inside the tools and
the autonomy level Steven picks, and nothing outbound happens until Steven approves it.

It lives in the **Broker Command Center, under Overview → Agent Loop** (`#agentloop`). The seat that runs it is the
**Loop Orchestrator**. It reports to Vanessa, and its backup is the Loop Engineer. It appears on the Command Deck org
chart and on the LO dashboard AI seats.

## The loop
Each run takes up to 5 iterations (3 by default). Each iteration has five phases:
1. **Sense.** Reads contacts, tasks, the call log and consent. It also reads the AI Call Center's *ready* queue:
   contacts with written AI-call consent who are not on DNC and are inside the call hours and frequency limits.
2. **Plan.** Claude proposes up to 4 steps toward the goal, using only that goal's tools. It sees the 8 newest
   lessons. If Claude isn't available, a template plan is used instead.
3. **Act.** Every step is checked against the guardrails. A blocked step is shown with the rule it broke. Internal
   steps (tasks, research notes, booking-link reminders) run on their own only at L3. Outbound steps always go to
   **Approvals**.
4. **Check.** Claude grades the iteration from 0 to 100 and lists the problems it found.
5. **Learn.** The grader's lesson is saved. When Steven rejects a step, the reason he gives becomes a lesson too.
   Steven can add or forget lessons by hand.

**Stop conditions:**
- the goal is met
- the planner has nothing more to do
- every step in an iteration was blocked
- no new steps came up (duplicates are skipped)
- the iteration limit is reached

## Missions
| Mission | KPI and target | Tools |
|---|---|---|
| Partner meetings (Pillar 5) | 10 meetings a week | Sellbird, task, booking link, research |
| Speed-to-lead | Consented leads touched within 5 minutes, 100% | Bland call, task, booking link |
| No-show recovery | 3 rebooked | Bland call, email draft, booking link |
| Annual Mortgage Review (Pillar 6) | 8 reviews booked | Bland call, email draft, booking link, research |
| Homeowners Club sponsors (Pillar 2) | 3 sponsor meetings, recognition only | Sellbird, research, task |
| Custom goal | Steven's own wording | All tools |

## Autonomy levels
| Level | What it does |
|---|---|
| L0 | Shows the plan only |
| L1 | Suggests steps and explains them |
| **L2** | Drafts and queues everything for approval. This is the default. |
| L3 | Also runs internal steps on its own. Outbound steps still wait. |
| L4 | Auto-send. **Locked.** |

An optional daily plan runs after 7 AM through Owen's orchestrator (`ORCH_JOBS` id `agentloop`). It is off by
default and creates drafts only.

## Sellbird and Bland
- **Sellbird (Hollis).** Prospects businesses only. A consumer audience is blocked, and so are LPT Realty
  addresses. When Steven approves a Sellbird step, the page copies the audience, the first email (with the DRE and
  NMLS signature) and the Mac commands: `install.sh status` (must read *sending PAUSED · approval on*), then
  `sellbird discover`, then `sellbird dashboard`. Steven approves each email in Sellbird's Outbox.
  `sellbird sending resume` runs only after he approves. **Autopilot stays off.** See
  `integrations/sellbird/README.md`.
- **Bland AI (Jessica's AI Call Center).** The loop proposes calls only for contacts on the ready queue. When Steven
  approves a call, the existing dialer (`ACT.blDialOne`) runs its own gates again and places the call:
  - written AI-call consent
  - not on DNC
  - 8 AM to 9 PM in the recipient's time zone
  - at most 1 call a day and 3 a week

  Every call opens by saying it is an AI assistant and may be recorded. The loop never reads or stores the Bland key,
  which stays in browser local storage or the Mac Keychain relay. Results land on the contact as usual.

## Guardrails checked on every step
- **TCPA:** written consent for AI or automated calls.
- **DNC** and call hours.
- **Disclosure:** the AI-bot and recording disclosure.
- **Sellbird:** business-to-business only.
- **RESPA §8:** no referral fees for mortgage referrals.
- **No promises:** no rate, APR, payment or approval promises (rate-like percentages are blocked).
- **Fair housing:** describe the property and the area, never people.
- **Signature:** the DRE and NMLS signature on drafts.

This is operating policy, not legal advice.

## Where it is wired in
- **State:** `S.agentLoop` holds level, mission, runs, queue, lessons, progress and the auto setting.
- **Vanessa tool:** `agent_loop`.
- **Health check:** "Agent Loop approvals" flags steps that have waited more than 2 days.
- **Section help:** `SECTION_HELP.agentloop`.
- **Seat:** `SEAT_FOR.agentloop` is Vanessa.
- **Code:** the module sits before `/* ===== init ===== */` in the Broker Command Center page.
