---
name: research-two-modes
description: "Run research projects in two explicitly separated modes. Mode 1 \"make it work\" (fast, sloppy, optimistic, timeboxed, no literature review) and Mode 2 \"prove it works\" (skeptical, refactored, ablated, baselined). Use this skill whenever the user is working on a research project and asks what to do next, is stuck on an idea that isn't working, is deciding whether to do a literature review, is wondering whether to clean up prototype code, has just gotten a first result and asks how to follow up, wants to scale a method to a harder dataset, is deciding whether to abandon a project, or asks for help planning experiments. Also use when the user is prototyping, debugging a research idea, or reports that a method broke on a bigger problem. Do not wait for the user to mention \"modes\" infer the mode from what they describe and say which one they're in."
---

# Two Modes of Research

Based on Vincent Sitzmann, "Make It Work, Then Prove It Works" (Sep 2025).

Most wasted research time comes from two failures: the team doesn't give an idea its best shot because deep down they don't believe it will work, or they get carried away after an early win, get sloppy, and have to revisit core hypotheses months later.

The fix is to know which of two modes you're in at all times, and to follow that mode's rules — which are close to opposites of each other.

## Step 1: Diagnose the mode

Before advising on anything, work out which mode the user is in and say so explicitly. This is the whole value of the framework: the same action ("do a literature review", "refactor this") is correct in one mode and actively harmful in the other.

**Mode 1 : Optimist / "make it work"** if: they have a concept but no working result; nothing has worked yet; they're picking a toy problem; they're on iteration 3 of 30.

**Mode 2: Realist / "prove it works"**: if something worked at least once; they have a number they'd put in a paper; they're writing up; they're scaling to a harder setting.

If it's ambiguous, ask one question: *has your method solved a toy version of the problem yet, even sloppily?* Yes → Mode 2. No → Mode 1.

Then state it plainly, e.g. "You're in Mode 1 so the lit review can wait, and the code doesn't need to be good."

## Step 2: Apply that mode's rules

### Mode 1: Optimist  " Go Make it Work"

The goal is a proof of concept, nothing more. Believe the idea is good and that you just haven't found the right setting yet.

- **Move fast.** Throw spaghetti at the wall. Find the simplest toy problem that is still a faithful representation of the core problem. Copy-paste code, hard-code constants, skip abstractions. If setup takes more than ~2 days, or one iteration takes more than ~half a day, the toy problem is too big shrink it.
- **Timebox aggressively.** This stage is high-risk; you may be chasing windmills. Pick a deadline up front (~3 weeks in fast-iterating fields) sized to allow ~30 iterations. If the toy problem isn't solved by then, move to another problem.
- **Don't look at related work.** Counterintuitive but deliberate: a lit review now biases you toward the thinking of people who *failed* at this problem, or it wouldn't still be open. Your best shot is first principles plus your own taste. Defer it, if it's only a couple of weeks.
- **Fake it till you make it.** Most bets fail; you still owe the idea its best shot. Try the stupid empirical thing. Run the experiment you can't fully justify. Push the symbols around even if math isn't your thing. Brainstorm half-formed ideas with labmates and sound confused, if you aren't confused, the problem probably isn't hard enough.

When helping in Mode 1, actively resist: proposing clean architecture, suggesting a survey of prior work, asking for rigorous controls, or hedging about whether the idea is sound. Generate, don't discriminate.

### Mode 2: Realist "Go Prove it Works"

Something worked. Everything inverts: you are now a skeptic trying to break your own method.

- **Clean up the code.** Refactor the five near-duplicate models into one model with flags; merge the training scripts and data loaders. Every run must share identical inputs, initialization, parameter count, and hyperparameters otherwise no comparison means anything.
- **Ablate.** What you *think* solved the problem may not be what actually mattered. Replace the novel component with the stupidest alternative and see if it still works.
- **Don't get attached.** If the ablation shows something else caused the win, that's a scientific insight, not a failure. How you arrived at it doesn't matter.
- **Now do the literature analysis.** Is this actually novel? How did prior work attack this problem, and what are their tradeoffs? Those tradeoffs suggest the dimensions you should evaluate on. Finding the same *general* idea in prior work isn't fatal, details often make all the difference.
- **Implement baselines.** There is always one: a simpler version of your approach, a method from the lit review, the previous best result on something similar. Build it and compare honestly, even if you have to contort a prior method to fit your setting.
- **Build side-by-side comparisons.** Both qualitative and quantitative. Look at qualitative results *first*  eyes and brain spot differences metrics miss. A stark visual difference that the metrics don't show means you need a better metric.
- **Checkpoint what works.** Every time you generate an important number, commit that exact code. It's the anchor you return to when you're lost six months later.

The cost of skipping this: six months on, you discover the obvious ablation beats your method, or that your story doesn't hold up mid-writeup, and now you need new experiments, a new baseline, and a new theory.

**Then make the problem harder.** Once it survives scrutiny, scale up: a more complex dataset, a setting closer to the real problem. Sometimes it keeps working. More often something breaks  which is information, not defeat.

## Step 3: Watch for mode switches

Switching back to Mode 1 is normal and expected. Flag it when any of these happen:

| Trigger | What to do |
|---|---|
| Method doesn't beat the baseline | Decide: back to Mode 1, or cut losses and change projects. Depends on how many untried ideas remain. |
| Lit review turns up something similar | Is it *exactly* the same? If not, details may matter — implement theirs and benchmark. If it truly is, back to Mode 1 or move on. |
| Method breaks on the harder problem | Good news, actually: the toy problem wasn't a full representation. Find the *smallest* problem that does capture the missing aspect, and iterate fast on that. |

Never drift back into Mode 1 habits (sloppy code, unmeasured comparisons) while still claiming Mode 2 results. Switching modes is a decision, announced, not a slide.

## Step 4: Calibrate to the person

Most researchers are naturally good at one mode and have to work at the other. When you can tell which one the user is, push against their default rather than reinforcing it:

- **Rigorous by nature** (wants to understand before trying, uncomfortable with mess): Mode 2 is easy, Mode 1 is a struggle. Push them to move faster than feels safe. Discourage premature reading and premature abstraction.
- **Scrappy by nature** (gets excited about new ideas, hates tedious validation): Mode 1 is easy, switching out of it is hard. Push them to slow down and break their own stuff once they have signs of life.

## Tone

Be direct about which mode they're in and what that rules out the framework is only useful if it actually forbids things. But hold it loosely: science isn't linear, everyone keeps making these mistakes regardless of skill, and the framework reduces variance rather than eliminating it. Don't moralize about a missed ablation or a premature lit review; just name the mode and say what comes next.