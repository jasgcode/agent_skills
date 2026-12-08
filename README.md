# agent_skills

My skills for Claude Code, Codex and Cursor, kept in one place and linked into
each harness. `AGENTS.md` here is my global tool policy (uv, bun/pnpm), not
documentation for this repo.

## Layout

| Path | What it is |
| --- | --- |
| `<name>/SKILL.md` | A skill. Top-level skills are what `bin/sync-skills.sh` links. |
| `<name>/references/` | Material a skill reaches by pointer, loaded only when needed. |
| `<name>/agents/openai.yaml` | Codex-only metadata (display name, invocation policy). |
| `ml-research/` | One skill for ML research and training: a router SKILL.md with stage references (Pallas kernel notes under `references/pallas/`). |
| `bin/` | `sync-skills.sh` (link into harnesses), `skills.py` (validate, package). |
| `hooks/` | Claude Code hooks registered in `~/.claude/settings.json`. |
| `.sources` | Where each non-original skill came from, and when. |
| `.sync-exclude` | `<harness> <glob>` rules that keep a skill out of one harness. |

## Commands

```bash
bin/sync-skills.sh --dry-run          # preview links into ~/.claude, ~/.codex, ~/.cursor
bin/sync-skills.sh                    # apply
uv run bin/skills.py validate         # lint every skill (CI runs this)
uv run bin/skills.py validate --strict
uv run bin/skills.py package why how  # zips in dist/ for claude.ai Settings > Skills
```

## Adding or changing a skill

Write it with the `writing-for-agents` skill, then run `validate`. It enforces
the [Agent Skills spec](https://agentskills.io/specification) and Anthropic's
[authoring guide](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices):

- `name` matches the directory: 1-64 chars, lowercase letters, digits, single hyphens.
- `description` is at most 1,024 chars, says what the skill does and when to
  use it, and is written in the third person.
- `SKILL.md` stays under 500 lines; push the rest into `references/` and link
  each file from `SKILL.md` directly (one hop, not a chain).
- Reference files over 100 lines open with a table of contents.
- Every relative link resolves.
- Two skills with the same `name` (say, a top-level skill and a copy in a
  collection) are identical.

Invocation policy is per host and does not travel through a symlink. A skill
that should only run when typed needs both `disable-model-invocation: true` in
`SKILL.md` (Claude Code) and `policy.allow_implicit_invocation: false` in
`agents/openai.yaml` (Codex). `validate --strict` lists skills where the two
disagree.

claude.ai accepts only `name`, `description`, `license`, `compatibility`,
`metadata` and `allowed-tools` in frontmatter. `package` strips the other
keys and drops `agents/`, so a skill can keep its host-specific fields here.

## Third-party skills

Record the source, version or commit, and fetch date in `.sources` when you
copy a skill in. Local edits to a copied skill are forks: note them there too,
so a later upstream refresh does not overwrite them silently.

## Skills from outside this repo

Skills installed from elsewhere, which this repo does not manage. Reinstall
them on a new machine with the steps below.

### pstack (cursor/plugins)

`why`, `how`, `architect`, `arena` and `no-comments` from
[cursor/plugins `pstack/`](https://github.com/cursor/plugins/tree/main/pstack)
@ `aa9d1df`, plus the `comment-sicko` agent that `no-comments` spawns. They sit
in `~/.claude/skills/` as real directories, kept identical to upstream.
`sync-skills.sh` skips anything that is not a symlink, so the repo's own `why`,
`how` and `architect` forks never replace them in Claude.

```bash
git clone --depth 1 https://github.com/cursor/plugins /tmp/cursor-plugins
for s in why how architect arena no-comments; do
  cp -r /tmp/cursor-plugins/pstack/skills/$s ~/.claude/skills/
done
cp /tmp/cursor-plugins/pstack/agents/comment-sicko.md ~/.claude/agents/
```

Also `create-verification-skill` and `maintain-verification-skill` @ `ecaecf2`
(2026-12-08): they generate and audit a project-local skill that drives the app
the way a user does, to prove UI, CLI or service behavior at runtime.

```bash
for s in create-verification-skill maintain-verification-skill; do
  cp -r /tmp/cursor-plugins/pstack/skills/$s ~/.claude/skills/
done
```

Refresh by re-running these and updating the commits here and in `.sources`.

### claude.ai account skills

`why`, `how`, `architect` and `no-comments` are also uploaded to claude.ai
(Settings → Capabilities → Skills) so they reach every Claude surface. Upload
each as a zip of its skill folder. The `no-comments` zip also bundles the agent
as `references/comment-sicko.md`, with a one-line pointer to it in step 1,
because claude.ai has no subagent files.
