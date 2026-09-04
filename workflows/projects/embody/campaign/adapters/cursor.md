# Cursor adapter

Use this adapter only in a local Cursor Agent or Cursor CLI session opened at
`/Users/johnny/embody`. Invoke the skill as `/workflows run campaign`, followed
by optional prose or `key=value` inputs from `WORKFLOW.md`. The skill may also
be selected as a Custom Mode for a campaign that spans many messages.

Use this exact model hierarchy:

```text
orchestrator  Grok 4.6 High
  -> mid-level  Grok 4.6 High, isolated Task (cursor-grok-4.6-high)
       -> low  Composer 2.5 Fast (composer-2.5-fast)
  -> verifier  Grok 4.6 High, fresh Task (cursor-grok-4.6-high)
  -> completeness critic  Grok 4.6 High, fresh Task (cursor-grok-4.6-high)
```

Slugs are the Task-tool ids above. Composer is the low tier because it is
native to this product, cheap enough for leaf implementation, and does not
depend on dsh-crew. The orchestrator keeps judgment. Composer does bounded
writes and lookups.

User-level skills are not copied into Cursor Cloud Agents, remote SSH Agent
windows, or self-hosted workers. On those products, stop before campaign work
unless this skill is present in the repository's `.agents/skills/` or baked
into the worker image.

## Establish the orchestrator

The parent Cursor session is the orchestrator when it is Grok 4.6 High. The
product identity of this session is enough. If `agent models` is empty, keep
going.

The orchestrator owns the plan, user updates, integration, lane launch,
campaign log, and final report. It keeps credentials out of subagent prompts.

## Invoke the mid-level tier

Launch an isolated Task with `model: cursor-grok-4.6-high` for a bounded
judgment subtask the orchestrator should not mark its own homework on:
design trade-offs, which probe to run next, whether a gate claim holds
before the official verifier.

Every prompt includes absolute paths, exact file ownership, the dirty-tree
baseline, applicable invariants, an acceptance check, and whether the task is
read-only. Read-only Tasks may overlap. At most one write-capable agent runs
in the shared checkout at a time. Stay in the dirty tree; do not switch to an
isolated worktree while the baseline is dirty.

The mid-level Task keeps design and review. It delegates cheaper bounded
implementation to Composer. It does not send the official gate-refutation
pass to Composer.

## Invoke the low tier

Launch a Task with `subagent_type: generalPurpose` or `explore` and
`model: composer-2.5-fast`. Use `composer-2.5` only when the leaf is a
multi-file implementation the fast slug is likely to mangle.

The leaf brief is verbatim and self-contained: absolute paths, ownership,
dirty-tree baseline, invariants, acceptance check, read-only or write-capable.
`explore` for read-only lookups. `generalPurpose` for writes. At most one
write-capable Composer Task in the shared checkout at a time.

Composer handles the leaf and reports the artifact. It does not run the
verifier, rewrite the campaign plan, or launch further subagents.

## Verify independently

After integration, launch a fresh Task with `model: cursor-grok-4.6-high` as
the read-only verifier. Its self-contained prompt includes the gate and every
`Refute by` item verbatim. It reports evidence and violations and never fixes.
Use the same model and fresh-context rule for the final completeness critic.

## Preflight and report

Before edits, confirm this session is Grok 4.6 High and that a Composer Task
can start. A one-line read-only Composer smoke in `/Users/johnny/embody` is
enough: reply with the first line of `README.md` and edit nothing.

Maintain one in-progress campaign step at a time. Monitor work to completion
before evaluating its gate. Return the report required by `WORKFLOW.md`. For
each stopped step, distinguish `blocked_on_owner`, `deferred_anybody`, and
`failed`; never fold these into a successful gate.
