# GPU Tips

Use Mosaic GPU for new Pallas GPU work unless the repository or installed JAX version requires another backend. Treat older Triton-backed Pallas code as a version-specific reference.

Start with the official JAX Pallas GPU documentation and JAX GPU performance guidance. Confirm examples against the installed `jax` and `jaxlib` versions because lowering APIs and compiler flags change.

Record GPU model, device count, driver, CUDA toolkit, JAX versions, precision mode, and relevant XLA flags with every benchmark. Inspect register pressure, occupancy, memory traffic, launch overhead, synchronization, and fusion boundaries before assuming tile size is the main problem.

Keep trace-readability settings separate from throughput comparisons. A flag that improves names or trace detail may change the generated program and invalidate a performance comparison.

See [Performance workflow](performance-workflow.md).
