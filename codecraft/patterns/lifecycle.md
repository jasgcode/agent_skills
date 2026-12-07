# Lifecycle

## Registrations are reversible effects

Any install that mutates shared state (route, tool, prompt section, listener, collector, subcommand) returns its undo. Teardown runs undos in reverse. `register()` returns the disposer. Without this, reload leaves ghosts, a second load registers twice, and tests leak.

```
register(tool) -> Disposer:
  tools[tool.name] = tool
  return lambda: tools.pop(tool.name, None)
```

Python `ExitStack`, Go `defer`, Rust `Drop`, React effect cleanup are the same shape.

Smell: `register()` returning nothing; a global map written on import; a separate `unregister(name)` callers must remember.
Check: per registry, a test that registers, disposes, asserts absence.

## Dispose reaches quiescence

Teardown returns when the world is quiet, not when signals were sent. Close listener registries first so late completions stay silent, then kill, then await exit.

```
async dispose():
  listeners.close()
  for c in children: c.kill()
  await all(c.done for c in children)
```

Smell: sync `dispose()` over async children; kill without await; listeners closed after kill.
Check: dispose mid-run; no callback fires after `dispose()` resolves.

## One operation, one controller

Readiness, cancellation, disposal, reservation, and sentinel state either fold into one owner (keeping rollback, callback containment, quiescence) or each gets its own settlement point. A `ready` promise plus an abort controller plus a `disposed` flag plus a `reserved` sentinel on one object, settled by different code, has no answer to "is it over".

Smell: three booleans and a promise describing one operation; a cancel path that leaves `ready` pending forever.

## Derive, then capture

Recover the authority object (agent, request, tenant) at each entry, derive what the operation needs (session, workspace), and let local helpers close over it. At lifecycle, log, service, persistence, worker, and wire interfaces the objects stay explicit parameters. A leaf helper takes `session`, not `ctx`, even when `ctx` would save an argument.

Smell: `helper(ctx)` where `helper(session)` would do; persistence reading the session off a global.

## Scrubbed env, private paths

Spawned commands get an environment with `*KEY*`, `*SECRET*`, `*TOKEN*`, `*PASSWORD*` removed. Temp and spill files use a 0700 directory, random names, exclusive owner-only opens (`wx`, 0o600).

Smell: `spawn(cmd, {env: process.env})`; `/tmp/${name}.json`.
Check: spawn a child that prints its environment; no secret-shaped name appears.

## Write-then-rename

A file that other code reads (state, cache, checkpoint, generated config) is written to a temporary name in the same directory, flushed and fsynced, then renamed onto its final name. Rename is atomic within one filesystem, so a reader sees the old version or the new one, never half of either. A writer killed mid-write otherwise leaves a truncated file that parses as corrupt, or worse, parses. Object stores and cross-filesystem moves have no atomic rename: write the payload, then a commit marker last, and have readers require the marker.

```
tmp = dir / f".{name}.{random()}.tmp"
write(tmp, data); fsync(tmp)
rename(tmp, dir / name); fsync(dir)
```

Smell: `open(final_path, "w")` on a file another process reads; a temp file in `/tmp` renamed onto a different filesystem; a reader that accepts an uncommitted directory.
Check: kill the writer mid-write; the reader still loads the previous complete version.

## Unlink link-shaped paths

`lstat` → `isSymbolicLink` → `unlink`. Recursive removal only on paths known to be real directories; recursive `rm` follows a junction into its target.

Smell: `rm -rf` or `rmtree` on a path that came from config or user input with no `lstat`.
Check: point the path at a symlink to a scratch directory; removal deletes the link and leaves the target intact.
