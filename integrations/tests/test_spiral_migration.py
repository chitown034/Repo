#!/usr/bin/env python3
"""Offline test of integrations/spiral/migrate_from_magica.py against a made-up home folder. All keys here are fake."""
import contextlib
import importlib.util
import io
import json
import os
import plistlib
import stat
import tempfile
import unittest
from pathlib import Path
from unittest import mock

SCRIPT = Path(__file__).resolve().parent.parent / "spiral" / "migrate_from_magica.py"
OLD = "gx_" + "FAKEfakeFAKEfake1234"
OTHER = "FAKE-other-secret-value-999"
NEW = "FAKEspiralKEY_0123456789abcd"
SERVER = {"type": "http", "url": "https://inference.magica.com/v1/mcp", "headers": {"Authorization": f"Bearer {OLD}"}}


class Migration(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        with mock.patch.dict(os.environ, {"HOME": tmp.name}):
            spec = importlib.util.spec_from_file_location("mig", SCRIPT)
            self.m = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(self.m)
        self.put(".claude.json", {"theme": "dark", "projects": {"/x": {"mcpServers": {"magica": SERVER, "laya": {"command": "laya"}}}}})
        self.put("Applications/.mcp.json", {"mcpServers": {"media": SERVER}})
        self.put(".cursor/mcp.json", {"mcpServers": {"magica": SERVER}})
        self.put("Library/Application Support/Code/User/mcp.json", {"servers": {"magica": SERVER}})
        self.put("Library/Application Support/Claude/claude_desktop_config.json", {"mcpServers": {"magica": SERVER, "keep": {"command": "x"}}})
        self.put(".claude/settings.json", {"env": {"MAGICA_API_KEY": OLD, "OTHER_TOKEN": OTHER}, "permissions": {"allow": ["mcp__magica__run"]}})
        self.put(".codex/config.toml", 'model = "a"\n\n[mcp_servers.magica]\nurl = "https://inference.magica.com/v1/mcp"\n\n'
                 f'[mcp_servers.magica.http_headers]\nAuthorization = "Bearer {OLD}"\n\n[mcp_servers.keep]\ncommand = "k"\n')
        self.put(".zshrc", f'export PATH=/a\nexport MAGICA_API_KEY="{OLD}"\nalias ll=ls\n')
        self.put(".claude/skills/voice-reply/SKILL.md", f"Call mcp__magica__run with {OLD}\n")
        self.plist = self.home / "Library/LaunchAgents/com.x.plist"
        self.plist.parent.mkdir(parents=True)
        self.plist.write_bytes(plistlib.dumps({"Label": "x", "EnvironmentVariables": {"MAGICA_API_KEY": OLD}}, fmt=plistlib.FMT_BINARY))
        self.before = self.snapshot()

    def put(self, name, data):
        path = self.home / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(data if isinstance(data, str) else json.dumps(data))

    def snapshot(self):
        return {str(p): p.read_bytes() for p in self.home.rglob("*") if p.is_file() and ".spiral-migration" not in p.parts}

    def run_mode(self, fn, key=NEW, answer="remove magica"):
        out = io.StringIO()
        with contextlib.redirect_stdout(out), mock.patch.object(self.m.getpass, "getpass", return_value=key), \
                mock.patch("builtins.input", return_value=answer):
            fn()
        for secret in (OLD, NEW, OTHER):
            self.assertNotIn(secret, out.getvalue())
        return out.getvalue()

    def load(self, name):
        return json.loads((self.home / name).read_text())

    def test_scan_changes_nothing_and_finds_every_place(self):
        out = self.run_mode(self.m.scan)
        self.assertEqual(self.before, self.snapshot())
        for name in (".claude.json", ".mcp.json", "config.toml", ".zshrc", "SKILL.md", "com.x.plist", "settings.json"):
            self.assertIn(name, out)

    def test_apply_replaces_servers_and_keeps_everything_else(self):
        self.run_mode(self.m.apply)
        servers = self.load(".claude.json")["projects"]["/x"]["mcpServers"]
        self.assertEqual(servers, {"laya": {"command": "laya"}, "spiral": {"type": "http", "url": self.m.URL}})
        self.assertEqual(self.load(".claude.json")["theme"], "dark")
        self.assertEqual(list(self.load("Applications/.mcp.json")["mcpServers"]), ["spiral"])
        self.assertIn("${env:SPIRAL_API_KEY}", (self.home / ".cursor/mcp.json").read_text())
        code = self.load("Library/Application Support/Code/User/mcp.json")
        self.assertEqual(code["inputs"][0]["id"], "spiral-api-key")
        self.assertEqual(self.load("Library/Application Support/Claude/claude_desktop_config.json")["mcpServers"], {"keep": {"command": "x"}})
        toml = (self.home / ".codex/config.toml").read_text()
        self.assertNotIn("magica", toml)
        self.assertIn("[mcp_servers.keep]", toml)
        self.assertIn('bearer_token_env_var = "SPIRAL_API_KEY"', toml)
        env = self.load(".claude/settings.json")["env"]
        self.assertEqual(env, {"MAGICA_API_KEY": OLD, "OTHER_TOKEN": OTHER, "SPIRAL_API_KEY": NEW})
        self.assertIn(f"export SPIRAL_API_KEY={NEW}\nalias ll=ls", (self.home / ".zshrc").read_text())
        self.assertEqual(plistlib.loads(self.plist.read_bytes())["EnvironmentVariables"]["SPIRAL_API_KEY"], NEW)
        self.assertEqual(stat.S_IMODE((self.home / ".claude/settings.json").stat().st_mode), 0o600)

    def test_apply_twice_is_harmless_and_undo_restores_the_originals(self):
        self.run_mode(self.m.apply)
        once = self.snapshot()
        self.run_mode(self.m.apply)
        self.assertEqual(once, self.snapshot())
        self.run_mode(self.m.undo)
        self.assertEqual(self.before, self.snapshot())

    def test_no_key_typed_still_swaps_servers_and_adds_no_key(self):
        self.run_mode(self.m.apply, key="")
        self.assertNotIn("SPIRAL_API_KEY", self.load(".claude/settings.json")["env"])
        self.assertIn("spiral", self.load("Applications/.mcp.json")["mcpServers"])

    def test_finish_needs_the_phrase_then_removes_only_magica_keys(self):
        self.run_mode(self.m.apply)
        with self.assertRaises(SystemExit):
            self.run_mode(self.m.finish, answer="yes")
        self.assertEqual(self.load(".claude/settings.json")["env"]["MAGICA_API_KEY"], OLD)
        self.assertTrue((self.home / ".spiral-migration").is_dir())
        self.run_mode(self.m.finish)
        self.assertEqual(self.load(".claude/settings.json")["env"], {"OTHER_TOKEN": OTHER, "SPIRAL_API_KEY": NEW})
        self.assertEqual((self.home / ".zshrc").read_text(), f"export PATH=/a\nexport SPIRAL_API_KEY={NEW}\nalias ll=ls\n")
        self.assertNotIn("MAGICA_API_KEY", plistlib.loads(self.plist.read_bytes())["EnvironmentVariables"])
        self.assertFalse((self.home / ".spiral-migration").exists())


if __name__ == "__main__":
    unittest.main()
