# Scoped registration

One process, several agents or tenants with different tools, prompts, restrictions.

## Two levels, flat

A contribution is global (visible to all) or scoped (owned by one scope key). No third level, no inheritance.

- Scope key: opaque, compared by identity. A live agent is the key of its own scope.
- Scoped context: registrations through it are scope-visible and scope-lifetime; one fact drives both.
- Shadowing: a scoped registration replaces its same-named global for that scope. This is the per-agent persona mechanism.
- Restriction: filters the global set for one scope by intersection. Scope-local registrations merge after the filter. A filtered-out global is absent from the prompt and refuses execution ([enforcement.md](../patterns/enforcement.md)).
- Setup window: after the scope exists, before anything is published or the first prompt assembles. Setup registers; driving comes later.

## Lineage is data

Parent/child facts (`parentSession`, delegation depth) are fields. Visibility ignores them. Subtree behavior reads lineage data. Once child scopes inherit, every lookup is a tree walk and every restriction is ambiguous; keeping lineage as data is what holds the model at two levels.

## Scoped dispatch

An event about one agent's activity dispatches with that agent's carrier; the filter admits global listeners plus the subject's own. An event about a registry itself (tool added) is unfiltered.

Smell: a parent-scope pointer consulted during lookup; a restriction as a growing allowlist; a scoped registration outliving its scope.
Check: register scoped, dispose the scope, assert gone. Register global and same-named scoped; scoped wins inside, global outside.
