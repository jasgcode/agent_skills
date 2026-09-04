# Project context: embody

Workspace root: `/Users/johnny/embody`

This repository is `xembodiment`, a benchmark for whether a fixed model plus
agent harness can improve a persistent robot controller across morphologies by
editing code, memory, and instructions between attempts. No weights are
trained. The owner is the sole author; work is implemented and delivered, not
assigned back.

Read before work, in this order:

1. `docs/research/README.md` and the two notes it indexes. They state the
   reframed question and the literature position.
2. `docs/superpowers/plans/2026-09-03-sharpen-experiments.md`. This is the
   active experiment plan; its hypotheses R1 to R5, arms, and stages are the
   contract.
3. `AGENT_REPO_SETUP.md` §6 (isolation) and §11 (acceptance gate) when
   touching the loop or evaluators.

Toolchain and gates:

- Python is `uv` only. `make verify` runs lint, mypy, tests, and schema
  staleness. Five tests under `tests/isolation/test_local_backend.py` fail on
  macOS because of rlimits in `preexec_fn`; treat that as the known baseline,
  not a regression.
- The AnyBody simulator lane is Linux plus CUDA only, driven by `pixi` from
  `integrations/anybody/`. Nothing in that lane runs on the Mac. Simulator
  runs happen on a separate host; a workflow must prove `pixi run doctor`
  passes there before launching anything that needs the simulator.
- The only real harness adapter is Prime Agent. Claude Code, Codex, Hermes,
  and OpenClaw adapters are stubs that raise. Do not plan work that needs a
  second adapter.
- Model endpoints come from `.env` (`MODEL_BASE_URL`, `MODEL_API_KEY`) and
  Prime Agent's custom provider registry. Never commit a populated `.env` and
  never print credential values.

Repository invariants:

- Hidden and downstream evaluation stay sealed. Nothing in the adaptation
  loop may read hidden metrics, hidden seeds, or the private bundle. Any
  change to `evaluator/public.py`, `evaluator/private.py`, or
  `recursion/loop.py` must keep the existing sealing tests green.
- Selection of a state for hidden evaluation uses visible validation only.
- Every attempt outcome is recorded, including no-op, invalid, and
  infrastructure failure. Never drop failures from a summary.
- Regenerate `schemas/*.json` with `make schemas` after changing any Pydantic
  config model.
- Results under `integrations/anybody/results/` are data. Do not delete or
  rewrite them. New runs get new run ids.
- Do not commit unless the owner asks. The working tree may carry uncommitted
  work; inspect `git status` before acting and preserve it.

Available workflows:

- `campaign`: execute the 2026-09-03 plan end to end. It runs the
  signs-of-life probes and positive control first, in Mode 1, then the
  tooling, the three-arm pilot, the persistence factorial, and the
  confirmatory run in Mode 2, and writes an evidence-checked note at each
  stage gate. Heavy changes to the codebase are
  authorized; the owner has said so explicitly.

Invoke locally from the repository root with `$workflows run campaign` in
Codex or `/workflows run campaign` in Cursor. Optional campaign inputs may be
written in prose or as `startAt`, `stopAt`, `host`, `modelId`, `date`, and
`commit`.
