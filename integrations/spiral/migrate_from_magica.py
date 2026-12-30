#!/usr/bin/env python3
"""Move this Mac from Magica (API and MCP server shut down 2026-12-01) to Spiral.

    python3 migrate_from_magica.py             look only: list every place that uses Magica
    python3 migrate_from_magica.py --apply     back up, then replace Magica's MCP server and add SPIRAL_API_KEY
    python3 migrate_from_magica.py --undo      put the backed-up files back
    python3 migrate_from_magica.py --finish    AFTER Steven confirms: delete the Magica keys and the backups

No key is ever printed. The Spiral key, if one is needed, is typed hidden. Claude Code signs in to Spiral in the
browser and needs no key. Until --finish, the old key stays in the backup folder and in its MAGICA_* variables.
"""
import datetime
import getpass
import json
import os
import plistlib
import re
import shutil
import sys
import tempfile
from pathlib import Path

HOME = Path.home()
URL = "https://api.spiral.ai/mcp"
STORE = HOME / ".spiral-migration"
MAGICA = re.compile(r"inference\.magica\.com|\bmagica\b|\bMAGICA_[A-Z_]+|mcp__magica|\bgx_[A-Za-z0-9_-]{8,}", re.I)
VAR = re.compile(r"^MAGICA_\w*(KEY|TOKEN|SECRET)\w*$")
APP = HOME / "Library/Application Support"
SKIP = {"node_modules", ".git", ".venv", "venv", "__pycache__", "Repo", ".spiral-migration"}


def mask(text):
    text = re.sub(r"gx_[A-Za-z0-9_-]+", "gx_<hidden>", text)
    text = re.sub(r"(?i)(bearer\s+)[^\s\"'$]+", r"\1<hidden>", text)
    return re.sub(r"(?i)((?:key|token|secret|password)\w*[\"']?\s*[:=]\s*[\"']?)[^\s\"'$,}]{8,}", r"\1<hidden>", text)


def short(path):
    return str(path).replace(str(HOME), "~", 1)


def entry_for(path):
    """Spiral's own documented MCP entry for the client that owns this file."""
    p = str(path)
    if ".cursor" in p:
        return {"url": URL, "headers": {"Authorization": "Bearer ${env:SPIRAL_API_KEY}"}}
    if ".gemini" in p:
        return {"httpUrl": URL, "headers": {"Authorization": "Bearer $SPIRAL_API_KEY"}}
    if "opencode" in p:
        return {"type": "remote", "url": URL, "headers": {"Authorization": "Bearer {env:SPIRAL_API_KEY}"}, "enabled": True}
    if "/Code/User/" in p or ".vscode" in p:
        return {"type": "http", "url": URL, "headers": {"Authorization": "Bearer ${input:spiral-api-key}"}}
    if "claude_desktop_config" in p:
        return None  # Claude Desktop uses the claude.ai connector, which signs in through the browser
    return {"type": "http", "url": URL}  # Claude Code: browser sign-in, no key


def json_files():
    fixed = [HOME / ".claude.json", HOME / ".mcp.json", HOME / ".claude/settings.json", HOME / ".claude/settings.local.json",
             HOME / ".cursor/mcp.json", HOME / ".gemini/settings.json", HOME / ".config/opencode/opencode.json",
             APP / "Claude/claude_desktop_config.json", APP / "Code/User/mcp.json", APP / "Code/User/settings.json"]
    found = [f for f in fixed if f.is_file()]
    for root in (HOME / "Applications", HOME / "Repo"):
        for base, dirs, files in os.walk(root):
            depth = len(Path(base).relative_to(root).parts)
            dirs[:] = [d for d in dirs if d not in SKIP and depth < 4]
            for name in files:
                f = Path(base) / name
                if name == ".mcp.json" or (name == "mcp.json" and f.parent.name in (".cursor", ".vscode")):
                    found.append(f)
    return list(dict.fromkeys(found))


def is_magica(name, entry):
    return isinstance(entry, dict) and (name.lower() == "magica" or "inference.magica.com" in json.dumps(entry))


def swap_servers(node, new):
    """Replace Magica in every MCP server table of a parsed config. Returns how many were replaced."""
    count = 0
    if isinstance(node, dict):
        for key, table in list(node.items()):
            if key in ("mcpServers", "servers", "mcp") and isinstance(table, dict):
                old = [n for n, e in table.items() if is_magica(n, e)]
                for name in old:
                    del table[name]
                if old and new and "spiral" not in table:
                    table["spiral"] = json.loads(json.dumps(new))
                count += len(old)
            count += swap_servers(table, new)
    elif isinstance(node, list):
        count += sum(swap_servers(item, new) for item in node)
    return count


def env_tables(node):
    if isinstance(node, dict):
        if any(isinstance(k, str) and VAR.match(k) and isinstance(v, str) for k, v in node.items()):
            yield node
        for value in node.values():
            yield from env_tables(value)
    elif isinstance(node, list):
        for item in node:
            yield from env_tables(item)


def write(path, data):
    """Atomic, readable only by Steven: these files hold keys."""
    path = path.resolve()  # keep a symlinked config a symlink
    fd, tmp = tempfile.mkstemp(dir=str(path.parent))
    with os.fdopen(fd, "wb") as out:
        out.write(data)
    os.chmod(tmp, 0o600)
    os.replace(tmp, path)


def back_up(path, log):
    if str(path) in log:
        return
    STORE.mkdir(mode=0o700, exist_ok=True)
    copy = STORE / f"{len(log):02d}-{path.name}"
    shutil.copy2(path, copy)
    os.chmod(copy, 0o600)
    log[str(path)] = copy.name
    write(STORE / "log.json", json.dumps(log, indent=1).encode())


def load_log():
    f = STORE / "log.json"
    return json.loads(f.read_text()) if f.is_file() else {}


ASSIGN = re.compile(r"^(\s*(?:export\s+)?)(MAGICA_\w*(?:KEY|TOKEN|SECRET)\w*)(\s*=).*$", re.M)


def text_files():
    names = [".zshrc", ".zshenv", ".zprofile", ".bashrc", ".bash_profile", ".profile", ".env"]
    return [HOME / n for n in names if (HOME / n).is_file()]


def plist_files():
    return sorted((HOME / "Library/LaunchAgents").glob("*.plist"))


def read_plist(path):
    try:
        with open(path, "rb") as f:
            return plistlib.load(f)
    except Exception:
        return None


def scan():
    roots = [HOME / ".claude/skills", HOME / ".claude/agents", HOME / ".claude/commands", HOME / ".claude/scheduled-tasks",
             HOME / ".claude/plugins", HOME / "Applications", HOME / "Library/LaunchAgents", HOME / ".codex"]
    files = json_files() + text_files()
    for root in roots:
        for base, dirs, names in os.walk(root):
            dirs[:] = [d for d in dirs if d not in SKIP and not d.endswith(".app")]
            files += [Path(base) / n for n in names]
    hits = {}
    for f in dict.fromkeys(files):
        try:
            if f.stat().st_size > 5_000_000:
                continue
            raw = f.read_bytes()
        except OSError:
            continue
        if raw[:6] == b"bplist":
            data = read_plist(f)
            raw = plistlib.dumps(data) if data is not None else raw
        elif b"\0" in raw[:2000]:
            continue
        for number, line in enumerate(raw.decode("utf-8", "replace").splitlines(), 1):
            m = MAGICA.search(line)
            if m:
                hits.setdefault(f, []).append((number, mask(line)[:4000]))
    print("\nPlaces that use Magica (keys hidden):" if hits else "\nNothing on this Mac mentions Magica.")
    for f, lines in hits.items():
        print(f"\n  {short(f)}")
        for number, line in lines[:8]:
            m = MAGICA.search(line)
            at = m.start() if m else 0
            print(f"    line {number}: {line[max(0, at - 60):at + 100].strip()}")
        if len(lines) > 8:
            print(f"    ... and {len(lines) - 8} more lines")
    return hits


def apply():
    log = load_log()
    done, manual, need_key = [], [], []
    parsed = {}
    for f in json_files():
        try:
            parsed[f] = json.loads(f.read_text())
        except (OSError, ValueError):
            if MAGICA.search(f.read_text(errors="replace")):
                manual.append(f"{short(f)}: could not be read as plain JSON (it may have comments); change it by hand")
    plists = {f: d for f in plist_files() for d in [read_plist(f)] if d is not None}
    key_places = [f for f, d in {**parsed, **plists}.items() if any(True for _ in env_tables(d))]
    key_places += [f for f in text_files() if ASSIGN.search(f.read_text(errors="replace"))]
    key = ""
    if key_places:
        print("\nThese files hold a Magica key, so they need a Spiral key too:")
        for f in key_places:
            print("   ", short(f))
        print("Create one at https://spiral.ai/start (API keys), then paste it here. It stays hidden. Return skips this.")
        key = getpass.getpass("Spiral API key: ").strip()
        if key and not re.fullmatch(r"[A-Za-z0-9_\-]{16,}", key):
            sys.exit("That does not look like a key. Nothing was changed.")

    for f, data in parsed.items():
        new = entry_for(f)
        swapped = swap_servers(data, new)
        keyed = 0
        if key:
            for table in env_tables(data):
                table["SPIRAL_API_KEY"] = key
                keyed += 1
        if not swapped and not keyed:
            continue
        if swapped and new and "${input:" in json.dumps(new):
            inputs = data.setdefault("inputs", [])
            if not any(i.get("id") == "spiral-api-key" for i in inputs):
                inputs.append({"type": "promptString", "id": "spiral-api-key", "description": "Spiral API key", "password": True})
        back_up(f, log)
        write(f, (json.dumps(data, indent=2, ensure_ascii=False) + "\n").encode())
        done.append(f"{short(f)}: {swapped} MCP server(s) replaced, {keyed} key(s) added")
        if swapped and new is None:
            manual.append("Claude Desktop: add Spiral as a connector at claude.ai (Customize > Connectors), then sign in")
        if swapped and new and "SPIRAL_API_KEY" in json.dumps(new):
            need_key.append(short(f))

    codex = HOME / ".codex/config.toml"
    if codex.is_file():
        text = codex.read_text()
        parts = re.split(r"(?m)^(?=\s*\[)", text)
        header = re.compile(r"\s*\[\s*mcp_servers\.\"?([^\].\"]+)\"?(?:\.[^\]]*)?\s*\]")
        names = {m[1] for p in parts for m in [header.match(p)] if m and (m[1].lower() == "magica" or "inference.magica.com" in p)}
        if names:
            kept = [p for p in parts if not ((m := header.match(p)) and m[1] in names)]
            out = "".join(kept)
            if not re.search(r"(?m)^\s*\[mcp_servers\.\"?spiral\"?\]", out):
                out = out.rstrip("\n") + f'\n\n[mcp_servers.spiral]\nurl = "{URL}"\nbearer_token_env_var = "SPIRAL_API_KEY"\n'
            back_up(codex, log)
            write(codex, out.encode())
            done.append(f"{short(codex)}: MCP server replaced")
            need_key.append(short(codex))

    if key:
        for f in text_files():
            text = f.read_text(errors="surrogateescape")
            if ASSIGN.search(text) and not re.search(r"(?m)^\s*(export\s+)?SPIRAL_API_KEY\s*=", text):
                back_up(f, log)
                first = ASSIGN.search(text)
                text = text[:first.end()] + f"\n{first[1]}SPIRAL_API_KEY={key}" + text[first.end():]
                write(f, text.encode(errors="surrogateescape"))
                done.append(f"{short(f)}: SPIRAL_API_KEY added")
        for f, data in plists.items():
            tables = list(env_tables(data))
            if tables:
                back_up(f, log)
                for table in tables:
                    table["SPIRAL_API_KEY"] = key
                write(f, plistlib.dumps(data))
                done.append(f"{short(f)}: SPIRAL_API_KEY added")
                manual.append(f"{short(f)}: reload this background job (or restart the Mac) so it sees the new key")

    print("\nChanged:" if done else "\nNothing needed changing.")
    for line in done:
        print("  ", line)
    if need_key:
        manual.append("SPIRAL_API_KEY must be set in your shell for: " + ", ".join(need_key))
    if done:
        manual.append("Claude Code: run `claude`, type /mcp, pick spiral and sign in in the browser")
    if manual:
        print("\nStill to do by hand:")
        for line in dict.fromkeys(manual):
            print("  ", line)
    scan()
    print(f"\nThe old files, Magica key included, are in {short(STORE)}. Nothing was deleted.")
    print("The skills and scripts listed above still call Magica. Paste this report to Claude to have them updated.")


def undo():
    log = load_log()
    if not log:
        sys.exit("No backup found, so there is nothing to undo.")
    for original, copy in log.items():
        write(Path(original), (STORE / copy).read_bytes())
        print("restored", short(original))
    print("Backups kept in", short(STORE))


def finish():
    print("This permanently deletes the Magica keys on this Mac and the backups. --undo will stop working.")
    if input('Type "remove magica" if Spiral works: ').strip().lower() != "remove magica":
        sys.exit("Nothing was removed.")
    for f in json_files():
        try:
            data = json.loads(f.read_text())
        except (OSError, ValueError):
            continue
        tables = list(env_tables(data))
        for table in tables:
            for name in [k for k in table if VAR.match(k)]:
                del table[name]
        if tables:
            write(f, (json.dumps(data, indent=2, ensure_ascii=False) + "\n").encode())
            print("key removed from", short(f))
    for f in text_files():
        text = f.read_text(errors="surrogateescape")
        new = re.sub(ASSIGN.pattern + r"\n?", "", text, flags=re.M)
        if new != text:
            write(f, new.encode(errors="surrogateescape"))
            print("key removed from", short(f))
    for f in plist_files():
        data = read_plist(f)
        tables = list(env_tables(data)) if data is not None else []
        for table in tables:
            for name in [k for k in table if VAR.match(k)]:
                del table[name]
        if tables:
            write(f, plistlib.dumps(data))
            print("key removed from", short(f))
    if STORE.is_dir():
        shutil.rmtree(STORE)
        print("backups deleted")
    print("Finished", datetime.date.today())
    scan()


if __name__ == "__main__":
    modes = {"--apply": apply, "--undo": undo, "--finish": finish}
    args = sys.argv[1:]
    if not args:
        scan()
        print("\nNothing was changed. Run it again with --apply to switch to Spiral.")
    elif len(args) == 1 and args[0] in modes:
        modes[args[0]]()
    else:
        sys.exit(__doc__)
