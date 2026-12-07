# Datasets

Integrate a dataset through the repository's existing data abstractions. The
source schema, license, access requirements, and data quality are part of the
implementation contract.

## Workflow

1. Read the repository's data documentation and find the nearest existing integration.
2. Inspect the source before writing code:
   - dataset card, license, citation, and intended use;
   - configurations, splits, features, and representative examples;
   - authentication, gated access, and remote-code requirements;
   - row count, byte size, and whether streaming is supported.
3. Write an explicit mapping from source fields to the pipeline's canonical schema,
   covering dropped and generated fields, filtering, normalization, and provenance.
4. Work from a small streamed sample first. Download the full dataset only when the task needs it.
5. Implement the adapter where and how neighboring integrations do. Keep
   source-specific logic at the boundary.
6. Push a small sample through the real downstream path (tokenization, batching,
   the training step), not just the source loader.
7. Add tests for schema conversion, missing or malformed fields, split and config
   selection, and deterministic transforms ([testing.md](testing.md)).
8. Record access instructions, license constraints, known quality issues, and a reproducible example.

## Inspect

For Hugging Face datasets, read metadata through the `datasets` library or the Hub
API before loading records. Enable `trust_remote_code` only after reviewing the
loading script, and say why it is needed.

Check representative records for nulls, empty content, bad encodings, unexpected
nesting, duplicates, skew, split leakage (the same or near-duplicate examples in
train and eval), and sensitive data relevant to the intended use.

Estimate the effect of filtering and tokenization from a sample. Label
extrapolated totals as estimates and state the sampling method.

## Design rules

- Preserve source provenance and stable identifiers.
- Keep raw ingestion separate from irreversible normalization.
- Make split and configuration choices explicit.
- Surface malformed data instead of silently substituting fields or coercing values.
- Keep credentials out of code, configs, logs, and examples.
- Follow repository conventions for caching, version pinning, checksums, and storage.
- When the source can change, pin a revision or record the resolved version.

## Done when

The source and its usage rights are understood; the schema mapping is explicit
and tested; a representative sample completes the downstream pipeline; scale and
quality estimates are recorded with their assumptions; behavior for missing
access, bad records, and unsupported variants is clear; and another engineer can
reproduce the integration from the docs.
