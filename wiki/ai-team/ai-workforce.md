# AI Workforce: 14 bots and one Chief of Staff (added 2026-12-29)

A page in the **Broker Command Center** (`#workforce`, under Vanessa). Fourteen specialist bots read the dashboard and
draft the work. Vanessa, as Chief of Staff, sets priorities, keeps the scorecard and routes hand-offs.
**Every bot drafts first. Steven approves.** Nothing is sent, posted, called or signed from the page.

| # | Bot | Seat | Drafts | Hands off to |
|---|---|---|---|---|
| 01 | Lead Follow-Up + Booking | Priya, Booking Concierge | first replies, follow-ups, appointment confirmations | Seller Intel, Compliance |
| 02 | Seller Market Intel | Bianca | pre-listing package, price reviews | Listing Launch |
| 03 | Listing Launch | Marguerite | launch plan, MLS copy, weekly seller report | Social, Open House |
| 04 | Open House Host | Open House Captain | prep list, wrap-up, visitor thank-you | Social, Lead |
| 05 | Social Media + Content | Tariq | three posts a week, a reel idea | Steven |
| 06 | Transaction + Deadlines | Carmen | deadline notices, weekly escrow update, file check | Client Keeper, Finance |
| 07 | Compliance + Files | Winston, Beatrice | buyer agreements, file audits, disclosures, expirations | Lead, Transaction |
| 08 | Finance + Commissions | Marcus | weekly money summary, check split, year-end folder | Steven |
| 09 | Client Keeper | Vera, Delia | post-closing touches, Top 50 check-ins, anniversaries | Steven |
| 10 | Team Coach | Maxwell, Dax | daily drill, weekly review, missing numbers | Steven |
| 11 | Mortgage + VA Desk | Harrison, Lucia | preapproval script, borrower updates | Transaction |
| 12 | Military PCS Relocation | Rosa | PCS move plan | Mortgage |
| 13 | LPT Recruiting | Logan | agent outreach, recruit follow-ups | Steven |
| 14 | Partner Outreach | Riley, Hollis | partner check-ins | Steven |

## How work flows
Bot reads data → drafts → Steven reviews and edits → approves → Steven sends, posts or files it → the next bot gets
the follow-on work. Approving an email saves a Gmail draft when the contact has an address; everything else is shown
to copy. Tasks go to the owning seat.

## Guardrails
A draft cannot be approved while it contains an interest rate, a loan promise, a reward for referrals, or wording
about who should live somewhere. Rejecting with a reason teaches "Improve with Claude" and the Agent Loop.
The bots use fixed templates and work without Claude.

## Chief of Staff
Top three priorities (from the Producer Cockpit), commitments due, a 30-day scorecard per bot, the hand-off log, and
a morning brief. A morning job runs the team after 6 AM (drafts only). Vanessa's tool: `ai_workforce`.

## Quality pass (2026-12-29)
Every page of the Broker Command Center (134) and the LO dashboard (185) was checked at phone and desktop width for
errors, overflow and bad output. Fixed: about 180 unlabeled form fields (now named for screen readers and voice
control), an error on the LO Home Report page, and two LO pages that overflowed on desktop. The AI Workforce runs once
on first open, drops drafts for removed contacts, greets companies and initials as "Hi there", and pages its queue.
The home page reminds Steven when the dashboard has not been backed up, and automatic backup turns on after the first
manual backup. The Command Deck and 6D Brain passed with no changes.
