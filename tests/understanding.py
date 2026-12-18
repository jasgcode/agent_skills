import json
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / "understanding/scripts/memory.py"


class Memory(unittest.TestCase):
    def setUp(self):
        home = tempfile.TemporaryDirectory()
        self.addCleanup(home.cleanup)
        self.home = Path(home.name)
        self.db = self.home / ".local/state/agent-understanding/concepts.sqlite3"

    def call(self, *args):
        return json.loads(subprocess.check_output(
            [sys.executable, SCRIPT, *args], env=dict(os.environ, HOME=str(self.home))))

    def test_reentry(self):
        self.assertEqual(self.call("recall", "queue"), [])
        self.assertFalse(self.db.parent.exists())
        self.call("save", "Queue ACK", "applied", "Predicted retry")
        before = self.db.stat().st_mtime_ns
        self.assertEqual(self.call("recall", "queue")[0]["kind"], "applied")
        self.assertEqual(self.db.stat().st_mtime_ns, before)
        self.assertEqual(self.db.stat().st_mode & 0o077, 0)
        self.call("save", "queue-ack", "shown", "A diagram")
        self.assertEqual(self.call("recall", "queue")[0]["kind"], "applied")
        self.call("correct", "queue-ack", "open", "Unsure about retries")
        self.assertEqual(self.call("recall", "queue")[0]["kind"], "open")
        self.assertEqual(self.call("recall", "unrelated"), [])

    def test_controls(self):
        self.call("save", "locks", "open", "Ordering")
        self.call("pause")
        self.assertEqual(self.call("recall", "locks"), "paused")
        self.assertEqual(self.call("save", "locks", "shown", "Example"), "paused")
        self.call("forget", "locks")
        self.call("resume")
        self.assertEqual(self.call("recall", "locks"), [])
        self.call("save", "locks", "reported", "Familiar")
        self.call("clear")
        self.assertEqual(self.call("list")["entries"], [])

    def test_bounds(self):
        self.call("save", "queue-old", "shown", "Example")
        with sqlite3.connect(self.db) as db:
            db.execute("UPDATE concepts SET updated=0")
        self.assertEqual(self.call("recall", "queue"), [])
        with sqlite3.connect(self.db) as db:
            db.executemany("INSERT INTO concepts VALUES (?, 'open', 'Example', unixepoch())",
                           [(f"queue-{n}",) for n in range(64)])
        self.call("save", "queue-new", "demonstrated", "Explained retries")
        self.assertEqual(len(self.call("list")["entries"]), 64)
        hits = self.call("recall", "queue-8")
        self.assertEqual(len(hits), 3)
        self.assertEqual(hits[0]["topic"], "queue-8")


if __name__ == "__main__":
    unittest.main()
