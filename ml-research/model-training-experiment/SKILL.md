---
name: model-training-experiment
description: Design, implement, and evaluate a bounded change to model architecture or training behavior. Use for attention, normalization, MLP, loss, optimizer, data-flow, or training-loop experiments.
---

# Model Training Experiment

Isolate one meaningful change, compare it against a fixed baseline, and promote it only when the evidence supports the intended regime.

## Scope the Experiment

1. State the hypothesis and expected mechanism.
2. Name the baseline implementation and metric.
3. Define the single primary axis being changed.
4. Choose the smallest model, dataset slice, or step budget that can discriminate the hypothesis.
5. Set success, failure, and stopping criteria before running.

Separate architectural changes from optimizer, data, initialization, and infrastructure changes unless the interaction is the experiment itself.

## Implement

- Follow the repository's existing variant or configuration pattern.
- Keep the baseline available and unchanged for comparison.
- Make the code and resolved-config difference easy to inspect.
- Preserve parameter naming, checkpoint compatibility, and initialization behavior unless the hypothesis requires changing them.
- Add assertions or validation for assumptions about shapes, masks, dtypes, sharding, and numerical ranges.
- Avoid compatibility layers or abstraction work that the experiment does not need.

## Validate Cheaply

Before a training comparison:

- run shape and dtype checks;
- compare forward values against a reference when one exists;
- check gradients and finite values;
- test initialization and checkpoint behavior;
- run a short overfit or smoke test;
- verify the intended code path is actually selected.

## Compare

Keep source version, data, seeds, batch construction, hardware, precision, evaluation, and measurement windows compatible. Record intentional differences.

Report training stability, primary quality metric, throughput or cost, memory, and any expected mechanism-specific metrics. Use repeats when variance could alter the decision.

## Decide

- Keep the variant isolated when evidence is preliminary or regime-specific.
- Refine the hypothesis when results are ambiguous.
- Reject it when the declared comparison fails and no measurement flaw explains the result.
- Promote a winner into the canonical path only when authorized, with tests, documentation, configuration migration, and a clear fallback or rollback story.

Do not delete old variants or invalidate checkpoints without explicit authority.

## Result Record

Capture the hypothesis, exact diff, experiment identities, comparison table, interpretation, decision, limitations, and next experiment. For multi-session work, use `run-research` when available.
