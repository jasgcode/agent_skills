# Catch up

Give the person enough context to make the next move without rereading the thread. In an engineering workspace, default to the active task. A named branch, PR, incident, experiment, or time range takes precedence. Distinguish “what was I doing?” from “what has the team changed since then?”

If the depth of a recap is unclear, use the understanding skill when available in read-only mode. Verify the actual work separately.

## Find the live question

1. Start with the latest goal, constraints, and corrections. Find the last concrete result and the question it left open. Reuse a distinctive cue the person already saw, such as a value, failing example, figure, or phrase.
2. Check whether the work still matters. Compare the old plan to the nearest current evidence you can read. For engineering, use the checks below. For research, compare the latest result to the hypothesis. For a lesson, distinguish what the learner demonstrated from what was merely shown.
3. Prefer current evidence over stale notes. Distinguish local, published, and verified states. If a fact that changes the recommendation is unavailable, say exactly which one. If the target itself is unclear, ask for the smallest missing pointer. Do not invent progress.

## Reconstruct engineering work

Follow only the evidence that could change the answer. Stop once the goal, present state, and next move are clear.

- **Returning to a checkout.** Identify the active branch or detached commit and working directory. In Git, start with `git status --short --branch`, `git diff --stat`, and `git diff --cached --stat`. Inspect the relevant hunks, new files, and nearby tests. If the thread points elsewhere, check `git worktree list` before assuming the work disappeared. Separate unrelated edits and avoid guessing authorship.
- **Feature or PR.** Recover the intended behavior from the task or issue. Compare the branch with its actual target from their common ancestor. Check whether the target already solves the problem or changed an assumption underneath the patch. Use current review threads and CI for the PR revision when available. Distinguish what exists locally, what's pushed, what's merged, and what's deployed. A green check on an older commit leaves newer edits unverified.
- **What changed since a checkpoint.** Anchor the comparison to the requested time, last known commit, or prior handoff. Identify the changes that affect the user's work, including changes from others. If only local refs are available, label that limit. Never treat a clean checkout as proof that nothing happened upstream.
- **Debugging or incident.** Trace one failing input from expected to observed behavior. Find the last known good point and first confirmed divergence. Say which explanation remains a hypothesis and name one check that would distinguish it from the nearest alternative. Use existing traces and results for a recap.

For a checkpoint, include the branch or worktree when it matters, the exact symbol or failing case, what was actually verified, and the next check with its expected signal. Keep secrets and raw logs out.

## Give the shortest useful return

Lead with the present situation and why it matters. Connect the last result to the remaining uncertainty, then give **one concrete next move** and what it would tell us. Put the most useful link or location beside the fact it supports. Aim for a few sentences that scan in about 15 seconds. Omit chronology, tool logs, unrelated work, and decisions already made.

- **Done or superseded.** Give the evidence and recommend leaving it there. Flag any consequential loose end. Do not manufacture a task.
- **Blocked.** Name the blocker. If a decision is genuinely needed, give the recommendation and the one tradeoff that could change it.
- **Overwhelmed or mid-lesson.** Stay with the same case. Recover the last shared fact and the single relationship in play. Stop before new material, a quiz, or a menu.
- **Pausing.** Leave a short return cue in chat with the exact point to reopen, the last observed state, and the next check. Use an existing authorized handoff location if requested.

“Catch me up” by itself authorizes inspection and a recap. Use read-only queries. Leave files, Git refs, PRs, issues, messages, processes, and saved progress alone. If the user also asks to continue, give a brief orientation and carry on with the requested work within its scope.

## Example returns

**Back on a feature branch** — The worker now retries timed-out jobs. PR #81 passed CI before the local change to `retryDelay`. The remaining question is whether that change respects the retry cap. Run the timeout test with the cap set to two and check that no third attempt starts.

**After a debugging detour** — We’re trying to prevent duplicate shipping labels. The retry test printed two labels for order 42 after the worker crashed. Check whether the second call still carries ID 42. That tells us whether the worker or the printer lost track of the order.

**After a study break** — We’re trying to explain why the spam folder contains so much good mail. We counted nine spam messages in it. The missing piece is how many legitimate messages entered that same folder.
