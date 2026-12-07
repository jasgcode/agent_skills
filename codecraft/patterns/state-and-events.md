# State and events

## Visible ⟺ logged

Anything that influences an observable decision is rebuilt from the durable log, and the observable form derives from the log rather than living beside it. A new visible input means a new event type. In a harness: whatever reaches a model request is in the session log, and `deriveMessages(log)` is the only path to the model. Otherwise replay, fork, resume, and telemetry disagree with what the model saw, and nobody can reproduce a bad run.

Smell: a request built from a variable the log lacks; UI state that cannot be rebuilt from the log.
Check: replay the log; the regenerated request equals the recorded one.

## Publish at the commit point

Notify and update derived state after the write succeeds. `append; then notify`. Every cache, prompt, UI echo, and query view derives from one source.

Smell: an emit inside a `try` before the persist call; two stores kept "in sync" by hand.
Check: inject a persist failure; no listener fires.

## Projections are mandatory readers

Read models fold the log through registered units. A reader requires its projection at activation or fails explicitly. A `?? {}` fallback renders confidently wrong output.

Smell: `projections?.stateOf(key) ?? {}`.
Check: activate a reader without its projection; activation fails and names the projection.

## Async state is not sync state

A shared `idle`/`running` signal is not the result of one request; several queued follow-ups may share the interval. A caller that owns a run defines its interval itself, from its durable enqueue receipt to the next whole-system quiescence, and reports output as interval-wide. Handle the "nothing to wait for" branch or the wait hangs.

Smell: `await whenIdle()` as "my message is done"; a wait with no branch for a transition that cannot occur.
Check: wait when nothing is queued; it returns at once instead of hanging.

## Pre-1.0 formats: reject, do not migrate

Before a compatibility promise exists, backends reject old formats with a monotonic version check. Bump only for structural changes; mark skippable events `ignorable: true`.

Smell: a migration for a format no release shipped.
Check: load a file one version old; it is rejected with both versions in the message.
