# Sources

`patterns/`, `architecture/`, and `practice/` are distilled and generalized from [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) (MIT), master on 2026-09-03: `AGENTS.md`, `packages/AGENTS.md`, `docs/AGENTS.md`, `docs/architecture.md`, `docs/defensive-patterns.md`, `docs/testing.md`, `docs/cordis-primer.md`, `docs/glossary.md`, `docs/tool-execution-pipeline.md`, `docs/agent-lifecycle.md`, `.agents/notes/README.md`.

Left out as TypeScript- or Cordis-specific: declaration-merged event maps, `inject` load ordering, `ctx.<key>` proxies, tsconfig source/artifact planes, ESM hooks, Host/Client compiler faces, bilingual sidecars.

`research/` (added 2026-10-16) is not from deepseek-harness. It collects common ML research-engineering practice: the PyTorch and JAX reproducibility docs, commit-marker checkpointing as in Orbax, the sanity checks in Karpathy's "A Recipe for Training Neural Networks" (2019). It is cast in this library's rule/smell/check form and cross-linked to the general patterns it specializes. It complements the process skills in `ml-research/` and `research-two-modes`, which cover what to record and when, rather than how the code is shaped.

A repository's own `AGENTS.md` wins over anything here.
