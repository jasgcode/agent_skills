---
name: run-research
description: Run a reproducible, multi-session technical investigation with explicit hypotheses, experiments, evidence, and decisions. Use when work will span several experiments, agents, or handoffs.
---

# Run Research

Turn an open-ended question into a durable sequence of falsifiable experiments. Use the lightest process that preserves reproducibility and handoff quality.

## Start

1. Define the question, success metrics, constraints, budget, and stopping conditions.
2. Establish the current baseline and the exact evidence supporting it.
3. Search prior work before launching expensive experiments. Use `background-research` when available and relevant.
4. Create a ranked hypothesis queue. Each hypothesis should predict an observable result and name the smallest discriminating experiment.
5. Choose the project's existing research record, or create a user-approved logbook when the work needs one. Use `task-logbook` when available.

Do not create issues, branches, remote jobs, or external reports merely because this skill is active. Those actions follow the user's request and project policy.

## Experiment Contract

Before each run, record:

- hypothesis and predicted outcome;
- baseline and comparison metric;
- exact source version and dirty-state status;
- command, resolved configuration, inputs, seed, environment, and hardware;
- output, checkpoint, log, and tracker identities;
- resource or time budget;
- criteria for success, failure, and early termination.

If a field does not apply, omit it. Label inferred values.

## Research Loop

1. Forage for relevant prior evidence.
2. Select the highest-value uncertainty to reduce.
3. Design the smallest experiment that distinguishes plausible explanations.
4. Validate the setup on a cheap case before scaling.
5. Run and monitor within the authorized scope.
6. Compare against the declared baseline using compatible measurements.
7. Record raw evidence, negative results, anomalies, and uncertainty.
8. Decide to keep, reject, refine, or defer the hypothesis.
9. Update the queue and make the next decision explicit.

Change one meaningful axis at a time unless the experiment is intentionally factorial. Repeats should be sufficient to distinguish signal from noise for the metric in question.

## Evidence and Artifacts

Keep numeric results in the system best suited to them, such as W&B, a benchmark table, or a machine-readable artifact. Use `wandb-reporting` when W&B is part of the task. Keep conclusions and decisions in the durable narrative record.

Every headline result should identify the runs or artifacts behind it and state units, comparison conditions, repeat count, and uncertainty. Record negative searches and failed experiments so they are not unknowingly repeated.

## Handoffs

A useful handoff states the current question, strongest evidence, active hypothesis, exact running work, artifact locations, known hazards, next check, and decision that may require user input. Do not rely on conversational context alone for costly or long-lived work.

## Close

Finish with:

- answer to the original question;
- baseline versus best result;
- supported and rejected hypotheses;
- reproducible commands and artifact links;
- limitations and unresolved questions;
- recommended next action;
- any productionization, cleanup, or follow-up work that remains separately authorized.

Stop when the declared success or stopping condition is met, the remaining experiments are not worth their cost, or progress requires a decision outside the current authority.
