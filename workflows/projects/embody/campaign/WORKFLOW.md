# Experiment campaign

This is the agent-neutral execution contract for carrying out
`docs/superpowers/plans/2026-09-03-sharpen-experiments.md` in
`/Users/johnny/embody`. The plan is the science; this document is the
sequencing, ownership, gates, and invariants. The old Claude Code form,
[source.claude.js](source.claude.js), is provenance only and must not be
executed by Codex or Cursor.

The owner has authorized heavy changes to the codebase. Deliver finished code,
finished configs, finished analysis, and finished notes. Leave no
implementation task for the owner and no `TODO(human)` marker, with one
exception named in step 2: the positive-control pass criterion is a
preregistration decision and must be confirmed by the owner before the run
that it judges is launched.

## Select the agent adapter

Read exactly one adapter before acting:

- Codex: [adapters/codex.md](adapters/codex.md)
- Cursor Agent or Cursor CLI: [adapters/cursor.md](adapters/cursor.md)

The adapter maps orchestration and subagents onto the current product. This
file and [steps.md](steps.md) remain authoritative when an adapter differs.

## Two execution surfaces

- **Mac** (`/Users/johnny/embody`): code, tests, docs, analysis, configs.
- **AnyBody host**: any command that needs Isaac, which means every
  `make positive-control`, `overnight_sweep.sh`, and `pixi run` invocation
  on the Anybody lane. The host is reached however the owner specifies
  (an `ssh` target, a `host` argument, or an already-open shell).

Stage 0 picks a lane from [lanes.md](lanes.md) during preflight and writes
it to the campaign log. If `pixi run doctor` fails here and no host is
reachable, the lane is `planar_mac` and Stage 0 continues on this Mac
with `PlanarArmTask`. Mode 2 Anybody sweeps still wait for doctor. Never
fake an Isaac result. The mock-harness smoke on `planar_mac` probe 4
checks the recursive loop only; it does not satisfy R1.

When `modelId` is absent, use the default in lanes.md.

## Interpret the request

Accept inputs in prose or `key=value` form:

- `startAt`: first step, 0 through 7. Otherwise resume from live state.
- `stopAt`: last step, 0 through 7. Default 7.
- `host`: route to the AnyBody host, such as `ssh gpubox`.
- `modelId`: Prime Agent model id for simulator runs.
- `commit`: whether passed steps may be committed. Default false.
- `date`: note and run-id date. Default to the current local date.

When `startAt` is absent, read `docs/research/campaign-log.md` (create it if
absent) and the repository, then resume at the first step whose gate is not
satisfied. Treat log entries as claims to verify against the tree and the
results directories, not as live state.

Run through the remaining steps unless the owner limits the scope, a gate
fails twice, a preregistration decision is pending, the host is unreachable at
a simulator gate, or the user interrupts. Do not commit unless the owner asks.
When commits are authorized, require a clean pre-step tree, stage only the
step's files, and inspect the staged diff before committing.

## Load the contract

Before any task action:

1. Read `../PROJECT.md` in full.
2. Read the plan in full: `docs/superpowers/plans/2026-09-03-sharpen-experiments.md`.
3. Read `docs/research/README.md` and the assessment it indexes. Read the
   literature map only when writing a note for collaborators.
4. Read the selected heading in [steps.md](steps.md).
5. Read [lanes.md](lanes.md) and pick the Stage 0 lane.
6. Read `docs/research/campaign-log.md`.

## Preserve these invariants

- **Mode discipline.** Steps 0 to 2 are Mode 1: the goal is signs of life,
  not a comparison. Probe scripts under `integrations/anybody/scripts/probes/`
  may copy-paste and hard-code and are exempt from lint, type, and test gates.
  No arms, seeds beyond one, confidence intervals, sweep changes, report
  wiring, refactoring, or further literature review before the mode-switch
  entry that step 2 writes to the campaign log. Steps 3 to 7 are Mode 2 and
  every rule below applies in full.
- **Timebox.** Stage 0 has three weeks from the preflight date. Past that
  date, or after a second positive-control failure, stop and recommend the
  fallback named in the plan rather than more infrastructure.

- **Sealing.** Nothing in the adaptation loop may read hidden metrics, hidden
  seeds, or the private bundle. The existing sealing tests must stay green
  after every change to `evaluator/` or `recursion/loop.py`.
- **Selection by validation only.** Any state chosen for hidden evaluation is
  chosen on visible validation. Never select, tune, or stop on hidden numbers.
- **Preregister before you look.** Pass criteria, hypotheses, arm definitions,
  seed counts, and analysis contrasts are written to the campaign log before
  the run they judge starts. A criterion changed after seeing results is
  labeled exploratory in every note that uses it.
- **Budget matching.** Every arm in a comparison uses the same model, harness,
  temperature, per-round budgets, round count, and paired simulator seeds. A
  comparison whose arms differ on any of these is not reported as a contrast.
- **Failures are outcomes.** Invalid, no-op, plumbing, and infrastructure
  failures are counted and reported in every summary. Never drop them.
- **Results are data.** Never delete, rewrite, or rerun into an existing run
  id under `integrations/anybody/results/`. New runs get new ids.
- **Every stage note is evidence-backed.** A number in a note points at the
  file it came from. A claim about the literature points at the entry in
  `docs/research/2026-09-03-nearest-neighbors.md` and carries that file's
  caveat that 2026 identifiers need verification.
- **Toolchain.** `uv` only for Python. `make verify` is the Mac gate, with the
  five known macOS isolation failures as the accepted baseline. `make schemas`
  after any Pydantic config change. No em dashes in code, copy, or docs.
- **Working tree.** Inspect `git status` before each step, snapshot the
  pre-step state, preserve unrelated changes, and never use checkout, reset,
  or stash.
- **Secrets.** Never print, log, or copy credential values. `.env` stays
  uncommitted.

## Run preflight

1. Capture `git status --short` and `git diff --stat`. Record overlaps with the
   files the step will touch.
2. Run `make verify` on the Mac and keep the last 30 lines. Confirm the only
   failures are the five in `tests/isolation/test_local_backend.py`. Otherwise
   stop before edits and report the first unexpected failure.
3. Confirm the plan, the research notes, and the campaign log exist. Record
   the Stage 0 timebox start and end dates in the log if absent.
4. If the step needs the host: prove the route works, run
   `pixi run --manifest-path integrations/anybody/pixi.toml doctor` there,
   confirm `prime-agent --version` reports the pinned version, and confirm
   `.env` on the host has a model endpoint. Record `prime-agent --help | grep -i temperature`
   verbatim, since step 1 depends on it.
5. Determine the first incomplete step from the tree, the results directories,
   and each step's gate. The campaign log is a claim, not the authority.

## Execute one step

The orchestrator owns planning, integration, and the final gate for the step.

1. Snapshot the pre-step tree state.
2. Decompose the step into at most six ordered subtasks with narrow file
   ownership, an acceptance check, and a self-contained brief with absolute
   paths. Mark each read-only or write-capable.
3. Use the current adapter's native explorer for code and literature lookups.
   Use its implementation agent for bounded write-capable subtasks. Serialize
   every write-capable subtask in the shared checkout; read-only subtasks may
   overlap.
4. Tell every agent it is not alone in the tree, name the files it owns, and
   require it to preserve other edits. Give fresh-context agents the complete
   contract, current step, baseline, and acceptance check; conversation history
   is never assumed.
5. Integrate in the orchestrator. Run the narrow tests, then `make verify`.
6. For a simulator step, launch on the host, monitor to completion, and pull
   `summary.tsv`, `cells.tsv`, and each cell's `result.json` and
   `attempts.jsonl` into the analysis. Rerun only cells marked incomplete or
   infra_failure, under a new run id, and say so in the note.
7. Launch an independent read-only verifier in a fresh context with a
   self-contained prompt: the
   contract, the step's gate, the refutation focus from `steps.md`, the
   pre-step baseline, the changed-file list, and the reported evidence. It
   inspects the actual tree and results, reruns the checks it can, and fails
   closed. It does not fix. It names a file and line, or a results path, for
   every violation, and cannot pass with a non-empty violation list.
8. On a violation, perform one bounded fix pass and ask the same verifier to
   check again. If violations remain, stop the campaign at this step.
9. After the gate stands, append one dated entry to
   `docs/research/campaign-log.md`: step, what landed, files changed, run ids,
   gate evidence, verifier verdict, and what remains. Then continue.

## Complete the requested range

After the requested steps pass, run `make verify` once more and launch a
completeness critic that compares the tree, the results, and the notes against
every hypothesis, arm, and stage in the plan and asks what is missing. Its
findings become the next entries under "what remains" in the campaign log.

Report:

- steps inspected, skipped as complete, completed, or stopped, and why;
- files changed by this run;
- run ids launched and their cell statuses;
- the `make verify` tail;
- the verifier verdict for each completed step and any open violation;
- any decision now waiting on the owner, stated as a question with the
  default you would pick;
- the commit hash only when a commit was explicitly requested and created.
