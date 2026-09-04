---
name: add-dataset
description: Inspect and integrate a dataset into an ML or data pipeline. Use when adding a Hugging Face or local dataset, mapping its schema, estimating scale, or validating a new data source.
---

# Add a Dataset

Integrate datasets through the repository's existing data abstractions. Treat the source schema, licensing, access requirements, and data quality as part of the implementation contract.

## Workflow

1. Read the repository's data documentation and locate the nearest existing dataset integration.
2. Inspect the source before writing code:
   - dataset card, license, citation, and intended use;
   - configurations, splits, features, and representative examples;
   - authentication, gated access, and remote-code requirements;
   - row count, byte size, and whether streaming is supported.
3. Write an explicit mapping from source fields to the pipeline's canonical schema. Document dropped fields, generated fields, filtering, normalization, and provenance.
4. Prefer a small streamed sample for initial work. Avoid downloading the full dataset unless the task requires it.
5. Implement the adapter in the location and style used by neighboring integrations. Keep source-specific logic at the boundary.
6. Validate a small sample through the real downstream path, not only through the source loader.
7. Add focused tests for schema conversion, missing or malformed fields, split/config selection, and deterministic transforms.
8. Record access instructions, license constraints, known quality issues, and a reproducible example.

## Inspection Checklist

For Hugging Face datasets, inspect metadata with the `datasets` library or Hub API before loading records. Do not enable `trust_remote_code` without reviewing the dataset implementation and explaining why it is needed.

Check representative records for nulls, empty content, malformed encodings, unexpected nested values, duplicates, skew, split leakage, and sensitive data relevant to the intended use.

Estimate the effect of filtering and tokenization from a sample. Label extrapolated totals as estimates and include the sampling method.

## Design Rules

- Preserve source provenance and stable identifiers when possible.
- Keep raw ingestion separate from irreversible normalization.
- Make split and configuration choices explicit.
- Avoid silently substituting fields or coercing malformed data.
- Keep credentials out of source code, configs, logs, and examples.
- Follow repository conventions for caching, version pinning, checksums, and artifact storage.
- When the source can change, pin a revision or record the resolved version.

## Definition of Done

- The source and its usage rights are understood.
- The schema mapping is explicit and tested.
- A representative sample completes the downstream pipeline.
- Scale and quality estimates are recorded with their assumptions.
- Failure behavior for missing access, bad records, and unsupported variants is clear.
- Documentation lets another engineer reproduce the integration.
