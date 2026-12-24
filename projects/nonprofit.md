# Project — Active Duty Veteran & Hometown Hero Homeowners Club, Inc.

**What.** Steven's 501(c)(3). Mission: getting active-duty, veteran and hometown-hero families into
homes. Tracked on the Command Deck's Nonprofit & Future Ventures panel (Panel 31).

## Status — honest, from the deck's own counters (docs last written 2026-10-27, values unchanged since 2026-09-22)

| Metric | Value |
|---|---|
| Families housed (cumulative) | 0 |
| Grant funding secured YTD | $0 |
| Volunteer hours YTD | 0 |
| Google Ad Grant | $10,000/month (the grant allowance, not money raised) |

These are real zeros, not missing data. The organisation is in its build-out phase. Do not present
the $10,000 Ad Grant as revenue.

## Grant pipeline (live doc: `grantPipeline`)

| Funder | Status |
|---|---|
| PenFed Foundation — Military Heroes Program | Researching partnership |
| California GrantWatch | Building eligible-grant pipeline |
| Grants.gov (federal) | Not started |

No amounts and no deadlines are recorded yet on any of the three.

## Who works it

**Paloma** — grant writer (501(c)(3)), under Marcus. **Corinne** — nonprofit & grants lead.
**Hazel** — incentives & programs scout, feeds the `incentives-daily-scan` task (daily 7:50 AM PT,
still enabled and reporting ok in the mid-December `runnerStatus`).

## Open work

- Website redesign — tracked on the deck as its own artifact.
- Google Ad Grant setup for the $10K/month webinar plan (kanban, priority 3, no due date).
- The grant pipeline needs amounts and deadlines before it can be scheduled against.

## Where the live data lives

`grantPipeline`, `npFamilies`, `npGrantFunding`, `npHours` in the deck's `state` collection.
Never hand-type these numbers into a document — read the doc.

## Freshness check

_Live facts not re-checked from the cloud: the two "Open work" items (website redesign artifact, the Ad Grant kanban card and its priority) — needs Steven or an attended session reading `kanbanCards`._
