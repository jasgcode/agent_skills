# Event domains and dispatch modes

Picking the domain is the first decision in most changes.

| Domain | Carries | Survives reload | For |
|---|---|---|---|
| Durable (session log) | A fact | Yes, appended then broadcast | Anything replay, fork, transcript, telemetry must see |
| Live (`agent/*`) | The running object | No | Observing or intercepting work in flight |
| Capability (`fs/*`, `tools/*`) | A call on a seam | No | Policy or adapters on a capability, without importing the loop |

A fact that must survive reload is durable. A hook that needs the live object is live. Policy on a capability attaches to that capability's events. One bus mixing all three cannot replay.

Smell: a durable event holding a live object; UI rebuilt from live events; loop code importing a capability package directly.

## Dispatch modes are contracts

| Mode | Listeners | Returns | Use |
|---|---|---|---|
| `emit` | observe, in order | nothing | notification |
| `waterfall` | wrap; each calls `next()` to delegate | the chain's value | middleware; returning without `next()` intentionally replaces downstream |
| `parallel` | concurrent | all | fan-out |
| `serial` | in order, awaited | nothing | ordered side effects |
| `bail` | in order until one returns | first value | first claimant wins |

Declare the mode with the event. A waterfall listener that rebuilds a downstream decision spreads the original (`{...decision, messages}`) so fields it did not mean to change survive. In Python, distinct decorators per mode; in Go, distinct interfaces. The names must differ at the registration site.

Smell: a waterfall listener missing `next()` by accident; `bail` where every listener must run; a mode discoverable only from the dispatcher.
Check: per waterfall, a non-delegating listener test asserting downstream did not run.

## Generate the producer/consumer map

Which package produces and consumes each event is generated from source and gated. A hand-written map goes stale.
