# Command Deck: agentic loop (2026-12-24)

Live since deck version 1798140357-ff11. Meaning and terms: `wiki/ai-team/agentic-loop-engineering.md`.

- **Loop strip:** under the title of all 15 pages. It shows Sense, Plan, Act, Check, Learn for that page, and where the loop stops for Steven. On a phone it opens with "Show steps".
- **Hub:** the panel `#panel-agenticloop`, first on Orchestration & Loop: live ring, scorecard, every page's loop, trust levels, three engineering lenses, a loop designer (writes a spec to copy; saves and sends nothing), patterns, failure modes, guardrails, AGI watch, cycles.
- **Data:** live deck documents only. A feed with no date is shown as undated, never as fresh. `agiTrack` is written from `python3 dashboard/brain-4d/agi_track.py out.json`; refresh it with each 6D rebuild.
- **Files:** `agentic-loop-panel.html` (the panel), `agentic-loop.html` (style and script), `splice-agentic-loop.py live.html out.html` (inserts or replaces both, safe to rerun on any newer copy of the deck).
- **Remove:** delete the two marked blocks and the two `panel-agenticloop` registry lines.
- Never commit the deck itself. It holds private data.
- **AGI watch:** scores come from the `agiWatch` document, read by hand from metr.org and arcprize.org. Update it only from those pages.
