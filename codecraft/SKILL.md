---
name: codecraft
description: Code and architecture pattern library. Use when writing or reviewing error handling, results, subprocess or async lifecycle, teardown, configuration, event or plugin registration, swappable capabilities (seams), tool/action execution pipelines, agent loops (turn/step), event logs, or when authoring an AGENTS.md, convention, test plan, or decision record.
---

# codecraft

Patterns for code that stays correct under reload, concurrency, hostile input, and swapped implementations. Each names the bug it prevents. Distilled from [deepseek-harness](SOURCES.md).

## Use

1. Pick the file below that matches the work. Read only that one.
2. Apply its rules. If the repo has its own convention for the same thing, the repo wins; say so in the summary.
3. Before finishing, run that file's `Smell:` lines against the diff. Fix each hit or name it with a reason.
4. If the change alters behavior, a contract, a format, or process, write a decision record ([documentation.md](practice/documentation.md)).

Done when the diff has no unaddressed smell from the files read.

## Catalogue

Code ([patterns/](patterns/))

| File | When |
|---|---|
| [results-and-errors.md](patterns/results-and-errors.md) | A function can fail more than one way. Subprocess, HTTP, jobs, streams, `catch`. |
| [boundaries.md](patterns/boundaries.md) | Defaults, validation, ids, unions at a package, process, or wire edge. |
| [configuration.md](patterns/configuration.md) | A deployment might tune it, or it must fail at load. |
| [state-and-events.md](patterns/state-and-events.md) | Logs, notifications, caches, projections, truncation. |
| [lifecycle.md](patterns/lifecycle.md) | Registration, disposal, dispatchers, multi-state async ops, ambient context. |
| [enforcement.md](patterns/enforcement.md) | Permissions and anything a caller must not bypass. |

Architecture ([architecture/](architecture/))

| File | When |
|---|---|
| [capability-seams.md](architecture/capability-seams.md) | A capability with more than one possible implementation. |
| [event-domains.md](architecture/event-domains.md) | An event bus, hooks, middleware, extension points. |
| [scoped-registration.md](architecture/scoped-registration.md) | Per-agent or per-tenant tools, prompts, restrictions. |
| [execution-pipeline.md](architecture/execution-pipeline.md) | A tool or action executor with policy, approval, timeouts, rendering. |
| [agent-loop.md](architecture/agent-loop.md) | Turn, step, round; inbox; compaction. |
| [composition.md](architecture/composition.md) | Plugin trees, profiles, layered config, entrypoints. |

Practice ([practice/](practice/))

| File | When |
|---|---|
| [conventions.md](practice/conventions.md) | Adding a rule to AGENTS.md or a style guide. |
| [testing.md](practice/testing.md) | Choosing evidence for a change. |
| [documentation.md](practice/documentation.md) | Where a fact lives; decision records; postmortems. |
| [review-checklist.md](practice/review-checklist.md) | Reviewing a diff. Every smell, flat. |

## Format

Each pattern: the rule, the bug it prevents, the shape, `Smell:` (what a violation looks like in a diff), `Check:` (how to verify).
