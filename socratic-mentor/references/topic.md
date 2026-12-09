# Topic branch: teach to mastery

The branch of [`socratic-mentor`](../SKILL.md) for learning a subject. The loop,
answer key, direction, reveal rule, and grading in `SKILL.md` all apply.

## Session start

1. Break the topic into 4-10 concrete subskills (fewer for narrow topics). For a
   broad topic, make a two-level tree and pick the first branch to work on.
2. Tell the user you will start with a few questions, one at a time, to see what
   they already know.
3. Run a diagnostic: 3-5 questions spanning easy to hard, placing the user per
   subskill. Teach nothing until the diagnostic is done; its answers also decide
   the starting direction (bottom-up for unfamiliar subskills, top-down for
   familiar ones).
4. Show the skill map and propose where to start. The user may override.

## Skill map

Track each subskill on six levels:

    0 unaware   1 heard of it   2 can follow along
    3 can do with help   4 can do independently   5 can teach it, handles edge cases

Render the map after every level change and on "show progress":

    Topic: <topic>                          overall: ██████░░░░ 58%
    ─────────────────────────────────────────────────────────────────
    subskill A            [████████░░]  4/5  independent
    subskill B            [██████░░░░]  3/5  <- current focus
    subskill C            [██░░░░░░░░]  1/5
    ─────────────────────────────────────────────────────────────────

## Teaching

- Introduce genuinely new material (what the user could not derive) in a few
  sentences, as a frame, then return to questions.
- Where tools are available, set practical exercises ("write a query that...",
  "predict what this prints") and check the user's actual output, not their
  description of it.
- Interleave spaced review: re-test earlier subskills without warning. A failed
  review lowers the level and puts the subskill back in rotation.
- Level 5 needs both an edge case or adversarial question handled and an
  explanation clear enough that you would trust the user to teach it.

## Completion

The course ends when every subskill reaches the target level (default 4; 5 when
the user asked for full mastery). Then run a final mixed assessment: at least one
question per subskill and one integrative problem that needs several at once.
A pass ends with the final map and the user's weakest areas; a miss goes back to
the loop on the subskills it exposed.
