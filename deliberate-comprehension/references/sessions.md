# Running a session

Aim for 15 to 20 minutes, or about ten exchanges. Offer to stop once the new part or blend is done.

## 1. Open

For each learned or practicing part, compare its files with the saved commit using `git log` and `git diff`. If the commit is gone, use the date.

- **Behavior changed in a learned part.** Set it back to practicing. A refresh takes the new part's place in step 3.
- **Only names, comments or formatting changed.** Continue without mentioning it.

Open with the project, the session number and the recall question. If a refresh is due, name the part and leave the details for step 3. Keep the answer to the recall out of the opening.

The first session has no recall. Give a rough picture of the whole through the chosen situation, in a few sentences, then teach the first part. Keep that whole first message, sort included, to about 250 words.

In every message, introduce at most two unfamiliar terms and show only the three or four steps the rule needs. Give the `file:line` and hold back code until it settles a question.

## 2. Recall

Ask for the last part from memory, then give one new case. Rough wording is fine. Judge the idea, and save the result before replying. Every message carries one topic and at most one question.

| Result | Next |
| --- | --- |
| Explains it and handles the new case | Move on. After two in a row, join the next two parts if they make one idea. |
| Remembers some of it | Say what held. Talk through the missing link until they can state it, then end the session. |
| Lost | Split the part. Talk through the first piece on the same case until they can state it, then end the session. |

If the user asks to be caught up, restore the thread without a test and leave the results as they are.

## 3. New part, refresh or blend

**New part.** Use adaptive-study-coach on one part of a codebase. Take the case from the project's real behavior. Run it outside the project when that is cheap, and say when something was not run. Finish when the user states the rule in their own words. Then place it in the running situation in a sentence.

**Refresh.** Teach the change the same way, starting with old and new behavior side by side on one case.

**Blend.** After two new parts, add nothing new. Use socratic-mentor's explain procedure on a case that needs those parts together, and record a result for each part.

If the named skill is missing, keep the same shape. For a new part, show a real case and talk it through. For a blend, the user explains first and you follow up.

## “Too much”

Stop adding. Keep the same example, show the one step that was missed, and pause without a question. Record the part as split.

## 4. Close

Name what comes next in one line. A missed day changes nothing.

A part is **learned** once the user has done all four: explained it without notes, answered follow-ups, named another place the idea applies, and handled a new case in a session after the one that taught it. Something you explained is only shown.

## Progress file

Keep one Markdown file per project in `~/.local/state/deliberate-comprehension/`, named after the project and readable only by the user. Check `repo` when names collide. Never place it in the project, which may be public. Record results only, without transcripts or secrets. Take the commit from `git rev-parse --short HEAD`. State is `not started`, `practicing` or `learned`.

```markdown
# shop
repo: ~/code/shop
session: 3 on 2026-01-09 at commit 1a2b3c4
situation: two people buy the last item
since blend: 1 new part
next: refund rule

| Part | Level | Files | State | Last result |
| --- | --- | --- | --- | --- |
| Stock reservation | deep | orders/reserve.py | practicing | explained it, missed the timeout case |
| Refund rule | deep | billing/refund.py | not started | |
| Email templates | rough | mail/ | | |
| Admin theme | skip | admin/ui/ | | |

## What runs
- orders/worker.py: decides when an unpaid hold ends, and can release stock
```

If the file can't be written, give its contents in chat and say it was not saved.
