# Experiments

Code that turns an idea into runs whose results you can attribute, rerun, and compare.

## The resolved config is the experiment

One typed config object (dataclass, Pydantic, attrs) is resolved once from defaults, file, and CLI overrides by one `resolve()` ([boundaries.md](../patterns/boundaries.md), Request → Spec), frozen, then passed down. Training, model, and data code read only that object. A learning rate typed inline in a model file is part of the experiment that no record shows, so two runs with identical logged configs can differ.

```
cfg = resolve(defaults, load(args.config), args.overrides)   # frozen
run = Run.create(cfg)                                          # writes cfg before step 0
train(cfg, run)
```

Smell: a numeric literal for a hyperparameter in model or loop code; `args` mutated after parse; `cfg["lr"]` dict access spread across modules; `os.environ` read inside training code.
Check: dump the resolved config, reload it, resolve again; the two are equal and hash the same.

## Run identity and directory

Floor. Each run gets a unique id and a directory created exclusively (`mkdir(exist_ok=False)`). Before step 0 it holds: the resolved config, the git SHA, a `git diff` patch when the tree is dirty, the exact command, the lockfile hash or package versions, and the hardware. Every artifact the run makes (checkpoints, metrics, predictions) lives under that directory. With `outputs/latest/`, the second run silently overwrites the first, and nobody can say which code made a number. In prototype code with hard-coded constants, the saved diff is the config, which is why this pattern is the floor and the typed config is not.

Smell: `exist_ok=True` on a run directory; a fixed output path; results identified by a hand-typed name; a dirty tree with no saved diff.
Check: launch the same config twice; two directories, both complete, neither touched by the other.

## Named RNG streams

Floor for the root seed. The config holds one root seed. Each consumer (init, data order, augmentation, dropout, eval sampling) gets its own stream derived from the root seed plus a stable name. Then "vary data order, hold init fixed" is a one-field change, and adding a dropout layer does not shift the data order.

```
init_rng = np.random.default_rng([root_seed, stable_hash("init")])
key_data = jax.random.fold_in(root_key, stable_hash("data"))
gen_aug  = torch.Generator().manual_seed(derive(root_seed, "aug"))
```

`stable_hash` is `zlib.crc32` or similar. Python's `hash(str)` is salted per process, so seeds derived from it change on every launch. Library code takes a generator or key argument and never touches global RNG state. Record the nondeterminism switches (`torch.use_deterministic_algorithms`, `CUBLAS_WORKSPACE_CONFIG`, DataLoader `worker_init_fn` and `generator`) in the run directory along with the seed.

Smell: `np.random.seed`, `random.random()`, or `torch.manual_seed` inside library code; `hash(name)` used to derive a seed; DataLoader workers with no seeded generator.
Check: the same seed twice gives identical first-k losses (bitwise when determinism is on, otherwise within a stated tolerance); changing only the data seed leaves the init parameters byte-identical.

## Variants are providers

A new attention, loss, optimizer, or data path is a provider registered under a name and selected by a config field ([capability-seams.md](../architecture/capability-seams.md)). The baseline path stays byte-for-byte unchanged. An `if cfg.use_new_thing:` flag checked in five files gives each variant a slightly different baseline, and the comparison measures the branches as much as the idea.

Smell: one boolean flag tested in three or more files; `train_v2.py` copied from `train.py`; a variant that edits the baseline's code path "harmlessly".
Check: the baseline config's smoke run gives the same losses before and after the variant lands.

## Sweeps are data

A sweep is a function that returns a list of resolved configs. A launcher submits each one as an independent process. Each run is idempotent: skip it when a complete run with the same config hash exists. Aggregation reads run directories and joins on config fields. Calling `train()` in a loop inside one process leaks global RNG state, compiled-function caches, and accelerator memory from one run into the next.

Smell: a Python loop calling `train(cfg)` for each config; hyperparameters encoded in a run name and parsed back with a regex; a sweep that cannot resume after a partial failure.
Check: kill a sweep halfway and relaunch; finished runs are skipped and the aggregate table is unchanged for them.
