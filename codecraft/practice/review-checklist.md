# Review checklist

Every smell, flat. Each hit is fixed or named with a reason. This list mirrors each file's `Smell:` lines; a smell added to a file is added here too.

[Results and errors](../patterns/results-and-errors.md)
- `ok: bool` or an Error subclass that drops an independent fact
- a method documented as "may throw or return an error result"
- bare `catch {}`, or a silent catch around several statements
- a dispatcher with no per-listener catch
- a size limit applied before wrapping or serialization

[Boundaries](../patterns/boundaries.md)
- `?? default` / `.get(k, v)` on a request field inside an executor
- runtime type checks on a typed parameter
- an edge (config, queue, model JSON, file, worker, process, wire) with no parse step
- two adjacent `string` parameters named `*Id`
- `default:` on a closed union; a throwing default on an open one
- parallel values with asymmetric names or handling

[Configuration](../patterns/configuration.md)
- `DEFAULT_*` read by runtime code; a test-only setter for a tunable
- a config field absent from the schema
- `registry.get(id)?.apply()` or `if handler:` on a configured name
- a public default or option with no consumer

[State and events](../patterns/state-and-events.md)
- a request or view built from state the log lacks
- an emit before its persist call
- `projection ?? {}`
- a shared `idle`/`running` signal used as "my request finished"
- a migration for a format never shipped

[Lifecycle](../patterns/lifecycle.md)
- `register()` returning nothing; a global map written on import
- sync `dispose()` over async children; kill without await; listeners closed after kill
- several booleans plus a promise describing one operation
- `helper(ctx)` where `helper(session)` would do
- `spawn(cmd, {env: process.env})`; a predictable temp path
- a file another process reads written in place; a reader that accepts an uncommitted directory
- recursive delete on a path that may be a link

[Enforcement](../patterns/enforcement.md)
- a capability hidden from a schema but still executable
- security policy as reorderable middleware
- a denial test through a wrapper instead of the executor
- a public service method with one internal caller

Architecture
- a Definition importing a Provider; a seam with one role; a required service defaulted ([seams](../architecture/capability-seams.md))
- a durable event carrying a live object; an undocumented dispatch mode ([events](../architecture/event-domains.md))
- a parent-scope pointer consulted during lookup ([scopes](../architecture/scoped-registration.md))
- a timeout or permission check inside a tool body ([pipeline](../architecture/execution-pipeline.md))
- "turn" meaning one request ([loop](../architecture/agent-loop.md))
- a second entrypoint; a hand-mounted demo ([composition](../architecture/composition.md))

[Experiments](../research/experiments.md)
- a hyperparameter literal in model or loop code; `args` mutated after parse; `os.environ` read in training code
- `exist_ok=True` on a run directory; a fixed output path; a dirty tree with no saved diff
- global RNG calls in library code; a seed derived from `hash(str)`; unseeded DataLoader workers
- one variant flag tested in three or more files; a copied `train_v2.py`
- `train(cfg)` called in a loop in one process; hyperparameters parsed back out of run names

[Training loops](../research/training-loops.md)
- `scheduler.step()` inside the accumulation loop; metrics logged against batch index
- a weights-only checkpoint; a resume that restarts the data order
- writing straight to the final checkpoint path; latest checkpoint chosen by mtime or string sort
- a `--resume` flag or script that runs different code from a fresh start
- I/O inside a signal handler; no preemption handler on a preemptible queue
- NaN batches skipped silently; `nan_to_num` on a loss
- mean of per-batch or per-rank means; `.item()` every step

[Evaluation](../research/evaluation.md)
- eval inlined in the training loop; a model in train mode during eval
- an eval set with no revision or content hash; a prompt template edited in place
- metrics computed from predictions that were never written down
- selection (early stopping, thresholds, prompts) on the reported split; no train/eval overlap check
- copied baseline numbers unlabeled; unequal tuning budgets
- a single-seed headline; a result type holding only a mean
- a metric with no hand-computed test

[Numerics and data](../research/numerics-and-data.md)
- shape tests with equal sizes on several axes; `.squeeze()` with no `dim`
- reshapes with no named axes
- casts outside the precision policy; a loss or long reduction in half precision
- the first end-to-end run of a change is the real job
- a preprocessing cache keyed by name only

Practice
- a non-trivial change with no decision record ([documentation](documentation.md))
- a convention with no rationale link or gate ([conventions](conventions.md))
- a new registry without a disposal test; a product-visible plugin without a real-composition test ([testing](testing.md))
- a comment narrating history or restating code
