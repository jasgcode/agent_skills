# Training loops

A loop that can be killed at any point and resume onto the same trajectory, and whose logged numbers mean what their names say.

## One clock

| Unit | Is |
|---|---|
| Micro-step | One forward/backward on one micro-batch |
| Step | One optimizer update; the clock |
| Samples / tokens seen | The x-axis for comparing runs with different batch sizes |
| Epoch | A data-order boundary, not a clock |

The global step (and samples seen) indexes logging, the LR schedule, checkpoint cadence, and eval cadence. Under gradient accumulation, a schedule stepped per micro-batch decays N times too fast, and the curve still looks plausible. This is the same split as step/turn in [agent-loop.md](../architecture/agent-loop.md).

Smell: `scheduler.step()` inside the accumulation loop; `epoch * len(loader) + i` recomputed in several places; metrics logged against batch index.
Check: double the accumulation steps and halve the micro-batch; the LR and loss against samples seen line up.

## The checkpoint is the whole state

A checkpoint holds everything the next step reads: model, optimizer, scheduler, grad scaler, step, every RNG stream's state, the data iterator position, and the run id and config hash. A weights-only checkpoint resumes with a fresh optimizer, a rewound schedule, and replayed data, so the resumed run is a different experiment under the old run's name.

For the data position, use a loader that checkpoints its own state (torchdata `StatefulDataLoader`, Grain iterators), or derive the order from (seed, epoch) and skip to the sample index.

Smell: `torch.save(model.state_dict())` as the only checkpoint; optimizer or RNG state missing from the saved dict; a resume that starts the data from the top.
Check: in the smoke config, kill at step k, resume, run to k+n; the losses for k..k+n match an uninterrupted run.

## Commit checkpoints atomically

Write to a temporary name, then rename onto the final name ([lifecycle.md](../patterns/lifecycle.md), write-then-rename). Object stores have no atomic rename, so write a `COMMITTED` marker last and have readers ignore any directory without one. Keep the last N committed checkpoints. Resume selects the highest *committed* step, with step numbers parsed as integers. A preemption mid-write otherwise leaves a truncated `ckpt.pt`, and resume either crashes or loads garbage.

Smell: writing straight to the final checkpoint path; latest chosen by mtime or by string sort (`ckpt-900` sorts after `ckpt-1000`); deleting the old checkpoint before the new one commits.
Check: kill during a checkpoint write; resume loads the previous committed checkpoint.

## Resume is the start path

```
state = load_latest_committed(run.dir) or init_state(cfg)
for step in range(state.step, cfg.total_steps): ...
```

One loop. Starting fresh is just resuming from an empty directory. A separate `resume.py` or `--resume` branch drifts from the start path until the two build different optimizers.

Smell: a `--resume` flag that changes which code runs; resume logic duplicated in a second script.

## Preemption at step boundaries

A SIGTERM (or SIGUSR1, per scheduler) handler only sets a flag. The loop checks the flag at the step boundary, commits a checkpoint, and exits with the code the scheduler treats as requeue. Checkpointing inside the handler runs I/O mid-step on half-updated state.

Smell: `torch.save` inside a signal handler; no handler at all on a preemptible queue.
Check: send the signal during the smoke run; it exits with the requeue code and a committed checkpoint at the current step.

## Fail fast on non-finite

A non-finite loss or gradient norm raises with the step, the batch ids, and the last committed checkpoint, and dumps the offending batch. Silently skipping it hides a data or numerics bug behind a smooth curve. Skipping is legitimate only as a declared policy (fp16 loss-scaler overflow), and then it is counted and logged as a metric. Checking `isfinite` forces a device sync, so do it on the logging cadence when per-step sync is too costly.

Smell: `if torch.isnan(loss): continue`; `nan_to_num` on a loss; a scaler skip count that is never logged.

## Metrics are sums and counts

Accumulate numerator and denominator. All-reduce sums across workers. Divide once, at log time. The mean of per-batch means overweights a short final batch, and averaging per-rank means overweights ranks with smaller shards. Names are namespaced (`train/loss`, `eval/<set>/acc`) and keyed by the global step. `.item()` every step forces a host sync; accumulate on device and read on the logging cadence.

Smell: `np.mean(batch_losses)` over batches of unequal size; `all_reduce(..., op=AVG)` on a ratio; a metric logged against wall time or batch index.
Check: a toy eval with an uneven final batch; the logged mean equals the mean over examples.
