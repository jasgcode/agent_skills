# Stage 0 lanes

Every campaign run picks one Stage 0 lane during preflight and writes it to
`docs/research/campaign-log.md`. Later steps read that line. Mode 2 AnyBody
sweeps still need the Isaac lane; they wait, they do not send the owner a
questionnaire.

## Pick the lane

1. If `pixi run --manifest-path integrations/anybody/pixi.toml doctor` exits 0
   on this machine, the lane is `anybody`.
2. Else if `host` is set and `pixi run doctor` exits 0 there, the lane is
   `anybody` on that host.
3. Else the lane is `planar_mac`. Record the doctor failure or missing `pixi`
   in the log. Continue Stage 0 on this Mac.

`planar_mac` is the plan's make-it-work fallback: Isaac-free planar arm under
`integrations/anybody/tasks/`, plus the mock loop when Prime Agent is absent.
It is not a substitute for Mode 2 AnyBody numbers.

## Resolve the model id

Use the first defined value:

1. The `modelId` / `XEMB_MODEL_ID` argument.
2. The `XEMB_MODEL_ID` already in the process environment.
3. `thinkingmachines/inkling`, the id on the 2026-08-14 overnight sweep.

Do not ask the owner. Do not print API keys or `.env` values. Prime Agent
reads `MODEL_BASE_URL` and `MODEL_API_KEY` from the machine's `.env`.

## `anybody` lane

Steps 1 and 2 in `steps.md` run as written, on the machine where doctor
passed. Probe 2: if live Cartesian link or EE positions are absent, take the
plan's next cheapest move that unblocks Stage 0 (expose them in the
observation adapter, or switch this run to `planar_mac`) and log the choice.
Do not wait for a second owner decision.

## `planar_mac` lane

Surface: this Mac. Isaac, `pixi`, and `prime-agent` may all be missing.

### Step 1 probes, in order

1. **Ceiling (plan row 5 analogue).** Hold-still vs a closed-form IK or
   Jacobian controller on `PlanarArmTask` for train, validation, and hidden
   embodiment specs used by the mock splits. Write mean reward and success
   rate per split under `integrations/anybody/scripts/probes/out/`.
2. **Observation dump (plan row 1 analogue).** Reset one visible embodiment,
   dump `build_observation(...)` shapes and values, and table every field
   (including the 48-wide `robo_link` padding and which columns are live).
   Goal-relative target xy lives in `robo_goal`. Joint angles and link
   lengths live in `robo_link[:, :6]`. Live EE is recoverable by
   `planar_end_effector`. Log that decision. Continue to probe 3.
3. **Hand-written controller (plan row 3).** Write `act` from that dump only.
   `validate.py` must pass. Run it on `PlanarArmTask` for every split, two-hour
   timebox. Save the best under `docs/research/reference_controllers/` with
   rewards. If it cannot beat hold-still, the interface is the blocker.
4. **Loop plumbing (plan row 4 analogue).** If `prime-agent` is on PATH and a
   model endpoint exists, run one round of `anybody_code_one_shot` at
   temperature 0.7 with the resolved model id. If either is missing, run
   `make smoke` (mock harness, mock benchmark) under a new run id and log
   that this checks the recursive loop, not Prime Agent tool-calling. Prime
   Agent pairing stays an open item until that binary and a `.env` exist.

Same gate shape as `steps.md` step 1: four numbered dated log entries, each
with a decision.

### Step 2

The pass criterion is already preregistered in the campaign log
(`REQUIRE_NONZERO_SUCCESS`, 20% reward margin, plumbing cap 0.5). Do not
re-ask. Launch with the resolved model id when Prime Agent can run. When it
cannot, the mock-harness smoke is evidence about the loop only; do not write
the Mode 2 switch until a run that used a real model through Prime Agent
meets the preregistered criterion.

## Mode 2 (steps 4 to 6)

Anybody Isaac lane only. If doctor is still failing, finish every Mac-only
step (including step 3 tooling), then leave steps 4 to 6 open in "what
remains" with the exact doctor command. Resume them when doctor passes.
