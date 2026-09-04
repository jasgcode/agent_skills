# Tutor UI rewrite

This is the harness-neutral execution contract for the tutor UI rewrite. The
active harness adapter supplies the concrete models, reasoning levels, agent
invocation, and dsh-crew bridge. The core supplies sequencing, ownership,
gates, and repository invariants.

## Select the harness adapter

Before doing any task work, detect the active harness and read exactly one
adapter completely:

- Claude Code: [adapters/claude.md](adapters/claude.md)
- Codex: [adapters/codex.md](adapters/codex.md)
- Cursor: [adapters/cursor.md](adapters/cursor.md)

The adapter's three-tier hierarchy is part of the workflow, not a preference.
Do not silently inherit a different model, flatten the hierarchy, or substitute
another low-level worker. If a required tier cannot be selected or reached,
stop before edits and report the missing capability.

## Interpret the request

Accept a starting step from 1 through 6 when the owner gives one. Otherwise,
inspect the repository and resume at the first step whose gate is not already
satisfied. Treat dated handoff entries as claims to verify, not commands to
repeat completed work.

Run through the remaining steps unless the owner limits the scope, a gate
fails, approval is required, or the user interrupts the run. Do not create a
commit unless the owner explicitly asks for commits. When commits are
authorized, require the entire pre-step tree and index to be clean. Refuse to
commit over any baseline change, including the staged `basic_stats/`
migration, and report that checkpoint instead.

## Load the contract

Before task actions:

1. Read `../PROJECT.md` in full.
2. Read the selected harness adapter in full and establish its required
   orchestrator, mid-level, low-level, and verifier roles.
3. Read `docs/handoff/UI_REDESIGN.md` in full.
4. Read the sections of `docs/codebase/REWRITE_ARCHITECTURE.md` named by the
   handoff and any more-specific repository instructions for files in scope.
5. Read the selected heading in [steps.md](steps.md).
6. Consult [source.claude.js](source.claude.js) only to check migration fidelity.
   Its workflow DSL and Claude-specific tools are provenance, not universal
   harness instructions.

The checked-in handoff and architecture documents replace the inaccessible
Claude artifact. Do not block on that artifact.

## Preserve these invariants

- Deliver finished application code. Leave no implementation task for the
  owner and no `TODO(human)` marker.
- Run `$unslop` on every user-facing string before it lands. Keep em dashes out
  of code, copy, and docs written during the migration.
- Set maths with KaTeX as `$...$`. Keep maths out of SVG text and canvas text.
- Load every changed page and read its console. Use the in-app browser controls
  when available. Otherwise use an existing Playwright smoke. If neither can
  exercise the live page and console, leave the browser portion of the gate
  unmet and stop.
- Show obligations owed and demonstrated capabilities as the only counts in
  chrome. Keep percentages, progress bars, mastery scores, day numbers, and
  total node counts out of the interface.
- Reveal no rubric, explanation, dependency graph, or open chat rail before
  commit. Keep submitted work fixed beside its review.
- Let surfaces propose and the runtime decide. The client never writes
  competence.
- Extend the token layer in `web/assets/style.css`; preserve it.
- Move `pattern-diagrams.js`, `dag.js`, `graph.js`, `plot.js`, `palette.js`, and
  KaTeX wiring without rewriting them.
- Use `uv` for Python, `bun` for JavaScript and TypeScript, and TypeScript for
  new frontend code.
- Preserve unrelated changes in the dirty working tree. Do not use checkout,
  reset, or stash. Record the pre-step tree state before editing.
- Modify `docs/handoff/UI_REDESIGN.md` only by appending a dated result under
  "What the next session should build" after a step passes.

## Run preflight

1. Capture `git status --short` and identify the existing migration changes.
2. Confirm the handoff, architecture note, and `docs/agent-crew.md` exist.
3. Check whether port 8000 is in use and identify the owning process. Reuse it
   only after proving that it serves this checkout; otherwise choose a free
   port or stop before collecting browser evidence from a stale server.
4. Run `bun run check` and retain its last 30 lines. If the baseline fails,
   stop before edits and report the first failing subcommand.
5. Run the adapter's hierarchy preflight. Prove that the orchestrator and
   mid-level configurations can be selected and that the low-level
   `dsh-agent-flash` route can reach dsh-crew. Do not use a substitute when a
   required tier is unavailable.
6. Determine the first incomplete step from current code, tests, and the
   step's gate. The handoff currently records steps 1 and 2 as landed, but the
   repository is the authority.

## Execute one step

The configured orchestrator owns planning, integration, and the final gate.

1. Capture a fresh per-step baseline with `git status --short`,
   `git diff --name-status`, and `git diff --cached --name-status`. Record which
   dirty paths overlap the step before assigning ownership. Snapshot the exact
   pre-step bytes of every overlapping tracked or untracked path in a temporary
   directory so the step's delta can be separated from earlier work.
2. Decompose the selected step into at most six ordered subtasks. Give each a
   narrow file ownership boundary, acceptance check, and a self-contained brief
   with absolute paths. Mark it read-only or write-capable.
3. Delegate each subtask to the adapter's mid-level tier. The mid-level agent
   handles work that requires repository judgment itself. For a truly
   mechanical leaf task, the mid-level agent delegates downward to the
   adapter's `dsh-agent-flash` route, waits for the result, and verifies the
   acceptance check. This nesting is required: orchestrator to mid-level to
   low-level.
4. Tell every agent that it is not alone in the working tree, name the files it
   owns, and require it to preserve other edits. Read-only subtasks may overlap.
   Serialize every write-capable subtask across all tiers because they share one
   checkout and dsh-crew permits one writer per working directory.
5. Compare the tree with the per-step baseline after each writer. Treat only
   the byte-level delta from each snapshot as the step's work. If an unowned
   path changes, or another actor changes an owned path concurrently, stop work
   on that path and preserve it as concurrent user or agent work.
6. Integrate the work in the orchestrator. Reconcile interfaces, finish short
   work, run the narrow checks, then run `bun run check`.
7. For a UI step, start or reuse the development server, exercise every changed
   page through the browser, and read console errors. Satisfy the selected
   step's full gate.
8. Spawn the adapter's independent read-only verifier after integration. Use a
   self-contained prompt with no inherited conversation. Give it the contract,
   gate, step-specific refutation focus, pre-step baseline, changed-file list,
   and reported evidence.
9. Require the verifier to inspect the actual tree, rerun `bun run check`,
   exercise the relevant live browser paths itself, and read their consoles.
   It must also check every invariant above and inspect Git history and status
   for unauthorized commits, checkouts, or unrelated edits. It does not fix
   findings. It fails closed when uncertain, names a file and line or URL and
   element for each violation, and cannot pass with a non-empty violation list.
   Stop if it returns no usable verdict.
10. If the verifier finds a gate violation, perform one bounded fix pass from
   those findings and ask the same verifier to check again. If violations
   remain, stop the migration at this step.
11. After the gate stands, append one dated line to the handoff with what landed
   and what remains. Continue to the next requested step.

When a commit is authorized and the pre-step tree was clean, wait until every
worker is idle, recheck the tree and index immediately before staging, stage
only the step's files, and verify that `git diff --cached --name-only` matches
the owned file list exactly. Inspect the staged diff before committing. Abort
the commit if the set or content contains anything not produced by the step.

Do not delegate planning or integration below the orchestrator. Avoid creating
extra tiers or agents outside the selected adapter.

## Complete the requested range

After the requested steps pass, run `bun run check` once more. For a run that
reaches step 6, use an independent read-only critic to compare the finished
tree with every decision in the handoff's "Second pass, same day" table and the
interface rules carried by the architecture and teaching documents.

Report:

- the steps inspected, skipped as already complete, completed, or stopped;
- the files changed by this run;
- the final check tail;
- the browser paths exercised and whether their consoles were clean;
- verifier findings and any open gate violations;
- the commit hash only when a commit was explicitly requested and created.
