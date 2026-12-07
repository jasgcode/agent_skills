# Kernel Sources

Choose examples that match the installed JAX version, target backend, operation structure, and API requirements.

## Search the Repository First

Use repository search to find:

- existing `pallas_call` or Mosaic kernels;
- readable reference implementations;
- backend dispatch and fallback wrappers;
- cost-estimate helpers;
- autotuning utilities and tuned tables;
- correctness tests and benchmark harnesses.

Prefer the nearest maintained example over a generic template. Verify that any copied layout, memory-space, grid, or compiler assumption applies to the target hardware.

## Primary External References

- [JAX Pallas overview](https://docs.jax.dev/en/latest/pallas/index.html)
- [JAX Pallas TPU documentation](https://docs.jax.dev/en/latest/pallas/tpu/index.html)
- [JAX Pallas GPU documentation](https://docs.jax.dev/en/latest/pallas/gpu/index.html)
- JAX source and examples matching the installed release

Third-party kernels can be useful comparisons, but inspect their license, version assumptions, numerical contract, and benchmark conditions before adopting them.

## Selection Checklist

Choose a source that matches as many of these as possible:

- operation family and data flow;
- forward versus backward pass;
- backend and accelerator generation;
- shape, dtype, and precision regime;
- sharding and local-array contract;
- masking, padding, and ragged behavior;
- fallback and autotuning needs.

Reproduce reference numerics and performance on identical inputs before drawing conclusions from another implementation.
