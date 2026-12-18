"""Small private concept index shared by local agents. Standard library only."""
import argparse
import json
import os
from pathlib import Path
import re
import sqlite3
from time import time

STORE = Path.home() / ".local/state/agent-understanding/concepts.sqlite3"
LIMIT = 64
DAY = 86400
KINDS = ("shown", "open", "reported", "demonstrated", "applied")


def topic(value):
    key = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    if not 2 <= len(key) <= 64:
        raise argparse.ArgumentTypeError("Use a short, specific concept name")
    return key


def parse():
    p = argparse.ArgumentParser(description=__doc__)
    commands = p.add_subparsers(dest="action", required=True)
    commands.add_parser("recall").add_argument("terms", nargs="+", type=topic)
    for name in ("list", "pause", "resume", "clear"):
        commands.add_parser(name)
    commands.add_parser("forget").add_argument("topic", type=topic)
    for name in ("save", "correct"):
        sub = commands.add_parser(name)
        sub.add_argument("topic", type=topic)
        sub.add_argument("kind", choices=KINDS)
        sub.add_argument("note")
    args = p.parse_args()
    if hasattr(args, "note") and (not args.note.strip() or len(args.note) > 160
                                 or not args.note.isprintable()):
        p.error("Use one short line of up to 160 characters")
    return args


def run(db, args):
    action = args.action
    now = int(time())
    if action in ("pause", "resume"):
        db.execute("UPDATE settings SET paused=?", (action == "pause",))
        return action
    if action == "clear":
        db.execute("DELETE FROM concepts")
        return "cleared"
    if action == "forget":
        count = db.execute("DELETE FROM concepts WHERE topic=?", (args.topic,)).rowcount
        return {"removed": count}
    paused = bool(db.execute("SELECT paused FROM settings").fetchone()[0])
    if paused and action != "list":
        return "paused"
    if action in ("list", "recall"):
        rows = db.execute("SELECT * FROM concepts ORDER BY updated DESC, rowid DESC")
        entries = [dict(topic=t, kind=k, note=n, days_old=(now-u)//DAY)
                   for t, k, n, u in rows]
        if action == "list":
            return dict(paused=paused, entries=entries)
        words = set("-".join(args.terms).split("-"))
        def rank(item):
            return (item["topic"] in args.terms, len(words.intersection(item["topic"].split("-"))))
        matches = [e for e in entries if e["days_old"] < 90 and rank(e)[1]]
        return sorted(matches, key=rank, reverse=True)[:3]
    old = db.execute("SELECT kind,note,updated FROM concepts WHERE topic=?",
                     (args.topic,)).fetchone()
    if old and action == "save":
        if old[:2] == (args.kind, args.note):
            return "unchanged"
        if args.kind == "shown" or (old[0] == "applied" and args.kind == "demonstrated"):
            return "kept stronger evidence"
    db.execute("INSERT OR REPLACE INTO concepts VALUES (?,?,?,?)",
               (args.topic, args.kind, args.note, now))
    db.execute("DELETE FROM concepts WHERE rowid IN (SELECT rowid FROM concepts "
               "ORDER BY updated DESC, rowid DESC LIMIT -1 OFFSET ?)", (LIMIT,))
    return "saved"


def main():
    args = parse()
    readonly = args.action in ("recall", "list")
    if not STORE.exists() and (readonly or args.action in ("forget", "clear", "resume")):
        print(json.dumps({"paused": False, "entries": []} if args.action == "list" else []))
        return
    os.umask(0o077)
    if not readonly:
        STORE.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    db = sqlite3.connect(STORE.as_uri() + ("?mode=ro" if readonly else "?mode=rwc"), uri=True)
    try:
        with db:
            if not readonly:
                db.execute("BEGIN IMMEDIATE")
                db.execute("CREATE TABLE IF NOT EXISTS concepts "
                           "(topic TEXT PRIMARY KEY, kind TEXT, note TEXT, updated INTEGER)")
                db.execute("CREATE TABLE IF NOT EXISTS settings (paused INTEGER)")
                db.execute("INSERT INTO settings SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM settings)")
            result = run(db, args)
        print(json.dumps(result))
    finally:
        db.close()


if __name__ == "__main__":
    main()
