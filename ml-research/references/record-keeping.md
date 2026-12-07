# Record keeping

Two records with different jobs: an experiment tracker holds the numbers, and a
logbook holds the narrative (what was tried, what it meant, what was decided).
Link them; don't duplicate one into the other.

## Logbook

Keep one when work spans sessions, costly runs, several contributors, or enough
experiments that conversation history is unreliable. A small task does not need one.

**Location.** Use the repository's existing convention. Otherwise choose a clearly
scoped project-local path that won't collide with user files, and confirm it with
the user. State who updates it and which tracker or issue receives summaries.

**Shape.** The event history is append-only. A short status block or index at the
top may be edited in place if the format keeps it visibly separate.

**Opening entry.** Title, owner, start date; objective and success metrics;
constraints, budget, stopping conditions; baseline and its evidence; the initial
hypothesis queue; artifact and tracker locations.

**Event entry.** Append one for launches, results, failures, changes of direction,
handoffs, and material outside findings. Use only the fields that apply:

```markdown
## YYYY-MM-DD HH:MM TZ: Short event

- Question or hypothesis:
- Prediction:
- Source version:
- Command and resolved config:
- Inputs, seed, environment, and hardware:
- Run, output, checkpoint, or artifact IDs:
- Result with units:
- Interpretation:
- Decision:
- Next action and owner:
```

Use exact identifiers and links, scrub secrets, keep speculative ideas in the
hypothesis queue rather than the findings, and leave unrelated working-tree changes alone.

**Close.** A final entry with the answer, baseline versus final result,
decisions, reproducibility details, artifact locations, limitations, and remaining work.

## Experiment tracker

These rules hold for W&B, MLflow, TensorBoard, or similar; names below use W&B terms.

- Pick the project or workspace that holds the intended comparison cohort; don't assume a default.
- Give each run a unique stable ID and a readable name. Use groups, job types, and tags consistently.
- Log the experiment contract as run config (source version, resolved config,
  dataset revision, seed, hardware, container) and the resume lineage.
- Log against one monotonic step axis. Define metric units and aggregation. Keep
  summary metrics separate from per-step series.
- Emit dense comparisons as tables or machine-readable artifacts, with stable row
  keys; check uniqueness, row counts, and missing values before publishing.
- Use artifacts for inputs and outputs that need lineage. Record checksums or
  revisions for data kept outside the tracker. Follow the project's storage and
  retention policy for large objects.
- Keep secrets, regulated data, and large transient traces out of the tracker.

Before treating a run as evidence, verify its identity, source version, config,
state, latest timestamp, step progression, and comparability. Flag resumed or
partially failed runs.

## Publishing results

Post to the project's coordinating record (issue, report, ticket) when a result
changes a decision, work needs a handoff, a costly run changes state, or the task
closes, not on every log line. Follow the cadence the project already uses.

Each update states the question and baseline, run IDs and the axes changed, the
primary metric with units and repeat count, notable secondary metrics and
failures, the conclusion, the next decision, and links. A dashboard link alone is
not a conclusion.
