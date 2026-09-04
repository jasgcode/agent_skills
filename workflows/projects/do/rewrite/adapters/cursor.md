# Cursor adapter

Use this exact hierarchy for the rewrite:

```text
orchestrator  Grok 4.6, high
  -> mid-level  Grok 4.6, low
       -> dsh-agent-flash  dsh-crew tier flash
  -> verifier   Grok 4.6, high, fresh read-only context
```

## Establish the orchestrator

Run the parent Cursor session on the account's `Grok 4.6 High` model entry.
Select it in Cursor's model picker or start Cursor Agent with `--model` using
the exact account-specific identifier returned by `agent models`. Do not invent
a slug from the display name. If the active model cannot be confirmed, stop
before edits.

## Invoke the mid-level tier

Each bounded subtask runs in an isolated Cursor agent on the account's
`Grok 4.6 Low` entry. Resolve the exact identifier from `agent models` and pass
it explicitly through Cursor's model-selecting subagent control. If the active
Cursor build exposes no per-subagent model override, launch an isolated Cursor
Agent process with `agent --model <resolved-low-id> --print --workspace
/Users/johnny/do` and a self-contained prompt. Do not let the mid-level agent
inherit the orchestrator's high setting.

The prompt must include absolute paths, owned files, acceptance checks,
dirty-tree constraints, and whether the task is read-only. The mid-level agent
handles judgment work itself. It delegates a mechanical leaf to dsh-crew and
verifies the returned work before reporting.

## Invoke the low-level tier

`dsh-agent-flash` is the logical low-level role. The mid-level Cursor agent
calls the configured dsh-crew MCP tool `dsh_run_worker` with:

- `tier: flash`
- `cwd: /Users/johnny/do`
- the mechanical brief verbatim
- `allow_concurrent_cwd: true` only for read-only work

Use the dsh-crew session default for worker effort unless the user explicitly
sets one. Do not use Grok itself as the low-level fallback. Stop if the MCP
server is missing, disabled, locked, or unreachable.

## Preflight and verification

Before edits, confirm Cursor is authenticated, resolve both Grok 4.6 model
entries, prove they represent high and low reasoning respectively, list the
dsh-crew MCP tools, and run a read-only flash smoke task in `/Users/johnny/do`.

After integration, run a fresh isolated `Grok 4.6 High` agent as a read-only
verifier. It receives a self-contained prompt and does not fix findings.
