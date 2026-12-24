# Transaction stages

Stage definitions on both sides of a deal — the real-estate closing checklist and the parallel mortgage-file stage table — with the deadline that actually defines each stage, computed from the contract date rather than a template default.

## The six-phase Transaction Coordinator checklist

Day offsets below are counted from the contract acceptance date (day 0), per the SOP:

| Phase | Day (from acceptance) |
|---|---|
| File setup — open escrow, **earnest money deposit (EMD) receipted** | 3 |
| California disclosures delivered (TDS/SPQ/NHD/Lead Paint/HOA/AVID/SBSA) | 7 |
| Inspection / due-diligence window closes | 17 |
| Contingency removal | 21 |
| Appraisal & loan conditions (VA: Tidewater/NOV inside this window) | 25 |
| Clear to close → closing & funding | 30 |

**The EMD line is not a formality — it is the earliest hard deadline in the file, and a missed EMD deadline can put the buyer in default.** Confirm delivery and receipt inside the *contract's own* deadline, not the SOP's generic day-3 target, whenever the actual RPA states something different. Every date on this table should be recomputed from the real contract, never assumed from the template.

## Real-estate stage-by-stage ownership

See `wiki/real-estate-playbooks/buyer-process.md` for the full buyer-side table (Lead → Consult scheduled → Pre-approved → Active search → Offer written → Under contract → Escrow/inspection → Clear to close → Closed → Post-close follow-up) and `listing-process.md` for the seller-side consultation-to-close flow. Both funnel into the six-phase checklist above once a file goes under contract.

## The parallel mortgage-file stage table

| Stage | Owner | Action |
|---|---|---|
| Lead | ISA | Same-day response; secure application link within 1 hour |
| Application taken | Loan Processor | Order credit + AUS same day; disclosures out within 3 business days (TRID) |
| Processing | Loan Processor | Collect conditions checklist; weekly status call/text to client + agent |
| Underwriting | Steven + Loan Processor | Submit a complete file; flag any condition risk before UW asks |
| Conditional approval | Loan Processor | Same-day condition clearing; confirm appraisal ordered/received |
| Clear to close | Steven | Confirm CD 3-day rule; personally call the client to review numbers before signing; verify wire instructions verbally |
| Funded | ISA | Congratulations call + closing gift; request a review |
| Post-close follow-up | ISA | Rate-watch alert for a future refi; annual mortgage review outreach |

This table runs in parallel with the real-estate table above whenever the same file has both a listing/purchase side and a Steven-originated loan — the two clocks (TRID's LE/CD timing and the CA disclosure/EMD timing) do not share a start date and must both be tracked.

## Wire fraud protocol

All wiring instructions, on either table, are confirmed by an **outbound phone call to a known number** — never trusted from an email.

## See also

- `wiki/mortgage-programs/disclosure-timing.md` — the regulatory TRID/RESPA clock behind the mortgage-side rows.
- `wiki/real-estate-playbooks/buyer-process.md` / `listing-process.md` — the consultation flow that feeds into this table.

Source: Command Deck, "Real estate transaction — lead to close" card (6-phase TC SOP) and the stage-based service playbook data (RE_STAGE_PLAYBOOK / MLO_STAGE_PLAYBOOK), from The Ultimate Realtor Playbook and The Ultimate Mortgage Broker SOP.

## Freshness check

_Re-checked 2026-12-24 against `buyer-process.md`, `listing-process.md`, `wiki/mortgage-programs/disclosure-timing.md` (cross-references); the SOP day offsets and TRID/CD rows are the playbook's and unchanged._
