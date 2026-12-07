# Evaluation

The code that produces the number in the table. A bug here survives every training-side test.

## Eval is its own entry point

`evaluate(predict_fn, eval_set) -> EvalResult` is a pure function, separate from the training loop, runnable on any checkpoint (or a baseline) with no training state. In-loop eval calls the same function. Eval code that lives inside `train()` reads training-mode flags, the live data pipeline, or the current RNG, so the in-loop number and the final number disagree.

Smell: eval logic inlined in the training loop; a model left in train mode (dropout, batch-norm statistics) during eval; a final report that cannot be regenerated from a checkpoint.
Check: evaluate a checkpoint in a fresh process; the result equals the in-loop eval at that step.

## Eval sets are frozen and identified

An eval set's identity is a content hash of its materialized examples: ids, fields, the preprocessing and tokenizer version, and for generative evals the prompt template and sampling parameters. Every result carries that id. Changing the tokenizer, template, or filter makes a new eval set, and comparing numbers across eval-set ids is a reported caveat, not a comparison.

Smell: an eval set loaded by name from a mutable source (`split="test"` with no revision); a prompt template edited in place; temperature or max-tokens absent from the result record.
Check: change one preprocessing parameter; the eval set id changes.

## Predictions are the log, metrics are projections

Save per-example records (example id, prediction, target, score, and the generation for generative evals) under the run directory. Metrics are computed from saved records, never from in-memory predictions. A new metric, a bug fix in a metric, or a slice by category then reruns over the records with no inference. This is [visible ⟺ logged](../patterns/state-and-events.md) applied to evaluation.

Smell: `accuracy = (preds == y).mean()` with `preds` never written down; a metric fix that requires rerunning inference; aggregate numbers with no per-example file behind them.
Check: delete the metrics file and recompute it from the records; the numbers match.

## Leakage is an assertion

At load, assert that train and eval example ids are disjoint (at minimum exact content hashes, near-duplicate detection where the domain needs it), and that nothing tuned on the eval set (early stopping, threshold, prompt selection) is reported on it. Use a separate validation split for selection. A leaked eval set looks like a great result and survives every other check.

Smell: early stopping or checkpoint selection on the test split; an eval set derived from a source the training data also scraped, with no overlap check.
Check: inject one eval example into train; the load fails.

## Baselines go through the same harness

Each baseline is evaluated by the same `evaluate` on the same eval set id, under the same budget (steps, tokens, tuning trials) as the method. A number copied from a paper is labeled as copied and has its protocol differences listed. A baseline run through a different harness measures the harness.

Smell: a results table mixing in-house and copied numbers without a label; the method tuned over 50 trials and the baseline over 1.

## Results carry their uncertainty

`EvalResult` holds `n`, the per-seed values, and the eval set id, not just a mean ([results-and-errors.md](../patterns/results-and-errors.md), orthogonal outcomes). Report mean with a confidence interval over seeds, or a bootstrap over examples when only one seed exists. A 0.3-point win on 500 examples is within noise, and a bare mean cannot show that.

Smell: a single-seed headline number; a results type holding only `score: float`; "improves by 0.2" with no interval.

## Metric code is tested by hand

Every metric gets a tiny test with values computed by hand: a perfect prediction, an all-wrong one, ties, an empty slice, and one case per edge the metric definition names (case folding, whitespace, multiple references). Metric bugs are silent and systematic. They shift every run the same way, so comparisons look consistent.

Check: each metric function has a hand-computed test, including the empty case.
