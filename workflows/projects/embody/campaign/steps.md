# Campaign steps and gates

Read only the heading for the current step. Each step names its surface (Mac,
host, or both), its work, its gate, and what a verifier should try to refute.
Hypotheses R1 to R5 and the Stage 0 probe table are defined in the plan.

Steps 0 to 2 are Mode 1: make it work, move fast, copy-paste in probe scripts,
no arms, no CIs, no tooling, no further literature review. Steps 3 to 7 are
Mode 2 and do not start until the campaign log carries the mode-switch entry
that step 2 writes.

## Step 0: Preflight and campaign log

Surface: Mac, host if reachable.

Run the preflight in `WORKFLOW.md`. Create `docs/research/campaign-log.md` if
absent with a header explaining it is append-only and dated, and a line
recording the Stage 0 timebox start date and its end date three weeks later.
Record the baseline `make verify` tail, the host doctor output or the fact the
host was unreachable, the Prime Agent version, and the verbatim result of the
temperature flag check.

Gate: the log exists with a dated preflight entry and the timebox dates; the
verify baseline shows only the five known macOS failures.

Refute by finding an unexpected test failure, a missing plan or research note,
or a log entry that claims host reachability without doctor output.

## Step 1: Signs-of-life probes (Mode 1)

Surface: host for every probe except writing the controller; Mac for the docs.

Probe scripts go under `integrations/anybody/scripts/probes/` and are exempt
from the repo's lint, type, and test gates. Each probe ends with one dated
entry in the campaign log carrying its number and the decision it implies.
Run them in this order:

1. **IK ceiling (plan row 5).** Inspect `integrations/anybody/scripts/anybody.sh`
   `ik-reach`. Run it on every visible-train, visible-validation, and hidden
   embodiment in `configs/benchmarks/anybody.yaml`, extending it minimally if
   it handles one embodiment. Record mean reward and success rate per split
   next to the hold-still floor of about -52.9 (validation) and -193.4
   (hidden). Decision: if IK is near its own visible ceiling on the hidden
   embodiment, note that the reach hidden split cannot carry a transfer claim
   and that Stage 1 must use the composition split.
2. **Observation dump (plan row 1).** Reset one visible embodiment, dump a
   single observation dict with shapes and values, and map every column of
   `robo_link: [batch, 22, 48]` and the other fields to their meaning in the
   pinned AnyBody source. Write the table into
   `harness_state_template/controller/README.md` and into the interface
   contract in `recursion/evidence.py`, describing columns and frames, never
   robots. Decision: state in the log whether goal-relative link or
   end-effector positions are present. If they are not, stop and report the
   two options from the plan: expose them in the observation adapter, or move
   to the planar-arm fallback. Do not run any agent until the owner chooses.
3. **Hand-written oracle controller (plan row 3).** Write
   `controller/policy.py` by hand, with a chat model if useful, from the
   documented observation only. Add
   `harness_state_template/controller/fixture_observation.json` from the dump
   and `harness_state_template/controller/validate.py` that runs `act` on it
   and checks shape, finiteness, bounds, and zeros under `act_mask`. Run the
   controller through `pixi run direct-control` on one visible embodiment,
   then on all splits. Time-box to two hours of iteration. Save the best
   version under `docs/research/reference_controllers/` with its rewards.
   Decision: if it cannot beat hold-still, the interface is the blocker; stop
   and report. If it can, its reward is the agent's ceiling.
4. **Plumbing check (plan row 4).** With the strongest reachable model, run one
   round of `anybody_code_one_shot` at temperature 0.7 through Prime Agent.
   Decision: if the harness does not return a final response, inspect
   `harness/round-0/stderr.log`, fix the pairing, and rerun once under a new
   run id. Record the attempt status either way.

Gate: four dated log entries, each with a number and a decision; the
controller README documents every column of `robo_link`; `validate.py`
passes on the hand-written controller; the decision after probe 2 is recorded
and, if it required the owner, the owner's choice is recorded before probe 3.

Refute by finding a probe entry without a number, an undocumented observation
column, a hand-written controller whose reward was not measured on the hidden
split, or an agent run launched before the probe 2 decision was logged.

## Step 2: Stage 0 positive control (R1) and the mode switch

Surface: host.

Before launching, confirm the pass criterion with the owner. Present the
constants in `integrations/anybody/scripts/positive_control_check.py`, the
alternatives in its TODO, and the hand-written controller's reward as context,
propose one, and record the owner's choice in the campaign log as
preregistered. If the owner is unavailable, stop here and report the proposal.

Then:

```
XEMB_MODEL_ID=<model> XEMB_TEMPERATURE=0.7 make positive-control
```

On PASS, record the run id, the best validation reward against the floor and
both ceilings (IK and hand-written), the success rate, and the attempt status
counts. Then append the mode-switch entry: "Stage 0 passed on <date>; the
project is now in Mode 2." On FAIL, classify plumbing versus non-improving
controllers as the plan describes, make one bounded fix, and rerun once under
a new id. A second FAIL, or the timebox end date, stops the campaign with a
note that names the blocker, the evidence, and the fallback recommendation
(observation adapter change or planar arm).

Gate: a PASS verdict from the preregistered criterion on a run whose
`manifest.json` is complete, and the mode-switch entry in the log.

Refute by finding a criterion edited after the run, a verdict computed on
hidden metrics, a run with an incomplete manifest, a rerun that reused an
existing run id, or Mode 2 work (arms, sweep changes, report wiring) present
in the tree before the mode-switch entry.

## Step 3: Tooling for the loop that now exists (Mode 2)

Surface: Mac.

Only after step 2. In this order:

1. **Forward temperature.** If the preflight found a Prime Agent temperature
   flag, pass `model.generation.temperature` through
   `PrimeAgentAdapter._command`. If not, set it on the custom provider registry
   entry the adapter resolves and document that in `docs/adding-a-harness.md`.
   Add a test that the prepared command or registry carries the configured
   value. Record which path was taken in the campaign log.
2. **Teach the sweep about arms.** Extend
   `integrations/anybody/scripts/overnight_sweep.sh` with
   `XEMB_SWEEP_KIND=arms` taking `XEMB_ARMS` as a space-separated list of
   experiment preset names (default
   `anybody_code_resample anybody_code_retry_recent anybody_code_recursive`),
   deriving the condition from each preset, and passing
   `model.generation.temperature=${XEMB_TEMPERATURE:-0.7}` to every cell. Keep
   `code` and `interactive` working. The dry-run plan lists every cell with
   preset, condition, seed, rounds, and temperature.
3. **Make `validate.py` read-only** under every edit budget in
   `configs/edit_budgets/` and name it in `prompts/system/solve.md` as the
   required local check before finishing.
4. **Wire the analysis.** `xembodiment report` includes, per comparison: hidden
   mean reward per arm with a hierarchical bootstrap CI, learning-curve area,
   forgetting (mean and worst) from `analysis/forgetting.py`, attempt status
   counts, and tokens per accepted proposal. Add `--contrast ARM_A ARM_B` for
   the paired difference with CI. Plots go next to `report.md`.
5. `make schemas` if any config model changed, then `make verify`.

Gate: `make verify` passes at baseline; new unit tests cover the temperature
path and the report contrast; `XEMB_SWEEP_DRY_RUN=1 XEMB_SWEEP_KIND=arms`
prints nine cells with a temperature column.

Refute by finding a `validate.py` the agent could edit, a cell in the dry-run
plan without a temperature, an arm whose budget overrides differ from the
others, or a report that silently omits failed attempts.

## Step 4: Stage 1 three-arm pilot (R2)

Surface: host for the sweep, Mac for analysis and the note.

Preregister in the campaign log: the three arms, three optimizer seeds, eight
rounds, temperature 0.7, the per-round budgets, the hidden split in use
(reach extrapolation, or composition if probe 1 said reach is at ceiling), and
the primary contrast (persistent-both minus resample on final hidden mean
reward, paired by simulator seed, hierarchical bootstrap CI). Then launch:

```
XEMB_SWEEP_NAME=stage1-pilot-<date> XEMB_SWEEP_KIND=arms XEMB_MODEL_ID=<model> \
  XEMB_OPTIMIZER_SEEDS="0 1 2" make overnight-sweep
```

Monitor to completion. Rerun incomplete or infra_failure cells under the same
sweep name, which the script resumes. Aggregate with `xembodiment aggregate`
and `xembodiment report --contrast anybody_code_recursive anybody_code_resample`.
Also report retry minus resample, since that isolates the value of feedback
alone. Place every arm's number between the hold-still floor and the IK and
hand-written ceilings from step 1.

Write `docs/research/<date>-stage1-pilot.md` for collaborators: question,
arms, budgets, floor and ceilings, the contrast with CI, learning curves,
forgetting, attempt status table per arm, tokens per accepted proposal, and
the honest interpretation, including "no difference" if that is the result.
Every number cites its results path.

Gate: nine cells with status `ok`; the report and note exist; the primary
contrast is reported with a CI; the verifier reproduces the headline number
from the results files.

Refute by finding a cell whose budget or temperature differs from the others,
a number in the note that does not match its cited file, a contrast computed
without pairing, or a conclusion that hidden metrics informed any selection.

## Step 5: Stage 2 persistence factorial (R3, R4, R5)

Surface: Mac for code, host for the sweep.

Implement single-component persistence in `recursion/loop.py`:

- Add `experiment.persist` with values `both`, `controller`, `agent`, and
  `none`. `_start_state` copies the incumbent subtree named by `persist` over
  a fresh template and resets the rest. `both` is current behavior; `none`
  is retry-only.
- Presets: `anybody_code_persist_controller`, `anybody_code_persist_memory`,
  and `anybody_code_recursive_full` (history window `full`). Regenerate
  schemas.
- Tests: for each `persist` value, after an accepted round the next start
  state's reset subtree is byte-identical to the template and the persisted
  subtree is byte-identical to the accepted proposal; the state manifest
  records agent and controller hashes independently.

Preregister the six arms, five seeds, and the contrasts for R3 (persist
controller vs persist memory), R4 (forgetting with memory on vs off), and R5
(recent-3 vs full history). Launch with `XEMB_ARMS` listing all six presets
and `XEMB_OPTIMIZER_SEEDS="0 1 2 3 4"`. Analyze and write
`docs/research/<date>-stage2-factorial.md`.

Gate: `make verify` passes; thirty cells `ok`; the note reports R3, R4, and
R5 each with a CI and an attempt status table.

Refute by finding a reset subtree that carries bytes from the incumbent, an
arm whose feedback window differs from its preregistration, or a forgetting
number computed on hidden rather than visible-train embodiments.

## Step 6: Stage 3 task hardening and confirmatory run

Surface: Mac for code, host for the sweep.

- Expand `configs/benchmarks/anybody.yaml` to at least three `extrapolation`
  and three `composition` hidden embodiments drawn from the pinned AnyBody
  version, keeping visible splits unchanged. Record the chosen ids and the
  reason in the campaign log before any run.
- Add `push` to `tasks` and confirm `direct_control.py` scores it; add a
  fixture and validator case for push observations.
- Write `docs/research/<date>-preregistration.md` with the confirmatory
  hypotheses, arms, ten optimizer seeds, contrasts, multiple-testing
  correction, and stopping rules. Do not launch until it is written.
- Launch the confirmatory sweep, analyze, and write
  `docs/research/<date>-confirmatory.md`.

Gate: benchmark config validates; push runs in the simulator smoke; the
preregistration note predates the sweep's first run id in the campaign log;
sixty cells `ok`; the confirmatory note reports every preregistered contrast
and nothing selected post hoc as confirmatory.

Refute by finding a hidden embodiment that also appears in a visible split, a
preregistration entry dated after a run started, or an exploratory finding
presented as confirmatory.

## Step 7: Completeness and writeup

Surface: Mac.

Run a completeness critic over the plan, the campaign log, the notes, and the
results: which hypotheses lack a CI, which arms lack failure tables, which
literature claims lack a verified identifier, which plan items were skipped.
Fix what can be fixed from existing data. Update `docs/research/README.md` to
index every note, and update the top-level README's quickstart if commands
changed.

Gate: `make verify` passes; every note is indexed; the critic's open items are
listed under "what remains" in the campaign log rather than silently dropped.

Refute by finding a note absent from the index, a hypothesis with no reported
result, or a critic finding that was neither fixed nor logged.
