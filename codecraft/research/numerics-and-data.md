# Numerics and data

Model and data code fails quietly: a broadcasting bug trains, just worse. These patterns make it fail loudly and cheaply.

## Distinct-prime dimensions

Floor. Every shape test and smoke config uses a different size per axis, such as batch 2, sequence 3, heads 5, head dim 7. With batch = seq = dim = 4, a transposed axis or a wrong `reshape` passes silently. `(B,) - (B, 1)` broadcasts to `(B, B)` and still produces a loss.

Smell: test tensors with equal sizes on several axes; `.squeeze()` with no `dim`; `view(-1)` across a batch axis; a loss computed from tensors of different shapes.
Check: the shape tests use pairwise-distinct sizes; a deliberately transposed input fails them.

## Shapes are declared at module boundaries

Annotate tensor arguments and returns with named dimensions (jaxtyping `Float[Tensor, "batch seq dim"]`, checked at runtime in tests via beartype or typeguard), or write reshapes with einops so the axes are named in the code. Assert at module boundaries, not on every line. Inside a module, the declared contract is trusted ([boundaries.md](../patterns/boundaries.md)).

Smell: `x.transpose(1, 2).reshape(b, -1, h * d)` with no named axes; a shape comment that disagrees with the code.

## One precision policy

One place declares the parameter, compute, and accumulation dtypes (a mixed-precision policy object or autocast scope). Softmax, log-sum-exp, norms, and losses run in fp32. A cast anywhere else is either a declared exception or a bug. Scattered `.half()` and `.float()` calls make the effective precision depend on which code path ran.

Smell: `.to(torch.bfloat16)` in a model body; a loss computed in bf16; a reduction over a long axis in half precision.

## Cheap correctness probes, before any comparison run

Floor for the first two rows: before a prototype iteration counts as evidence against an idea, its initial loss and one-batch overfit pass, because a wiring bug looks exactly like a bad idea.

| Probe | Catches |
|---|---|
| Initial loss ≈ its analytic value (cross-entropy ≈ ln V) | broken init, wrong logits scale, label offset |
| Overfit one small batch to near-zero loss | disconnected parameters, wrong loss, wrong labels, frozen weights |
| Batch independence: output for item i alone equals item i inside a padded batch | padding or mask leakage, batch-norm in eval |
| Causality: perturbing position t leaves outputs before t unchanged | mask bugs in autoregressive models |
| Reference match against a naive implementation, tolerance per dtype (≈1e-5 fp32, ≈1e-2 bf16) | kernel, fused-op, and refactor regressions |
| Gradients are finite and nonzero for every trainable parameter | detached branches, dead parameters |

Run them on the smoke config. Each is seconds of compute, and each rules out a bug that would otherwise cost a full comparison run to discover. A probe guards only if the bug it targets makes it fail; plant the bug once and watch it go red ([testing.md](../practice/testing.md)).

Check: each probe exists as a test, and the reference comparison covers edge inputs (all-masked row, length 1, maximum length).

## Smoke config

A named config (`--config smoke`) runs the whole pipeline (load data, train a few steps, commit a checkpoint, resume, evaluate, write predictions) on CPU in under a minute against a tiny committed fixture dataset. CI runs it. Every pipeline change is exercised end to end before it touches a cluster, and the kill-and-resume and probe checks above run on it.

Smell: the first end-to-end run of a change is the real job; a fixture that bypasses the real loader.

## Derived data is keyed by its inputs

A cached derived dataset (tokenized shards, filtered splits, features) lives at a path keyed by a hash of the source revision, the transform config, and the transform code version. Loading by name alone serves a stale cache after the transform changes, and every run after that trains on yesterday's data. Write caches with write-then-rename ([lifecycle.md](../patterns/lifecycle.md)) so a crashed preprocessing job leaves no half-written shard.

Smell: `if os.path.exists("cache/train.pkl"): return load(...)`; a cache invalidated by "delete the folder"; preprocessing parameters absent from the cache key.
Check: change one transform parameter; the cache misses and a new key is written.

## Data pipeline is deterministic given its seed

Shuffling, sampling, augmentation, and worker sharding draw from the data stream ([experiments.md](experiments.md), named RNG streams). Sharding across workers is a function of (seed, epoch, rank), so the same seed gives the same per-step batches at any worker count that the loader supports.

Check: iterate the first k batches twice with the same seed; the example ids match.
