# MCP servers — every Model Context Protocol server the brain reaches (as of 2026-10-23)

One row per server. `bin/brain toolkit` reads this table (the last "## MCP servers" section) and the 6D Brain draws
one node per row. Status words start with **registered**, **connected**, **installed** or **pending**; "where" is the
host that runs it. No key or URL with a token ever goes here.

## MCP servers

| Server | Where | What it gives | Status | Owner |
|---|---|---|---|---|
| laya | Mac 1, Mac 2 (connect-all 6) | zero-token local router in front of Vanessa (lane, tier, HALT words) | registered — real engine answering on Mac 1 (2026-10-23) | Vanessa |
| kapso | Mac 1 (connect-all 3) | WhatsApp Business Cloud API read/answer (sandbox number first) | registered — needs Steven's sign-in (`/mcp` → kapso) | Victor |
| gondola | Mac 1, Mac 2 (connect-all 4b); claude.ai custom connector | travel: hotels, flights, points vs cash, trips | registered on the Macs; claude.ai connector is Steven's click | Vanessa |
| notebooklm | Mac 1 (connect-all 6f, `nlm`) | NotebookLM notebooks and sources (community tool, opt-in) | connected — signed in 2026-10-23, 5 notebooks | Vanessa |
| playwright | Mac 1 (`integrations/browser-agents/install.sh`, pinned @playwright/mcp@0.0.83) | browser automation for sites with no API | installed | Derek |
| browser-use | Mac 1 (agent Chrome, `integrations/browser-use/install-mac.sh`) | second browser agent path (hidden, logged-out agent Chrome on 127.0.0.1:9333) | pending — no Mac install reported (`integrations/CONNECTIONS.md`: not yet on the Mac) | Derek |
| api-anything | Mac 1 (`integrations/api-anything/install-mac.sh`) | learned website operations called over plain HTTP (read-only) | pending — no Mac install reported (`integrations/CONNECTIONS.md`: not yet on the Mac) | Derek |
| openflowkit | Mac 1, Mac 2 (connect-all 6g; `npx -y openflowkit mcp`, local stdio, no key) | architecture, flow, sequence and ER diagrams the agent draws and saves as `.openflow.json` | registered on Mac 1 — connect report #3 (2026-10-23) ran the OpenFlowKit MCP step; Mac 2 not reported | Derek |
| github (cloud) | claude.ai sessions | repository read/write, PRs, issues | retired — the built-in GitHub MCP server is retired for the organization; cloud sessions use `gh api` (REST) instead | Derek |
| spiral | claude.ai connector (cloud); Macs after `integrations/spiral/migrate_from_magica.py --apply` | image, video and speech models, paid per run; replaces Magica (shut down 2026-12-01) | connected — cloud sign-in works (2026-12-30), balance $0 so no run yet; the Macs are not migrated | Sofia |
| Composio (cloud) | claude.ai connector | Zoho CRM, Google Docs, GitHub tool calls through Composio | connected — Zoho 403 until the API box is ticked (Developer Permissions → API access) | Marcus |
| Fieldy · Gmail · Google Calendar · Google Drive · Notion · Slack · Zoom · WhisperAI · Inkbox · Context7 · Strava (cloud) | claude.ai connectors | the connector set every cloud routine and the Command Deck page can call | connected (see `integrations/CONNECTIONS.md`) | Vanessa |

## Freshness check

_Live facts not re-checked from the cloud: laya, kapso, gondola, notebooklm, browser-use and api-anything on the Macs — needs the Macs (connect-all REPORT). playwright is confirmed by the Mac's own toolkit snapshot._
