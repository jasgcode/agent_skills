# Codex adapter

Use this adapter only in a local Codex task opened at `/Users/johnny/embody`.
Invoke the skill as `$workflows run campaign`, followed by optional prose or
`key=value` inputs from `WORKFLOW.md`.

## Map the roles

- The current Codex task is the orchestrator. It owns the plan, user updates,
  integration, host launch, campaign log, and final report.
- Use an `explorer` subagent for each independent read-only codebase question.
  Literature work is also read-only and may run concurrently with code
  exploration when the current step permits literature work.
- Use a `worker` subagent for a bounded implementation subtask. State its exact
  file ownership and acceptance check. At most one write-capable worker runs in
  the shared checkout at a time.
- Use a fresh read-only subagent as the verifier. Give it the gate and every
  `Refute by` item verbatim. It reports evidence and violations only; it never
  edits.

Subagents share the filesystem but not assumed conversation context. Every
brief includes absolute paths, the dirty-tree baseline, applicable invariants,
owned files, and the required output. Tell every write-capable worker that it
is not alone in the repository and must preserve other edits.

Do not create separate user-visible Codex tasks for campaign subtasks. Native
subagents remain children of the current task. Use the current configured model
and reasoning defaults unless the owner explicitly requests an override.

## Run and report

Maintain one in-progress campaign step at a time. During long tests, host runs,
or subagent work, send a short progress update at least once per minute. Wait on
running work instead of declaring it blocked.

When a command needs network access, an external host, or a write outside the
workspace, use Codex's scoped approval flow. Approval changes access, not the
campaign gate: the resulting artifact still needs the same evidence and fresh
verifier.

Return the report required by `WORKFLOW.md`. For each stopped step, distinguish
`blocked_on_owner`, `blocked_on_host`, and `failed`; never fold these into a
successful gate.
