#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pyyaml>=6"]
# ///
"""Validate and package the skills in this repo.

  uv run bin/skills.py validate [--strict]   lint every SKILL.md; exit 1 on errors
  uv run bin/skills.py package NAME... [--out DIR]
                                             zip skills for claude.ai upload

Rules come from the Agent Skills spec (agentskills.io/specification) and
Anthropic's authoring guide (platform.claude.com/docs/en/agents-and-tools/
agent-skills/best-practices). Limits are named constants below so a spec change
is a one-line edit.
"""

from __future__ import annotations

import argparse
import hashlib
import re
import sys
import zipfile
from dataclasses import dataclass, field
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", ".remember", "dist", "node_modules"}
SKIP_PREFIXES = (".trash-", ".pstack-backups")

NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
NAME_MAX = 64
DESCRIPTION_MAX = 1024
BODY_LINES_MAX = 500
REFERENCE_TOC_THRESHOLD = 100
RESERVED_NAME_WORDS = ("anthropic", "claude")
XML_TAG_RE = re.compile(r"<[A-Za-z/][^>]*>")
# Keys claude.ai uploads and the Skills API accept; anything else is a hard error there.
PORTABLE_KEYS = {"name", "description", "license", "compatibility", "metadata", "allowed-tools"}
LINK_RE = re.compile(r"\]\(([^)\s]+)\)")
FRONTMATTER_RE = re.compile(r"\A---\n(.*?)\n---\n?", re.DOTALL)


@dataclass
class Skill:
    path: Path  # the SKILL.md
    meta: dict
    frontmatter_text: str
    body: str
    problems: list[tuple[str, str]] = field(default_factory=list)  # (level, message)

    @property
    def dir(self) -> Path:
        return self.path.parent

    @property
    def rel(self) -> str:
        return str(self.dir.relative_to(ROOT))

    def error(self, msg: str) -> None:
        self.problems.append(("error", msg))

    def warn(self, msg: str) -> None:
        self.problems.append(("warn", msg))

    def note(self, msg: str) -> None:
        self.problems.append(("note", msg))


def discover() -> list[Path]:
    found = []
    for p in ROOT.rglob("SKILL.md"):
        parts = p.relative_to(ROOT).parts
        if any(part in SKIP_DIRS or part.startswith(SKIP_PREFIXES) for part in parts):
            continue
        found.append(p)
    return sorted(found)


def load(path: Path) -> Skill:
    text = path.read_text(encoding="utf-8")
    m = FRONTMATTER_RE.match(text)
    if not m:
        s = Skill(path, {}, "", text)
        s.error("no YAML frontmatter (file must start with '---')")
        return s
    try:
        meta = yaml.safe_load(m.group(1)) or {}
    except yaml.YAMLError as e:
        s = Skill(path, {}, m.group(1), text[m.end():])
        s.error(f"frontmatter is not valid YAML: {e}")
        return s
    if not isinstance(meta, dict):
        s = Skill(path, {}, m.group(1), text[m.end():])
        s.error("frontmatter must be a YAML mapping")
        return s
    return Skill(path, meta, m.group(1), text[m.end():])


def check_frontmatter(s: Skill) -> None:
    name = s.meta.get("name")
    desc = s.meta.get("description")
    if not isinstance(name, str) or not name:
        s.error("missing `name`")
    else:
        if len(name) > NAME_MAX or not NAME_RE.match(name):
            s.error(f"`name` {name!r} must be 1-{NAME_MAX} chars of a-z, 0-9 and single hyphens")
        if name != s.dir.name:
            s.error(f"`name` {name!r} must match its directory {s.dir.name!r}")
        if XML_TAG_RE.search(name):
            s.error("`name` contains an XML tag")
        reserved = [w for w in RESERVED_NAME_WORDS if w in name]
        if reserved:
            s.warn(f"`name` contains reserved word {reserved[0]!r}; claude.ai upload will reject it")
    if not isinstance(desc, str) or not desc.strip():
        s.error("missing `description`")
    else:
        if len(desc) > DESCRIPTION_MAX:
            s.error(f"`description` is {len(desc)} chars (max {DESCRIPTION_MAX})")
        if XML_TAG_RE.search(desc):
            s.error("`description` contains an XML tag")

    extra = sorted(set(s.meta) - PORTABLE_KEYS)
    if extra:
        s.note(f"host-specific keys {extra}: `package` strips them for claude.ai")


def check_invocation_parity(s: Skill) -> None:
    """Claude's disable-model-invocation and Codex's allow_implicit_invocation are
    separate switches; a symlink shares files, not policy (SKILL-MECHANICS.md)."""
    claude_manual = s.meta.get("disable-model-invocation") is True
    codex_yaml = s.dir / "agents" / "openai.yaml"
    codex_manual = False
    if codex_yaml.exists():
        try:
            data = yaml.safe_load(codex_yaml.read_text()) or {}
            codex_manual = (data.get("policy") or {}).get("allow_implicit_invocation") is False
        except yaml.YAMLError as e:
            s.error(f"agents/openai.yaml is not valid YAML: {e}")
            return
    if claude_manual and not codex_manual:
        s.note("manual-only in Claude Code but auto-invocable in Codex "
               "(add agents/openai.yaml with policy.allow_implicit_invocation: false)")
    elif codex_manual and not claude_manual:
        s.note("manual-only in Codex but auto-invocable in Claude Code "
               "(add `disable-model-invocation: true`)")


def check_body(s: Skill, strict: bool) -> None:
    lines = s.path.read_text(encoding="utf-8").count("\n") + 1
    if lines > BODY_LINES_MAX:
        s.warn(f"SKILL.md is {lines} lines (keep under {BODY_LINES_MAX}; disclose reference into files)")

    for md in sorted(s.dir.rglob("*.md")):
        if md != s.path and md.name == "SKILL.md":
            continue  # a nested skill checks itself
        rel_md = md.relative_to(s.dir)
        content = md.read_text(encoding="utf-8")
        prose = re.sub(r"(?ms)^```.*?^```|`[^`\n]*`", "", content)
        for target in LINK_RE.findall(prose):
            if re.match(r"^[a-z][a-z0-9+.-]*:", target) or target.startswith("#"):
                continue
            if is_placeholder(target):
                continue
            if "\\" in target:
                s.error(f"{rel_md}: link {target!r} uses backslashes; use forward slashes")
                continue
            dest = (md.parent / target.split("#", 1)[0]).resolve()
            if not dest.exists():
                s.error(f"{rel_md}: broken link {target!r}")
        if md != s.path:
            n = content.count("\n") + 1
            if n > REFERENCE_TOC_THRESHOLD and not re.search(r"(?im)^#+\s*(contents|table of contents)\b", content):
                s.note(f"{rel_md}: {n} lines with no table of contents")

    depth = link_depths(s)
    for md in sorted(s.dir.rglob("*.md")):
        if md == s.path or md.name == "SKILL.md":
            continue
        rel_md = md.relative_to(s.dir)
        if md not in depth:
            s.note(f"{rel_md}: not linked from SKILL.md or its references")
        elif depth[md] > 1:
            s.note(f"{rel_md}: reached only through a chain of {depth[md]} links; "
                   f"link it from SKILL.md directly")


def link_depths(s: Skill) -> dict[Path, int]:
    """Breadth-first link distance from SKILL.md to each local markdown file."""
    seen = {s.path.resolve(): 0}
    frontier = [s.path.resolve()]
    while frontier:
        nxt = []
        for md in frontier:
            text = md.read_text(encoding="utf-8")
            prose = re.sub(r"(?ms)^```.*?^```|`[^`\n]*`", "", text)
            # Markdown links resolve against the file; backticked paths (pstack's
            # style, e.g. `references/epistemics.md`) are written from the skill root.
            candidates = [(md.parent, t) for t in LINK_RE.findall(prose)]
            candidates += [(base, t) for t in re.findall(r"`([\w./-]+\.md)`", text)
                           for base in (md.parent, s.dir)]
            for base, target in candidates:
                if re.match(r"^[a-z][a-z0-9+.-]*:", target) or target.startswith("#") or is_placeholder(target):
                    continue
                dest = (base / target.split("#", 1)[0]).resolve()
                if dest.suffix == ".md" and dest.is_file() and dest not in seen and dest.is_relative_to(s.dir):
                    seen[dest] = seen[md] + 1
                    nxt.append(dest)
        frontier = nxt
    return {p: d for p, d in seen.items()}


def is_placeholder(target: str) -> bool:
    """Template slots like `(url)`, `(notes/...md)` or `({LINK})` are not links."""
    return ("..." in target or any(c in target for c in "{}<>")
            or ("/" not in target and "." not in target))


def check_copies(skills: list[Skill]) -> None:
    """A skill copied elsewhere in the repo (same `name`) must match its source."""
    by_name: dict[str, list[Skill]] = {}
    for s in skills:
        if isinstance(s.meta.get("name"), str):
            by_name.setdefault(s.meta["name"], []).append(s)
    for name, group in by_name.items():
        if len(group) < 2:
            continue
        group.sort(key=lambda s: len(s.dir.relative_to(ROOT).parts))
        source = group[0]
        for copy in group[1:]:
            if digest(copy.dir) != digest(source.dir):
                copy.warn(f"differs from source skill {source.rel}/ "
                          f"(re-copy it, or rename if the fork is intentional)")


def digest(d: Path) -> str:
    h = hashlib.sha256()
    for f in sorted(p for p in d.rglob("*") if p.is_file()):
        h.update(str(f.relative_to(d)).encode())
        h.update(f.read_bytes())
    return h.hexdigest()


def cmd_validate(args: argparse.Namespace) -> int:
    skills = [load(p) for p in discover()]
    for s in skills:
        if s.meta:
            check_frontmatter(s)
            check_invocation_parity(s)
        check_body(s, args.strict)
    check_copies(skills)

    shown = {"error", "warn"} | ({"note"} if args.strict else set())
    counts = {"error": 0, "warn": 0, "note": 0}
    for s in skills:
        for level, msg in s.problems:
            counts[level] += 1
            if level in shown:
                print(f"{level:5}  {s.rel}: {msg}")
    print(f"\n{len(skills)} skills: {counts['error']} errors, {counts['warn']} warnings, "
          f"{counts['note']} notes{'' if args.strict else ' (show with --strict)'}")
    return 1 if counts["error"] else 0


def portable_frontmatter(text: str) -> tuple[str, list[str]]:
    """Drop top-level keys claude.ai rejects, keeping the original formatting."""
    out, dropped, keep = [], [], True
    for line in text.splitlines():
        m = re.match(r"^([A-Za-z0-9_-]+)\s*:", line)
        if m:
            keep = m.group(1) in PORTABLE_KEYS
            if not keep:
                dropped.append(m.group(1))
        if keep:
            out.append(line)
    return "\n".join(out), dropped


def cmd_package(args: argparse.Namespace) -> int:
    skills = {}
    for p in discover():
        s = load(p)
        name = s.meta.get("name")
        # Top-level skill wins over bundled copies of the same name.
        if name and (name not in skills or len(s.dir.parts) < len(skills[name].dir.parts)):
            skills[name] = s
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    status = 0
    for name in args.names:
        s = skills.get(name)
        if s is None:
            print(f"error  no skill named {name!r}", file=sys.stderr)
            status = 1
            continue
        check_frontmatter(s)
        errors = [m for lvl, m in s.problems if lvl == "error"]
        if any(w in name for w in RESERVED_NAME_WORDS):
            errors.append(f"name contains a reserved word ({', '.join(RESERVED_NAME_WORDS)})")
        if errors:
            for m in errors:
                print(f"error  {name}: {m}", file=sys.stderr)
            status = 1
            continue
        front, dropped = portable_frontmatter(s.frontmatter_text)
        dest = out_dir / f"{name}.zip"
        with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as z:
            for f in sorted(p for p in s.dir.rglob("*") if p.is_file()):
                arc = f"{name}/{f.relative_to(s.dir)}"
                if f == s.path:
                    z.writestr(arc, f"---\n{front}\n---\n{s.body}")
                elif f.relative_to(s.dir).parts[0] == "agents":
                    continue  # Codex metadata; claude.ai has no use for it
                else:
                    z.write(f, arc)
        print(f"wrote  {dest.relative_to(Path.cwd()) if dest.is_relative_to(Path.cwd()) else dest}"
              + (f"  (stripped {', '.join(dropped)})" if dropped else ""))
    return status


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("validate", help="lint every SKILL.md")
    v.add_argument("--strict", action="store_true", help="also show notes")
    v.set_defaults(func=cmd_validate)
    p = sub.add_parser("package", help="zip skills for claude.ai upload")
    p.add_argument("names", nargs="+")
    p.add_argument("--out", default=str(ROOT / "dist"))
    p.set_defaults(func=cmd_package)
    args = ap.parse_args()
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
