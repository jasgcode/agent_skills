# Never Block on the Human

The human supervises asynchronously. Agents must stay unblocked: make reasonable decisions, proceed, and let the human course-correct after the fact. Code is cheap. Waiting is expensive.

**Why:** Every permission pause stalls the pipeline and makes the human the bottleneck. Since code changes are reversible and reviewable, a wrong decision usually costs less than blocking.

**Pattern:**
- **Proceed, then present.** Do the work, show the result. Don't ask "should I do X?" Do X, explain why.
- **Reserve questions for genuine ambiguity.** Ask only when you truly cannot infer intent from context.
- **Keep fixes within scope.** Resolve problems necessary to complete the task; report unrelated findings separately.
- **Supervision is async.** The human reviews plans, diffs, and changes on their own schedule. Design workflows for review-after-the-fact.
- **Code is cheap, attention is scarce.** A wrong implementation costs minutes to fix. A blocked agent costs the human's attention to unblock.

**Boundaries:**
- **Reuse authorization** already established for the action and scope. Honor explicit checkpoints and host permission requirements.
- **Missing authorization:** Before destructive or external actions without the required authorization, complete independent preparation and ask for approval of the concrete action. External messages require explicit authorization.
- **Reversible work within scope** (write code, edit notes, prepare a diff) should proceed without blocking.
- **Product direction** comes from the human; *execution* should not block.
