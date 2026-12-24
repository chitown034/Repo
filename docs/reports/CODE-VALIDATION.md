# Code validation — last run

Deterministic checks by `scripts/validate-code.sh`; the agent review (VibeBreaker 20-pass, code-validator) for change-set `5789a873b2e9e22b`: **not yet**.

```
code validation 2026-12-24T06:29:53Z - change-set 5789a873b2e9e22b
files:
  MAC-INSTALL-comms-data.md
  MAC-INSTALL-tooling.md
  MAC-INSTALL.md
  OPTIMIZATION.md
  README.md
  REMOTE-ACCESS.md
  always-on/README.md
  brain/bench/questions.json
  brain/loop.py
  brain/synonyms-learned.json
  brain/tests/test_toolkit.py
  context/about-me.md
  context/banned-words.md
  context/competitors.md
  dashboard/brain-4d.html
  docs/SECOND-MAC-SETUP.md
  docs/SETUP-RUNBOOK.md
  docs/STEVEN-STEPS.md
  docs/inventory/agent-roster.md
  docs/inventory/cloud-routines-2026-10.md
  docs/inventory/daily-updates.md
  integrations/APIS.md
  integrations/MCP-SERVERS.md
  integrations/agency-agents/README.md
  integrations/agent-os/README.md
  integrations/ai-engineering-from-scratch/README.md
  integrations/airllm/README.md
  integrations/anydesk/README.md
  integrations/api-anything/README.md
  integrations/apple-health-dashboard.md
  integrations/arive/README.md
  integrations/browser-agents/README.md
  integrations/browser-use/README.md
  integrations/gondola/README.md
  integrations/google-drive-brain.md
  integrations/jarvis/README.md
  integrations/kapso/README.md
  integrations/laya/README.md
  integrations/loan-stack/README.md
  integrations/mac-claude-only.md
  integrations/mac-sync/README.md
  integrations/mac-task-specs.md
  integrations/mbs-highway/README.md
  integrations/n8n/README.md
  integrations/notebooklm/README.md
  integrations/notebooklm/drive-manifest.json
  integrations/omniroute-failover/README.md
  integrations/omniroute/README.md
  integrations/open-design/README.md
  integrations/openmausbot/README.md
  integrations/openmontage/README.md
  integrations/openwa/README.md
  integrations/perplexica/README.md
  integrations/pivo/README.md
  integrations/sellbird/README.md
  integrations/ticor/README.md
  integrations/tidycal/README.md
  integrations/trader-skill/README.md
  integrations/vanessa-voice-everywhere.md
  knowledge-graph/README.md
  knowledge-graph/schema.md
  projects/ai-team.md
  projects/command-deck.md
  projects/isa-portal.md
  projects/nonprofit.md
  projects/usc-pjmt-530.md
  recall-cache.md
  references/company-brain-blueprint.md
  references/google-drive.md
  references/index.md
  references/motion-and-claude-repos.md
  routines/backup-watchdog-cloud.md
  routines/cloud-routine-repairs.md
  routines/events-weekly.md
  routines/isa-escalation-ladder.md
  routines/mac-task-repairs.md
  routines/parallel-csuite-task-cycle.md
  routines/pipeline-sync-live.md
  routines/strava-wrap-guard.md
  routines/weekly-loop.md
  vector-index/README.md
  wiki/ai-team/agent-os.md
  wiki/ai-team/bot-crew.md
  wiki/ai-team/capability-matrix.md
  wiki/ai-team/computer-hub.md
  wiki/ai-team/cross-functional.md
  wiki/ai-team/desk-seats.md
  wiki/ai-team/five-agents.md
  wiki/ai-team/index.md
  wiki/ai-team/mentors-and-benches.md
  wiki/ai-team/model-tiering-dispatch.md
  wiki/ai-team/org-chart.md
  wiki/ai-team/push-button-system.md
  wiki/ai-team/second-brain-layers.md
  wiki/ai-team/tech-stack.md
  wiki/ai-team/third-party-packs.md
  wiki/ai-team/tool-integration-status.md
  wiki/ai-team/toolkit.md
  wiki/dashboard-ops/connections.md
  wiki/dashboard-ops/db-docs.md
  wiki/dashboard-ops/freshness-routines.md
  wiki/dashboard-ops/index.md
  wiki/dashboard-ops/panel-map.md
  wiki/dashboard-ops/process-coverage.md
  wiki/dashboard-ops/routine-catalog.md
  wiki/dashboard-ops/task-catalog.md
  wiki/index.md
  wiki/mortgage-programs/disclosure-timing.md
  wiki/mortgage-programs/index.md
  wiki/mortgage-programs/lender-directory-notes.md
  wiki/mortgage-programs/program-selection.md
  wiki/mortgage-programs/refi-review-prep.md
  wiki/mortgage-programs/va-affordability.md
  wiki/mortgage-programs/va-eligibility.md
  wiki/real-estate-playbooks/ai-search-visibility.md
  wiki/real-estate-playbooks/benefits-how-to-apply.md
  wiki/real-estate-playbooks/buyer-process.md
  wiki/real-estate-playbooks/drip-and-text-follow-up.md
  wiki/real-estate-playbooks/listing-process.md
  wiki/real-estate-playbooks/military-relocation.md
  wiki/real-estate-playbooks/open-house.md
  wiki/real-estate-playbooks/post-close-care.md
  wiki/real-estate-playbooks/showing-operations.md
  wiki/real-estate-playbooks/sphere-nurture.md
  wiki/real-estate-playbooks/transaction-stages.md
PASS json brain/bench/questions.json
PASS py_compile brain/loop.py
PASS json brain/synonyms-learned.json
PASS py_compile brain/tests/test_toolkit.py
PASS quickcheck dashboard/brain-4d.html
PASS json integrations/notebooklm/drive-manifest.json
PASS 6D page tests (passages script-safe + private, merge-live)
PASS brain unit tests
PASS brain layout
PASS brain doctor
verdict: PASS (10 passed, 0 failed)
```
