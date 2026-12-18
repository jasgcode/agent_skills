# Viva branch: own a change before it merges

The branch of [`socratic-mentor`](../SKILL.md) for a specific change the user is
about to merge, adopt, or inherit. The loop, answer key, reveal rule, and grading
in [coaching](coaching.md) all apply. The viva tests the user, never you.

## 1. Resolve the change

Take the base the user names; otherwise the branch's upstream; otherwise the
remote default (`refs/remotes/origin/HEAD`); otherwise local `main` or `master`.
Verify it with `git rev-parse --verify`. Gather `git diff <base>...HEAD`, plus
uncommitted work from `git status --short` when the branch diff is empty. For a
PR, use `gh pr diff`. State exactly what material you selected. Leave out
generated files (lockfiles, build output, vendored code). Docs- or
formatting-only changes have nothing to examine: say so and stop.

## 2. Anchor the intent

Ask the user: "In one or two sentences, what concrete behavior should this
change produce, and what must it not break? (Or say 'start from the code' to
build the intent bottom-up from the first anchor.)" This becomes the yardstick
for `INTENT_MISMATCH` later. If built bottom-up, state the inferred intent after
the first anchor and have the user confirm it.

## 3. Pick the anchors

Name what "dangerous" means in this codebase's domain (auth, money, deletion and
migrations in a backend; state loss and lifecycle in a UI; loss, duplication and
ordering in a pipeline). Then choose 3-5 anchors, ranked by harm if
misunderstood: behaviour changes on dangerous paths, error handling, anything
irreversible, and code paths outside the diff whose behaviour the diff changes.
Read the surrounding code for each anchor and write its answer key.

## 4. Examine

- One anchor and one question at a time, citing `file:line` and quoting the
  relevant lines inline so the user does not have to juggle tabs.
- **Start bottom-up on each anchor**: give one concrete input or state hitting
  `file:line` ("a non-admin sends `POST /refund` with `amount=0` — what happens
  step by step?"), trace the path, then ask for the general invariant or failure
  mode ("what does this guarantee?", "what breaks if this runs twice?").
- **Closed chat, open code**: the user may read, run, and debug the code, but
  not scroll back to an explanation you or another agent gave earlier.

## 5. Watch for intent mismatch

When the user confidently predicts behaviour the code does not have, check the
code once more. If your key holds, record `INTENT_MISMATCH`: either their model
or the code is wrong, and that is a likely bug found before review. Surface it
immediately with the evidence; the user decides which side to fix.

## 6. Receipt

End with one line per anchor and an overall verdict:

    Viva: <branch or PR>  base: <ref>
    OWNED           auth/refund.py:42   non-staff POST is rejected before issue_refund
    NOT_YET         retry.py:17         could not say what happens on the 3rd timeout
    INTENT_MISMATCH queue.py:88         expects at-most-once; code retries on ack loss
    Verdict: NOT_YET (1 anchor to revisit, 1 mismatch to resolve)

The verdict is `OWNED` only when every anchor is `OWNED`. Any `INTENT_MISMATCH`
blocks the merge until resolved; `NOT_YET` anchors get a re-test from a new
angle before the user merges.
