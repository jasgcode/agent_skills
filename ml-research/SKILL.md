---
name: ml-research
description: Runs ML research and training work so results are reproducible and resumable. Covers prior-work briefs, multi-session research programs, model and training-loop experiments, dataset integration, launching and monitoring expensive runs, profiling, accelerator kernels (Pallas, Triton), debugging training failures, numerical tests, logbooks, and experiment tracking. Use for any ML experiment, training run, benchmark, or research investigation.
---

# ML research

Turn an ML question into falsifiable experiments whose results someone else, or a
later session, can trust and resume. Use the lightest process that keeps runs
reproducible and handoffs safe.

## Route

Read the reference for the stage you are in, and only that one. Every stage
also follows the contract and rules below.

| Stage | Reach for it when | Read |
| --- | --- | --- |
| Forage | A design, decision, or experiment needs prior work, internal or external | [background-research.md](references/background-research.md) |
| Program | The work spans several experiments, sessions, agents, or handoffs | [research-program.md](references/research-program.md) |
| Training change | Changing architecture, loss, optimizer, initialization, data flow, or the training loop | [training-experiment.md](references/training-experiment.md) |
| Data | Adding or validating a dataset or data source | [datasets.md](references/datasets.md) |
| Expensive run | Launching, monitoring, resuming, recovering, or cleaning up a costly or long run | [expensive-runs.md](references/expensive-runs.md) |
| Speed | Slow steps, bottlenecks, input stalls, compile overhead, before-after timing | [profiling.md](references/profiling.md) |
| Kernel | Writing or tuning a custom accelerator kernel | [kernels.md](references/kernels.md) |
| Failure | Crashes, NaNs, divergence, hangs, flaky or wrong results | [debugging.md](references/debugging.md) |
| Proof | Writing tests for numerical or training code | [testing.md](references/testing.md) |
| Record | Keeping a logbook, logging to a tracker such as W&B, publishing results | [record-keeping.md](references/record-keeping.md) |

To order a hypothesis queue by risk, use the `research-derisk` skill. To decide
between quick prototyping and rigorous validation, use `research-two-modes`.

## Experiment contract

Before any run whose output will count as evidence, record:

- question, hypothesis, predicted outcome, and what would falsify it;
- baseline and primary metric, with units and aggregation;
- source revision and dirty-state status; runtime, container, and key dependency versions;
- exact command with secrets removed, resolved configuration, input and dataset revisions, and seeds;
- hardware type, device count, topology, sharding, and precision;
- job, tracker, output, and checkpoint identities, plus the lineage of any initialization checkpoint;
- time, compute, or cost budget, and success, failure, and early-stop criteria.

Omit fields that do not apply. Label inferred values as inferred. After
submitting, record the identities the system actually returned.

## Rules for every stage

- **One axis.** Change one meaningful axis per comparison unless the experiment is factorial on purpose.
- **Cheap first.** Validate on the smallest case that can fail (shape, dtype, and finite-value checks, a smoke run, overfitting a tiny batch) before spending real compute.
- **Compatible comparisons.** Hold source, data, seeds, batch construction, hardware, precision, evaluation, and measurement window fixed, and record any intentional difference. Repeat until noise cannot flip the decision, and report the uncertainty.
- **Cited numbers.** Every headline result names its runs or artifacts, units, comparison conditions, and repeat count.
- **Honest record.** Keep negative results and failed runs. Correct mistakes with a later entry instead of rewriting history. Label observation, inference, and decision separately.
- **Authority.** Launching remote or costly jobs, restarting shared infrastructure, deleting artifacts or checkpoints, raising capacity, posting externally, and promoting a variant into the canonical code path each need the user's authorization for that action. Activating this skill authorizes none of them.

## Handoff

When work outlives the session, leave: the current question, strongest evidence,
active hypothesis, exactly what is running (job and tracker IDs), artifact and
checkpoint locations, known hazards, the next check, and any decision waiting on
the user. Conversation history is not a handoff.

## Close

Finish with the answer to the original question, baseline versus best result,
supported and rejected hypotheses, reproducible commands and artifact links,
limitations, and the recommended next action. Stop when the success or stopping
condition is met, the remaining experiments are not worth their cost, or progress
needs a decision outside your authority.
