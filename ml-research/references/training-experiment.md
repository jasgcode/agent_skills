# Training experiment

Isolate one change to a model or its training, compare it against a fixed
baseline, and promote it only when the evidence holds in the regime you care
about. Covers attention, normalization, MLP, loss, optimizer, initialization,
data flow, and training-loop changes.

## Scope

1. State the hypothesis and the mechanism you expect.
2. Name the baseline implementation and metric.
3. Define the single primary axis being changed.
4. Choose the smallest model, data slice, or step budget that can discriminate the hypothesis.
5. Set success, failure, and stopping criteria before running.

Keep architecture changes separate from optimizer, data, initialization, and
infrastructure changes unless the interaction is the experiment.

## Implement

- Follow the repository's existing variant or configuration pattern.
- Leave the baseline available and unchanged.
- Make the code and resolved-config difference easy to inspect.
- Preserve parameter names, checkpoint compatibility, and initialization unless the hypothesis requires changing them.
- Assert assumptions about shapes, masks, dtypes, sharding, and numerical ranges.
- Skip compatibility layers and abstractions the experiment does not need.

## Validate cheaply

Before any training comparison:

- shape and dtype checks;
- forward values against a reference implementation when one exists;
- finite gradients, and gradients against a reference on small inputs;
- initialization statistics and checkpoint save/load round trip;
- a short overfit run on a tiny batch (loss should approach zero);
- proof the intended code path is actually selected (a log line, a counter, or a deliberate failure).

## Compare

Report training stability (loss curve, gradient norm, spikes), the primary quality
metric, throughput or cost, memory, and any metric specific to the mechanism.
Repeat across seeds when variance could change the decision.

## Decide

- Keep the variant isolated when evidence is preliminary or regime-specific.
- Refine the hypothesis when results are ambiguous.
- Reject it when the declared comparison fails and no measurement flaw explains the result.
- Promote a winner into the canonical path only with authorization, and with tests,
  documentation, configuration migration, and a rollback story.

Old variants and existing checkpoints stay until the user says otherwise.

## Result record

Hypothesis, exact diff, run identities, comparison table, interpretation,
decision, limitations, and next experiment.
