# Enforcement

## Enforce where the action happens

The check lives in the function that performs the action. Schema omission, prompt filtering, facades, wrappers, and listener order are presentation; a direct caller bypasses them. A tool hidden from the model's schema but still registered runs on a crafted call. A filtered-away capability is absent from the prompt and refuses execution, indistinguishably from a nonexistent one.

```
execute(call):
  d = policy.decide(call)
  if d.denied: return Denied(d.reason)
  return tool.run(call)
```

Smell: `if (visible) schema.push(tool)` with no matching check in `execute`; an optional `withPermission()` wrapper; a denial test that calls the wrapper.
Check: each denial rule has a test that calls the executor directly.

## Monotonic guards

Policy that must not be reordered registers as a guard: it can deny or abstain, and its position is protected. Reorderable policy (hooks, approval, metrics) is ordinary middleware. See [execution-pipeline.md](../architecture/execution-pipeline.md).

Smell: sandbox or deny-list logic whose effect depends on registration order.
Check: reverse the middleware registration order; every guard outcome is unchanged.

## Current owner and need

Every abstraction, state machine, option, defensive copy, and compatibility path is tied to a current consumer. Behavior lives in the plugin or service that owns it.

Smell: a public service method with one internal caller (pass a closure); an option nobody sets; a compatibility branch for a format never shipped.
