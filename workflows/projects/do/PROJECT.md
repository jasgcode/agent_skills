# Project context: do

Workspace root: `/Users/johnny/do`

Read `/Users/johnny/do/AGENTS.md` before work. Read
`/Users/johnny/do/docs/AGENTS.md` before changing the tutor application.

This repository is a CS336-aligned interview tutor. The owner is the author of
the software, so application work is implemented and delivered rather than
assigned back to them.

Use `uv` for Python and `bun` for JavaScript and TypeScript. The completion gate
is `bun run check`.

The working tree may contain a large migration from `basic_stats/` into the
current root layout. Preserve all pre-existing changes. A workflow must inspect
the current tree before acting and must not treat dated handoff claims as live
state without verification.

Available workflows:

- `rewrite`: the six-step React UI rewrite, adapted from Claude's original
  workflow.
