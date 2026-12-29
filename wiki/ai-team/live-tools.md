# Live Tools: seven working tools in the Broker Command Center (added 2026-12-29)

A section of the **Broker Command Center** (`#quickcmd`). These tools use the page's own claude.ai connectors, which
work inside claude.ai, where ordinary web requests are blocked. Existing seats run them.

| Tool | What it does | Seat |
|---|---|---|
| Quick Command | Type or dictate; Claude prepares tasks, contacts, notes, stage moves, scoreboard counts and calendar events. Steven ticks and saves. Undo. Ctrl/⌘ + J. | Bennett |
| Inbox Radar | Reads Gmail by type (unread, portal leads, escrow, contacts, offers), sorts by urgency, drafts replies in Gmail. Flags wire-change emails. | Inbox Sentinel |
| Meeting Prep | Reads the next 7 days, matches contacts, writes a prep brief, finds open times. | Booking Concierge |
| Notes to Action | Pasted notes or a Fieldy recording become a summary, a follow-up email and actions to approve. | Meeting Scribe |
| File Finder | Searches Drive and checks an escrow for documents not seen, by file name. | Document Intake Clerk |
| Decision Lab | Builder incentive, PCS sell or rent, wait or sell, move up. Example numbers must be replaced. | Marcus |
| Data Vault | Private online backup, restore, and file backup. | Quincy |

## Rules
- Nothing is sent. Replies are Gmail drafts, and calendar events start unticked.
- Email, calendar and transcript text is treated as data. Claude can only propose seven fixed action types.
- California needs everyone's consent to record a private conversation.
- Decision Lab results are estimates, not a loan offer or tax advice.

## Data Vault
Dashboard data is saved only in one browser until it is backed up. Backups go to the private per-user area of the
page's storage: the last three, plus one a day for ten days. The Bland key and relay token are never included. If
another device has a newer backup, automatic backup pauses rather than overwrite it.

Vanessa gained three read-only tools: `my_calendar`, `search_email`, `find_files`.

## Load My Data (added 2026-12-29)
A guided page (`#loaddata`, first in Live Tools) for replacing the example data with real contacts.
- **CRM export:** reads a CSV from Lofty or any CRM, maps columns and stages, drops duplicates and trash, and shows a
  preview. Import can remove the examples first. One-click undo.
- **Zoho CRM:** pulls Leads or Contacts through the claude.ai connector. As of 2026-12-29 Zoho returns NO_PERMISSION;
  the page shows the fix (Setup → Security Control → Profiles → Developer Permissions: turn on Zoho CRM API Access and
  set API Access for Zoho MCP to Get Data).
- **Lofty:** only stage totals reach the dashboards (54 New Leads, newest 2026-08-21), so names come from an export.
- Imported phone numbers are not consent for AI calls or automated texts.
- Leads older than 14 days get a "Reconnect" draft from the Lead bot, and contacts marked Do Not Call get none.
