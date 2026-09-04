# Codex adapter

Use this exact hierarchy for the rewrite:

```text
orchestrator  gpt-5.6-sol, high
  -> mid-level  gpt-5.6-sol, low
       -> dsh-agent-flash  dsh-crew tier flash
  -> verifier   gpt-5.6-sol, high, fresh read-only context
```

## Establish the orchestrator

The workflow must be owned by `gpt-5.6-sol` at `high` reasoning. If the current
Codex agent already has that exact configuration, it is the orchestrator. If it
does not, spawn a fresh `default` agent with:

- `model: gpt-5.6-sol`
- `reasoning_effort: high`
- `fork_turns: none`

Give the new orchestrator a self-contained prompt containing the user scope,
absolute workflow path, project root, starting step, and commit authorization.
Wait for it and treat its result as the workflow result. Never rely on inherited
model or reasoning defaults.

## Invoke the mid-level tier

For every bounded subtask, the orchestrator spawns a fresh Codex worker with:

- `agent_type: worker`
- `model: gpt-5.6-sol`
- `reasoning_effort: low`
- `fork_turns: none`

Its prompt must be self-contained and include absolute paths, owned files,
acceptance checks, dirty-tree constraints, and whether the task is read-only.
The mid-level agent handles judgment work itself. It delegates a mechanical
leaf to the low-level tier and verifies the returned work before reporting.

## Invoke the low-level tier

`dsh-agent-flash` is the logical low-level role. In this Codex installation its
native role name is `ds-flash`. The mid-level agent invokes `ds-flash` with the
mechanical brief verbatim. That role is a thin dispatcher to
`dsh_run_worker(tier="flash")`; the actual work runs through dsh-crew.

Do not ask `ds-flash` to reason about architecture, resolve ambiguity, plan a
step, integrate changes, or verify a gate. Do not replace it with a normal
Codex worker when dsh-crew is unavailable.

## Preflight and verification

Before edits, prove that `gpt-5.6-sol` accepts both `high` and `low` reasoning
overrides and that the `ds-flash` role can complete a read-only dsh-crew smoke
task in `/Users/johnny/do`. Stop if any link is unavailable.

After integration, spawn a fresh `default` verifier using `gpt-5.6-sol` at
`high`, `fork_turns: none`, and a self-contained read-only prompt. The verifier
must not inherit the writer conversation and must not fix findings.
