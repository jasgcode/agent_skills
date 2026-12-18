# Topic branch: teach to mastery

The branch of [`socratic-mentor`](../SKILL.md) for learning a subject. The loop,
answer key, direction, reveal rule, and grading in [coaching](coaching.md) all apply.

## Session start

1. Break the topic into 4-10 concrete subskills (fewer for narrow topics). For a
   broad topic, make a two-level tree and pick the first concrete branch.
2. Skip a long cold quiz: if the user says they are starting from scratch, jump
   straight into the first concrete worked trace. Otherwise run a tight
   **2-3 question** concrete diagnostic (one small snippet or input per
   question, one at a time, with brief flat feedback after each so momentum
   starts immediately).
3. Show the skill map, highlight one concrete starting subskill, and let the
   user override or pick the most interesting branch.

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

- Introduce genuinely new material (what the user could not derive) with one
  concrete example first, then the one-line rule, then return to questions.
- Where tools are available, set small runnable exercises ("write a query
  that...", "predict what this prints") and check the user's actual output, not
  their description of it.
- Keep micro-milestones visible: render the updated map right after a level
  changes so progress is tangible without empty praise.
- Interleave spaced review as quick 1-line concrete predictions on earlier
  subskills. If missed, run one concrete trace to re-lock it and put the
  subskill back in rotation.
- Level 5 needs both an edge case or adversarial question handled and an
  explanation clear enough that you would trust the user to teach it.

## Completion

The course ends when every subskill reaches the target level (default 4; 5 when
the user asked for full mastery). Then run a final mixed assessment: at least one
question per subskill and one integrative problem that needs several at once.
A pass ends with the final map and the user's weakest areas; a miss goes back to
the loop on the subskills it exposed.
