# TPU Tips

Read this for Mosaic TPU layouts, memory constraints, lowering failures, and compiler diagnostics.

## Shapes and Layouts

Make parallel dimensions and local-array semantics explicit. Normalize inputs before the kernel and validate alignment constraints before lowering. Keep reference or XLA paths usable for shapes the TPU kernel does not support.

When Mosaic reports a layout mismatch, inspect the operand's block shape, element type, and accelerator-generation constraints. Raise a clear wrapper error when the public contract cannot satisfy the lowering requirements.

For accumulation-sensitive matrix operations, choose the accumulator dtype and precision explicitly and verify the installed JAX API rather than relying on global defaults.

## Memory and Compiler Settings

Scratch-memory and scoped-memory limits vary by TPU generation and software version. Derive settings from current platform documentation or known-good local launchers. Record the exact environment and compiler flags with every result. Do not present old numeric limits as universal defaults.

## Diagnostics

For serious profiling or tuning runs, preserve:

- HLO and backend compiler dumps;
- compiler logs;
- exact `XLA_FLAGS` and TPU runtime arguments;
- hardware generation and topology;
- shape, dtype, grid, block specification, and memory-space choices.

Use separate dump directories per variant. Keep one fixed workload while distinguishing structural decomposition problems from local tile tuning. See [Performance workflow](performance-workflow.md) and [LLO diagnostics](reference/llo.md).
