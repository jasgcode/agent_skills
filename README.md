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
bin/sync-skills.sh --dry-run          # preview links into ~/.claude, ~/.codex, ~/.cursor, ~/.gemini/config/plugins/agent-skills
bin/sync-skills.sh                    # apply
uv run bin/skills.py validate         # lint every skill (CI runs this)
uv run bin/skills.py validate --strict
uv run bin/skills.py package why how  # zips in dist/ for claude.ai Settings > Skills
bin/package-study.sh                 # study and catch-up zips plus plain Markdown prompts
```

## Shared understanding

[Understanding](understanding/SKILL.md) uses the same private local SQLite file
across agents running under one home directory. It starts empty and creates
`~/.local/state/agent-understanding/concepts.sqlite3` on the first write.
Each concept has a short observation, evidence type and date. A lookup matches
topic words and returns up to three observations under 90 days old. The oldest
entries drop out after 64 concepts. Older hidden entries remain available for
inspection until overwritten, evicted or deleted. These limits are adjustable
design defaults. The file is permission-restricted and unencrypted.

Say “What do you remember about my understanding?”, “I only saw that example,
correct the note”, “forget queue acknowledgments”, “pause learning memory” or
“resume learning memory”. A pause keeps existing entries. “Clear learning
memory” removes them. To run the isolated tests, use `uv run tests/understanding.py`.

On a new machine, sync skills and add [the short instruction](docs/understanding-instructions.md)
to the agent's user instructions, adjusting the checkout path if needed.
Cursor can discover the skill via the synced link. Agent selection and local
write access depend on the host. Sandboxes may require approval for a save.
Browser-only Study HQ and plain chats have no access to the file. Use
`dist/understanding.md` for within-chat adaptation.

## Returning to work

Say **“catch me up”** in a repo to get the engineering goal, what actually
works, and one next move. [Catch up](catch-up/SKILL.md) checks local edits,
branch history, and available PR or debugging evidence. Scope it with
“what changed on main since yesterday?” or “where did I leave off on the
timeout bug?” The recap is read-only. “Catch me up and continue” also resumes the task.
“Leave me a checkpoint” prepares a short note for next time. For a plain chat,
use the packaged `dist/catch-up.md`.

## Learning

Start with the question or the work in front of you. The tutor follows a single
case, picking the next move from what you already understand. “Too much” narrows
the current step. “Catch me up” restores the thread without a test. The
[research notes](docs/learning-design.md) explain the design and its limits.

| Request | Skill |
| --- | --- |
| “Why does a filter that catches 90% of spam flag mostly good mail?” | [systems-explainer](systems-explainer/SKILL.md) |
| “Quiz me on this diff before I merge.” | [socratic-mentor](socratic-mentor/SKILL.md) |
| “I think changing the threshold will fix it. Test my reasoning.” | [adaptive-study-coach](adaptive-study-coach/SKILL.md) |
| “Agents built this fast. Help me actually understand it over time.” | [deliberate-comprehension](deliberate-comprehension/SKILL.md) |
| “Interview me on this project.” | [socratic-mentor](socratic-mentor/SKILL.md) |
| “Let me build a small version of the worker in this repo.” | [toy-fork-practice](toy-fork-practice/SKILL.md) |
| “Turn these lectures into a path toward the final project.” | [study-project-setup](study-project-setup/SKILL.md) |
| “Make a Study HQ lesson from this conversation.” | [study-hq](study-hq/SKILL.md) |

[Deliberate comprehension](deliberate-comprehension/SKILL.md) runs short sessions
over days. It sorts a project into parts to know deeply, know roughly or skip,
then teaches one part at a time and blends them. Progress is one Markdown file
per project in `~/.local/state/deliberate-comprehension/`. Read, edit or delete
it there. It uses adaptive-study-coach for new parts and socratic-mentor for blends.

For agents without skill discovery, attach the generated `dist/tutor.md` or paste
it into their instructions. For a browser, open [Study HQ](study-hq/assets/index.html).
The example and local lessons stay in that browser. **New lesson** provides a
prompt for a chat-only agent. A file-capable agent can turn a [lesson
object](study-hq/references/guide.md) into an independent page with
`uv run study-hq/scripts/lesson.py lesson.json lesson.html`.

The same HTML supports the existing Projects Study HQ host. Local changes do
not publish the artifact, change its database, or update Claude account skills.
To check the page with Chrome installed, run `cd tests && bun install --frozen-lockfile && bun run test`.
The tests block network requests and simulate the host.

## Adding or changing a skill

Write it with the `writing-for-agents` skill, then run `validate`. It enforces
the [Agent Skills spec](https://agentskills.io/specification) and Anthropic's
[authoring guide](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices):

- `name` matches the directory: 1-64 chars, lowercase letters, digits, single hyphens.
- `description` is at most 1,024 chars, says what the skill does and when to
  use it, and is written in the third person.
- Keep each `SKILL.md` under 150 whitespace-separated words including frontmatter.
  The validator flags longer entries. Link detailed procedures in `GUIDE.md`
  and specialized material in `references/` from the entry.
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

`create-verification-skill` and `maintain-verification-skill` are local adaptations
of cursor/plugins pstack @ `ecaecf2`. They generate and audit a
project-local skill that drives the app the way a user does, to prove UI, CLI
or service behavior at runtime. Both are manual-only (`/create-verification-skill`).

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

Refresh by re-running this and updating the commit here and in `.sources`.

### claude.ai account skills

`why`, `how`, `architect` and `no-comments` are also uploaded to claude.ai
(Settings → Capabilities → Skills) so they reach every Claude surface. Upload
each as a zip of its skill folder. The `no-comments` zip also bundles the agent
as `references/comment-sicko.md`, with a one-line pointer to it in step 1,
because claude.ai has no subagent files.
