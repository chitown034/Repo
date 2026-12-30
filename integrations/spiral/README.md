# Spiral — replaces Magica for image, video and speech (2026-12-30)

Magica's API and MCP server shut down on 2026-12-01. Spiral takes over: MCP server `https://api.spiral.ai/mcp`, REST base
`https://api.spiral.ai/v1`, key variable `SPIRAL_API_KEY`. It is prepaid: every run spends the balance, and a run is
refused, not queued, when the balance is short.

## Status (2026-12-30)

- Cloud sessions: the Spiral connector is signed in and answering. The first test run was refused because the balance is $0.
- Macs: not migrated yet. `migrate_from_magica.py` does it there (below).
- `voice-reply-render`, the `voice-reply` skill and the `team-avatars` skill live on the Mac and still call Magica.

## What replaces what

Prices were read from Spiral's catalog on 2026-12-30.

| Used on Magica for | Spiral provider / model | Input fields | Price |
|---|---|---|---|
| Seed Audio: Vanessa and Steve voice replies | `fal` / `bytedance/seed-audio-1.0` | `prompt` (at most 2,048 characters), `voice`, `output_format` mp3, `sample_rate` 24000 | $0.225 per minute of audio; $0.45 is held until the run ends |
| FLUX.2 max: the team portraits | `fal` / `fal-ai/flux-2-max` (edits: `fal-ai/flux-2-max/edit`) | `prompt`, `image_size`, `output_format` | $0.0841 for the first megapixel, $0.036 for each further one |
| Hedra lip-sync: talking avatars | `hedra` / `hedra-character-3` | `start_image_url`, `audio_url`, `resolution`, `aspect_ratio` | $0.06 per second at 720p |
| Infinitalk (listed by Magica; no use found) | `wavespeed` / `wavespeed-ai/infinitetalk` | read with `inspect` first | $0.036 per second at 480p, $0.072 at 720p |

A run answers with links, never bytes. Links last 30 days. Finished files come from `g.spiral.ai`.

## Move a Mac

From the Repo folder:

```bash
python3 integrations/spiral/migrate_from_magica.py            # look only, changes nothing
python3 integrations/spiral/migrate_from_magica.py --apply    # back up, then switch
```

`--apply` replaces Magica's server in the configs of Claude Code, Codex, Cursor, VS Code and Gemini, and in any
`.mcp.json` under `~/Applications` and `~/Repo`. Where a file holds a `MAGICA_*` key it asks for a Spiral key (typed
hidden) and stores it beside the old one. It lists the skills and scripts that still call Magica and leaves them alone.
`--undo` puts the old files back. **Only after Steven confirms Spiral works:** `--finish` deletes the Magica keys and
the backups.

Tests: `python3 integrations/tests/test_spiral_migration.py` (a made-up home folder and fake keys).

## Rules

- Vanessa's voice rule stands: use the same Seed Audio `voice` name the Mac already uses. If Spiral refuses that name, stop
  and ask Steven. Never swap in another voice.
- No client data in a prompt, an image or audio sent to Spiral.
- Rendering spends money. The existing limits hold: 40 to 700 characters, one render per reply, never a second paid try.
