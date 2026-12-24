# ISA line — reply check & escalation ladder (cloud)

`trig_01J9xuWgAuUCHATtpLivDkgp` · cron `CRON_TZ=America/Los_Angeles 30 7 * * 2-6` (**Tue–Sat 7:30 AM PT**,
the morning after each ISA workday; was `30 14 * * 2-6` UTC until the 2026-11-12 edit) · created 2026-09-22
· needs no connectors · enabled

**State now:** `rung: "halted"`, **26** consecutive business-day misses, `lastIsaMessageAt: null` — still no
ISA-authored message, ever. The seat packet `tw_isa_seat_20260922` is still open, so the ladder writes
nothing to `isaLine` or `twinQueue`, only `isaLadder` each run. Its `updatedAt` now carries the real write
time (the future-stamp bug of 2026-09-22 is fixed in the stored prompt). `r3-eod-rollup` is still enabled
on the Mac (last ok 2026-12-17).

## Why

The Mac task `r3-eod-rollup` posts "EOD summary not in yet — send it here when you get a
minute…" to the ISA line as if from Steven, verbatim, every evening it finds no summary. Between
2026-09-13 and 2026-09-22 it posted that five times and never once checked for a reply. No
ISA-authored message has ever appeared on the line. Repeating a message to nobody is noise that
hides the real signal: the seat may be empty.

## What it does

One decision per weekday morning: did the ISA answer, and if not, what is the next rung.

| Consecutive business days with an EOD request and no ISA reply | Action, at most once per streak |
| --- | --- |
| 0–1 | Nothing written. |
| 2 | One urgent line to Steven on the ISA line. |
| 3+ | One "ISA seat — decision needed" item in the twin queue (or adopt the one already there), then silence. |

A streak resets only when a message with `from: "isa"` appears. State lives in the `isaLadder`
document; every run logs one `{date, text}` row in `ciLog`.

## What it never does

Never posts a nudge. Never writes as Steven. Never contacts the ISA on any channel. Never edits or
deletes an existing message. Never names a client.

## What it cannot do

Switch off `r3-eod-rollup`. That is a Mac task, and only Steven can retime or disable it. Until he
does, r3 keeps posting the nudge and the ladder keeps counting it as a request.

## Related

- `docs/ISA-SEAT-DECISION.md` — the packet, four courses of action, and the outreach draft.
- The ISA Portal now carries a daily scorecard form whose "Send to Steven" posts the numbers on the
  line, which is the first thing that would count as an ISA-authored message.

## Freshness check

_Re-checked 2026-12-24 against the live routine (get_trigger: last run SUCCEEDED 2026-12-23 15:31 UTC), the `isaLadder` doc (written 2026-12-23) and `runnerStatus` (synced 2026-12-18)._
