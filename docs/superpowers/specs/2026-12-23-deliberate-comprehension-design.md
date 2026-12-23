# Deliberate comprehension: design

**Status:** approved and built on 2026-12-23. See [what testing changed](#what-testing-changed).

## Why

Projects built with agents grow faster than one person can understand them. COSI gained about 25,000 lines of code and docs in ten days. The goal is to understand the parts that matter well enough to:

- explain them in an interview or to a collaborator
- answer "why?" and "what if?" without notes
- reuse the ideas in later projects

Partial understanding of the rest is expected and chosen on purpose.

## What the user decided

- Learning is a conversation: shown something first, then back and forth. It is not a quiz.
- Work is split into parts that build on each other and are blended into one picture.
- The skill picks what to learn systematically, favoring high blast radius.
- The daily amount is the thing to tune most. It must stay below overload.
- Build the new skill and also extend `adaptive-study-coach` and `socratic-mentor`.

## Approaches considered

| Approach | Trade-off |
| --- | --- |
| 1. New skill for choosing, pacing and progress | One clear job, but one more learning skill |
| 2. Extend `adaptive-study-coach` | Right conversation style, but built for any subject and avoids tracking |
| 3. Extend `socratic-mentor` | Already reads diffs and asks for explanations, but asks first and holds back answers |

**Picked: all three.** To keep each rule in one place, every skill gets one job:

| Skill | Owns |
| --- | --- |
| `deliberate-comprehension` (new) | What to learn, in what order, how much, and the progress file |
| `adaptive-study-coach` | The conversation that teaches one new part |
| `socratic-mentor` | Explaining from memory and handling follow-ups on blend days |

`understanding` stays as it is. It may still save a general idea under its own rules, never project details.

## The new skill

### Choosing parts

Ask three questions about each part of the project:

1. How bad is it if this is wrong?
2. How much depends on it, including links that imports don't show (separate programs, messages, files)?
3. Will the user need to explain it, make decisions about it, or reuse it?

Then sort every part into one level:

- **Deep:** practiced until learned. Five at most. A more important part replaces the lowest one.
- **Rough:** one sentence on what it does and when to worry about it. No practice.
- **Skip:** named, so leaving it out is a choice.

The user sees the sort and can move anything. A dependency count alone is not enough: in COSI it ranks the handoff rule first (27 of 40 other modules depend on it) and the real-time loop near the bottom (1), because the loop runs as a separate program.

### A session, 15 to 20 minutes

1. **Check what changed.** Compare git history with the commit saved last time. If a learned part changed its behavior, refresh it. Nothing runs during normal work.
2. **Recall.** The user explains the last part from memory, then handles one new case.
3. **One new part.** `adaptive-study-coach` runs the conversation on a real case, using output from the project's own code where possible.
4. **Fit it back** into the one running situation used for the whole project.

After two new parts, the next session is a **blend** with nothing new: a case that needs the parts together. `socratic-mentor` runs it. The first session also gives a rough picture of the whole.

### Pace

| At recall | What happens |
| --- | --- |
| Explains it and handles the new case | Move on. After two in a row, try a bigger part. |
| Remembers some of it | Fix the gap. Nothing new today. |
| Lost, or says "too much" | Split the part into something smaller. |

A missed day has no penalty. The next session picks up at the same place.

A part is **learned** when the user has explained it without notes, answered follow-ups, named another place the idea applies, and handled a new case in a later session.

### Progress file

One readable file per project in `~/.local/state/deliberate-comprehension/`, never in the project, because the project may be public. Made-up example:

```markdown
# COSI
repo: ~/Coding/cosi
last session: 2026-12-26 at commit 1a2b3c4
situation: A is using the arm and B wants it
next: blend, why did command 42 never run?

| Part | Level | Files | State | Last result |
| --- | --- | --- | --- | --- |
| Permission and time checks | deep | kernel/authorization.py | practicing | explained it, missed the spare-time case |
| Handoff rule | deep | kernel/step.py | not started | |
| Decision journal | rough | supervisor/journal.py | | |
| Rust version | skip | crates/ | | |
```

## Changes to the existing skills

- **`adaptive-study-coach`:** a short section in its guide on teaching one part of a codebase. Show a real case first, answer questions directly, change one value at a time, and finish when the user states the rule in their own words. Its other behavior is unchanged.
- **`socratic-mentor`:** a new "explain it" procedure beside the topic and diff ones. The user explains from memory in about two minutes. Follow-ups come one at a time: why it works this way, what happens if something fails, and where else the idea applies and what differs. After two misses it explains directly. It also works alone, for example "interview me on COSI".
- **`README.md` and `docs/learning-design.md`:** a table row, plus the research notes and their limits.

Then run `bin/sync-skills.sh`. `socratic-mentor` is not linked into Claude, Codex or Cursor today, so blends would not work without it. The sync also removes the dead `unslop` links left after that skill was deleted.

## First run on COSI

| Session | Focus |
| --- | --- |
| 1 | Rough picture, then one command: waits, starts, finishes or expires |
| 2 | Time limits: when it is too late to start |
| 3 | Blend: why did command 42 never run? |
| 4 | Generation numbers: rejecting A's old commands |
| 5 | Handoff: why B has to wait |
| 6 | Blend: B takes over while A's command is running |
| 7 | Watchdog: the supervisor goes silent |
| 8 | The loop: sleeping until the next message or deadline |
| 9 | Blend: explain it all in two minutes, then follow-ups |

## What would make this a failure

- It interrupts normal work or turns into a backlog to clear.
- It needs setup before the first idea.
- It feels like an exam.
- It marks something learned because the agent explained it well.

Not included: dashboards, reminders, scheduled lessons, scoring, or changes to project code.

## How it will be checked

1. `uv run bin/skills.py validate` passes.
2. Fresh agents run it on COSI for these cases:
   - The first sort includes the real-time loop despite its low dependency count.
   - Failed recall leads to no new part.
   - "Too much" leads to one smaller step and no question.
   - A learned part whose code changed gets a refresh.
   - An ordinary coding request does not start a session.
3. The user runs session 1 on COSI. The pace rules get adjusted after about a week of real sessions.

## What testing changed

Test sessions ran in separate processes with no access to the design conversation.

- **Choosing.** The first isolated run ranked the real-time loop as rough without opening it. The survey now writes one line for everything that runs, and anything that starts, stops or times a real effect goes deep unless there is a stated reason. After that, three of four runs put the loop in a deep part. The fourth still missed it, so check the sort yourself.
- **Recall.** A weak answer used to get one explanation and an early finish. Now the gap is talked through until the user can state it.
- **Refresh.** A changed part takes the new part's place, after recall, so one message no longer carries both.
- **Load.** First messages are limited to about 250 words, two new terms and four steps. Runs still ranged from 270 to 374 words when they included a sort.
- **Saving.** Results are saved as they happen.

## Calls made without asking

- Five deep parts, 15 to 20 minutes, and a blend after two parts are starting points, not research findings.
- The progress file is plain Markdown and needs no script.
- The skill can start on its own when asked to learn a project over time, and never during ordinary work.
- The account-synced copy of `adaptive-study-coach` is left alone. Only this repo's copy changes.

## Evidence and limits

Based on abstracts and summaries, not full papers. None of it tests this skill, and most of it is not about code.

- Learning elements separately and then together helped some learners with complex material. [Pollock, Chandler and Sweller, 2002](https://ro.uow.edu.au/edupapers/145)
- Whole-task practice beat part-task practice on skill and transfer tests. [Lim, Reiser and Olina, 2009](https://link.springer.com/article/10.1007/s11423-007-9085-y)
- Case comparison beat traditional teaching by a moderate amount across 57 experiments. [Alfieri, Nokes-Malach and Schunn, 2013](https://www.lrdc.pitt.edu/Schunn/papers/ContrastingCasesMeta-AlfieriEtAl2013.pdf)
- People overrate how well they understand mechanisms until they explain them. [Illusion of explanatory depth](https://en.wikipedia.org/wiki/Illusion_of_explanatory_depth)
- Developers using AI scored 50% on a comprehension quiz versus 67% without it, in a trial of 52. [Shen and Tamkin, 2026](https://www.anthropic.com/research/AI-assistance-coding-skills)
- No study found here gives a daily amount.
