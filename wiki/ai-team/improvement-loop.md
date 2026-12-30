# Improvement Loop (added 2026-12-30)

A page in the **Broker Command Center** (`#improve`, under Vanessa). It applies loop engineering to the business itself:
**observe → diagnose → propose → act → check → learn**. It never sends anything and changes records only on a click.

- **Observe:** reads contacts, listings, escrows, tasks, the Scoreboard, AI Workforce drafts, backups, system checks and
  which pages are opened (counted in the browser only).
- **Diagnose:** an operating score from 0 to 100, the average of six areas: Data, Follow-up, Compliance, Rhythm,
  Automation, Learning. The weights are judgement, for comparing Steven's own weeks.
- **Propose:** up to 18 rule-based improvements ranked by payoff for effort, plus up to three ideas from Claude that must
  point to a real page.
- **Act:** one-click fixes (set missing follow-up dates, turn the morning run on, pause bots under 40% approval), a
  triage task, or a jump to the right page. "Not now" hides a proposal for seven days.
- **Check:** experiments record one change, one measure, a start value, a target and an end date. The loop reads the
  measure on the end date.
- **Learn:** each result becomes a lesson, shown on the page and passed to the Agent Loop.

A daily job snapshots the score for a 30-day trend. Vanessa's tool: `improvement_loop`. Health check: ran this week.

## Added in the same update
- **AI Workforce: 18 bots** (was 14): Veteran Benefits (matches contacts' notes to the new law), Prospecting (due
  touches), Data Steward (weekly clean-up list), Market Update (weekly client email from the briefing).
- **Offer Letters: 34** (was 28): escalation clause, rental-property purchase, after a price change, builder's sales
  office, VA loan assumption, unsolicited offer on an unlisted home.
- **Operations Manual: 55 operating procedures** (was 47), 584 in all: run the Improvement Loop, new-law benefit check,
  price reduction, expired listing first week, buyer tour day, lender and listing agent updates, sharing a law change,
  monthly dashboard tune-up.
- Page size after this update: about 16.5 MB of a 16.8 MB budget. Further large additions should move into separate files.
