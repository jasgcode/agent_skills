# Revert and Replan

When a delegated run (an agent, a subagent, a large generated change) misses, revert to the last good state, fix the plan or prompt that produced the miss, and run again from a fresh context. The plan is what you edit; the output is regenerated from it.

**Why:** Correcting a bad run through follow-up prompts stacks fixes on a wrong premise. The context still carries the failed attempt, the agent defends it, and the result is a diff nobody planned. Regenerating from a corrected plan is cheap, leaves a clean diff, and the plan records what changed and why.

**Pattern:**
- Commit or checkpoint before each delegated run, so a last good state exists
- Name the miss as a gap in the plan: a missing constraint, a wrong assumption, an unstated file or interface
- Fix the plan, revert the run, and start a fresh context with the corrected plan
- Patch in place only when the miss is small and local (one wrong value, a typo) and the rest of the run is sound
- When the same gap shows up across plans, it is a lesson: encode it per **encode-lessons-in-structure**

**Signal:** the second follow-up correcting the same run. Stop patching and replan.

**Irreversible effects:** where the run's effect cannot be reverted (a robot motion, a sent message, a migration on shared data), the replan happens before the run: check the plan, then execute it.
