# Deliberate comprehension: build plan

**Goal:** Build the skill in [the approved design](../specs/2026-12-23-deliberate-comprehension-design.md) and extend the two skills it uses.

**Constraints:** every `SKILL.md` stays under 150 words. Progress never goes in a project. No script. Project code is never changed.

| # | Task | Files | Done when |
| --- | --- | --- | --- |
| 1 | New skill | `deliberate-comprehension/SKILL.md`, `references/choosing.md`, `references/sessions.md` | Validator passes |
| 2 | Teach one part of a codebase | `adaptive-study-coach/SKILL.md`, `references/guide.md` | Validator passes, other sections unchanged |
| 3 | Explain from memory | `socratic-mentor/SKILL.md`, `references/explain.md` | Validator passes, topic and diff procedures unchanged |
| 4 | Docs | `README.md`, `docs/learning-design.md` | Links resolve |
| 5 | Try it with fresh agents on a COSI copy and a scratch progress folder | none | The cases below pass |
| 6 | Sync | links in `~/.claude`, `~/.codex`, `~/.cursor` | A second dry run proposes nothing |

## Cases for task 5

1. First run, with no hint about what matters: the real-time loop is in the deep level.
2. Weak recall: the gap gets fixed and no new part starts.
3. "Too much": one smaller step on the same example, and no question.
4. A learned part's behavior changed since the saved commit: it gets a refresh.
5. Blend: the user explains first, then gets one follow-up at a time.
6. Ordinary coding requests and one-off questions do not start a session.

## Likely trouble

- The opening line gives away the answer the user is about to recall.
- The saved commit no longer exists after a rebase.
- The named teaching skills are missing in another host.
- The progress folder cannot be written.
- A part is marked learned after the agent explained it.
