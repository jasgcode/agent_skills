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

## Unlink link-shaped paths

`lstat` → `isSymbolicLink` → `unlink`. Recursive removal only on paths known to be real directories; recursive `rm` follows a junction into its target.
