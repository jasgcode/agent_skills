# Results and errors

For functions whose outcome has more than one dimension.

## Orthogonal outcomes

Report each independent fact as its own field. A process can trap SIGTERM and exit 0 after the timeout fired; a wrapper that only reports `exitCode` when `!timedOut` calls that a clean success.

```
Result { timedOut: bool, signal: Signal?, exitCode: int?, stdout, stderr, truncated }
```

The caller combines facts. An `ok` boolean may sit beside them as a convenience, not instead of them.

Smell: `if (timedOut) return {ok:false}; return {ok: code===0}`; an Error subclass that drops the exit code; `signal` populated only on the failure path.
Check: a test producing two facts at once (timeout + exit 0) asserts both are visible.

## Normalize at the public contract

When an implementation can express one outcome several ways, the public boundary picks one and converts the rest there. Adapters may throw or emit a terminal `{kind:'error'}` chunk; if the public stream passes both through, every consumer guesses where a caught exception came from, and each guesses differently.

```
public stream():
  try: for c in adapter.stream(): yield c
  except ProviderError as e: yield Finish(kind='error', cause=e)
  # our own defects still raise
```

Failures of the wrapped thing become values. Defects in our code stay exceptions. Both halves are written on the public type.

Smell: `catch (e) { throw e }` in a normalizing layer; a docstring saying "may throw or return an error result"; consumers wrapping the public call in their own try/catch.
Check: one test per source form (throw, error chunk, abort) asserting the same public observation.

## An empty catch names what it swallows

Name the expected exception and say why nothing else can reach it. Guard one statement so the claim is checkable.

```
try: unlink(path)
except FileNotFoundError: pass  # concurrent cleanup already removed it
```

Smell: bare `catch {}`; a silent catch around several statements; "ignore errors".
Check: lint for empty catch without a comment.

## Contain listener exceptions

A dispatcher wraps each listener call. One throwing subscriber neither rejects the dispatch nor starves the listeners after it.

```
for l in listeners:
  try: l(event)
  except Exception as e: log.error('listener failed', l, e)
```

For `waterfall` and `bail` dispatch a throw may be the result by contract; say which ([event-domains.md](../architecture/event-domains.md)).

Smell: `Promise.all(listeners.map(l => l(e)))` with no per-listener catch.
Check: a throwing listener registered before a recording one; the second still runs.

## Bounds on the complete result

Apply byte, token, item, and time limits where the whole emitted value is known, wrappers and metadata included. Truncate after serialization. A 10 KB body cap plus a 2 KB envelope is a 12 KB overflow.

Smell: a `MAX_*` applied to an inner string before wrapping; a character limit where the consumer counts bytes.
Check: limit of 1, the exact limit, one oversized chunk, multibyte text against a byte limit.
