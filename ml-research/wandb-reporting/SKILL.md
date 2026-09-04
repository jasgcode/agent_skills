---
name: wandb-reporting
description: Track and report experiments in Weights & Biases with consistent identities, configuration, metrics, tables, and artifacts.
---

# W&B Reporting

Use W&B as the numeric system of record for experiment results while keeping conclusions readable outside the dashboard.

## Setup

- Choose the entity and project that contain the intended comparison cohort. Do not assume a universal default.
- Give each run a unique stable ID and a human-readable name.
- Use groups, jobs, tags, and notes consistently for related runs.
- Log source version, resolved configuration, dataset revision, seed, hardware, dependency or container identity, and resume lineage.
- Keep credentials and sensitive values out of configs, logs, tables, and artifacts.

## Metrics and Tables

- Log a monotonic step axis and use it consistently.
- Define metric units and aggregation semantics.
- Keep summary metrics distinct from per-step time series.
- Emit dense comparisons as W&B Tables or machine-readable artifacts rather than prose.
- Give table rows stable keys and verify uniqueness, expected row counts, and missing values before publishing.
- Preserve raw measurements when publishing aggregates.

## Artifacts

Use artifacts for inputs or outputs that need lineage, reproducibility, or comparison. Follow the repository's storage and retention policy for large objects. Record checksums or source revisions for data that remains outside W&B.

Do not upload secrets, regulated data, or large transient traces merely for convenience. Link to an approved durable location when that is the better system of record.

## Reporting

For each comparison, state the question and baseline, run IDs and axes changed, primary metric with units and repeat count, important secondary metrics and failures, conclusion, next decision, and artifact links.

Publish the decision-relevant summary to the project's narrative tracker, if one exists. A link alone is not a conclusion.

Before treating a run as evidence, verify its identity, source version, configuration, state, latest timestamp, step progression, and comparison compatibility. Flag resumed or partially failed runs clearly.
