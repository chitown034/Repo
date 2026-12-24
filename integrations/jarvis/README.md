# Jarvis, Laya and Vanessa's voice — set up and verified on the Mac

**Honest status 2026-10-09:** Jarvis (OpenJarvis `memory.db`), the real Laya model and Vanessa's recorded
voice all live on the Mac. The cloud cannot see them, so nothing here is "installed" until
`jarvis-setup.sh --verify` passes there. The brain shows Jarvis as **unverified** until that file exists,
and **stale** after 36 hours.

## Run on the Mac (from the Repo folder)

```bash
git pull
bash integrations/jarvis/jarvis-setup.sh --verify     # read-only; writes brain/state/jarvis-status.json
bash integrations/jarvis/jarvis-setup.sh --apply      # also writes ~/.config/jarvis/vanessa-voice.json
bin/brain orgcheck                                   # org seats + the Jarvis state
```

`--verify` checks: macOS · OpenJarvis `memory.db` row count (rows only, no content read) · the vault ·
the real Laya engine answers (not the keyword stand-in) · Vanessa's voice clips exist · the voice profile
copy · `bin/brain doctor`. Every failing row says the one thing to do.

## Laya

Routing logic is proven (`python3 integrations/tests/test_laya_route.py` → 28 ok, 0 failed) on the stand-in engine.
The real model needs `bash integrations/laya/install.sh` on the Mac (one-time Hugging Face download).
Until then `laya_route.py` falls back to the stub and says so. `BRAIN_ROUTER=laya` makes `bin/brain recall`
ask Laya for a path hint; a failure or a wait over 2 s is ignored.

## Vanessa's voice

`vanessa-voice-profile.json` is the one definition. Jarvis plays or renders from **the same recorded set**
the Command Deck and `voice-reply-render` already use (Magica Seed Audio, 8 clips). It never substitutes a
system voice and never claims to be her voice when the clips are missing — the verify row fails instead.
**2026-10-23:** the Mac had none of her clips (both reports), so the eight audio clips the Command Deck embeds
(openers, closers, one ack; 170 KB total, her synthetic voice, no client data) are now in
`integrations/jarvis/voice/vanessa/` with `manifest.json` (line, kind, sha256). `jarvis-setup.sh` looks there first,
so the "vanessa voice clips" row passes on any Mac that has the repo. No reference clip or voice id is stored, so a **new cloned voice** is a separate decision
(provider and consent are Steven's) and is not made here. Set `VANESSA_VOICE_DIR` if the clips live
somewhere other than `~/.cache/vanessa-voice` or `~/Applications/team-avatars/voices`.

## Vanessa's persona and the brain in Jarvis (2026-10-23)

`bash integrations/jarvis/vanessa-persona.sh --apply` (dry run without the flag) makes Jarvis speak and think as Vanessa:
OpenJarvis's named-persona files `~/.openjarvis/personas/vanessa/{SOUL,MEMORY,USER}.md` (SOUL and MEMORY from
`integrations/jarvis/persona/`, USER from `context/about-me.md`, the one page with no client data) and
`persona_name = "vanessa"` under `[memory_files]` in `~/.openjarvis/config.toml` (backup kept once). It then stages the
brain's Markdown pages into `~/.cache/jarvis-brain` **without** `wiki/clients`, `memory/`, `docs/findings` or any JSON/HTML
and runs `jarvis memory index` on that copy, so Jarvis recalls the brain but never a client page. The persona and index
fields land in `brain/state/jarvis-status.json` (local, gitignored); `bin/brain layers` and the 6D page read them.
Tests: `bash scripts/tests/test_vanessa_persona.sh`. The voice itself is still `jarvis-setup.sh --apply` (the recorded clips).
`scripts/fix-mine.sh` runs both, then Laya + Orca + Agent OS, in one paste.

## What this never does

Edit a skill, an MCP server, a runner task or a live prompt; log in; read client documents; send anything.
Those are Steven's approvals, one at a time. Offline tests: `bash integrations/jarvis/jarvis-tests.sh`.

## Freshness check

_Live facts not re-checked from the cloud: whether Jarvis, Laya and the Vanessa persona are installed and passing on Mac 1 / Mac 2 — needs the Mac (`jarvis-setup.sh --verify`). Newest repo record: Mac 1 connect report #3 (2026-10-23) installed and tested the Jarvis engine (Ollama + llama3.1:8b, OpenJarvis index) and Laya; `vanessa-persona.sh` was scripted into the one paste after that and no run of it is recorded; Mac 2's engine is unproven (`integrations/CONNECTIONS.md`). `docs/reports/LAYERS.md` still shows the Jarvis layer **unverified**._
