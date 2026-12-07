# API Patterns

Read this before changing a public kernel wrapper, implementation selection, block-size configuration, or input normalization contract.

## Module Shape

Prefer a small separation of concerns when it fits the repository:

- public API and implementation selection;
- readable JAX reference;
- backend-specific Pallas implementations;
- configuration and tuned-table logic;
- tests and benchmarks outside production modules.

Follow an existing local layout over inventing a new package structure.

## Public Contract

Document shapes, dtypes, precision, masking, padding, output semantics, differentiability, sharding expectations, and supported backends. Keep the reference and optimized implementations API-compatible.

Implementation selection should be predictable:

- an explicitly requested implementation fails clearly when unsupported;
- an ordered list may try implementations in order and report fallback;
- the default order is documented and deterministic;
- backend detection does not silently change mathematical behavior.

## Configuration

Use immutable, typed configuration objects when callers need tile or block choices. Validate backend constraints near the backend implementation. Keep defaults safe, and make tuned-table buckets broad enough to review and maintain.

If autotuning is supported, bound the candidate set and cache keys by every factor that changes correctness or performance, including implementation, device class, dtype, and shape bucket.

## Input Normalization

Choose one canonical kernel shape and normalize at the wrapper boundary. Keep reshaping explicit and reversible. Do not hide padding, truncation, broadcasting, or layout changes.

## Avoid

- silent fallback after an explicit backend request;
- exact-shape tables that grow without a bucketing policy;
- benchmark code imported by production code;
- backend-specific workarounds spread through callers;
- hidden environment-variable defaults for correctness-critical behavior;
- compatibility shims that have no active user requirement.
