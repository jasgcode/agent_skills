# Agent loop

## Step, turn, round

| Unit | Is | Counted by |
|---|---|---|
| Step | One model request plus the tool calls its response caused | the loop |
| Turn | One drain of admitted input; opens before the first claim, closes when nothing is owed; zero or more steps; durable `turn/start`, `turn/end` | the loop |
| Round | One outer policy iteration containing a turn (goal round, fresh-agent retry) | the policy; round counters ignore unrelated turns |

A harness whose "turn" means both "one request" and "one exchange" cannot state a cap or a cost.

## Inbox

One inbox. Some messages wake the driver; injected context waits for the next one that does. Queued follow-ups, steering, and injected work may share one `running` interval ([state-and-events.md](../patterns/state-and-events.md)).

## One place decides what the model sees

A `pre-step` waterfall picks the messages for the next request. Listeners may rewrite or reject; a rejected first claim still closes a durable zero-step turn so the log records the attempt. Each step reads the prompt sections and tool schemas plugins registered. All of it derives from the log.

## Compaction is a plugin

Pressure is measured on `pre-step`; canonical overflow is caught on request error. Model-free pruning runs before summarization. A retry turn opens only when pruning or summarizing changed the surface; otherwise the original error stands.

## New behavior goes on an extension point

| Goal | Mechanism |
|---|---|
| Model provider | adapter on the model seam |
| Model-facing capability | register a tool; schema joins the prompt |
| Different capability set for one session | a preset ([scoped-registration.md](scoped-registration.md)) |
| Intercept a request, tool, or turn | its live or capability event |
| Model-facing context | `agent.inject()`, lands in the next request |
| Durable state | a new event type; render from the log |
| UI or editor | drive the agent service; render from durable events |

Editing the loop itself means updating the architecture map. First ask which extension point is missing.

Smell: "turn" meaning one request; loop code special-casing one tool.
Check: turn and step counters are separate telemetry fields; a rejected first claim yields a durable zero-step turn.
