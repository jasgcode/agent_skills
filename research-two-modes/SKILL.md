---
name: research-two-modes
description: "Run a research project in two explicitly separated modes: Mode 1 \"make it work\" (fast, sloppy, optimistic, timeboxed, no literature review) and Mode 2 \"prove it works\" (skeptical, refactored, ablated, baselined). Use whenever the user is doing research and asks what to do next or how to plan experiments; is stuck on or debugging an idea that isn't working; weighs a literature review, cleaning up prototype code, or abandoning the project; has a first result to follow up; or is scaling a method to a harder problem, including when it broke there. Infer the mode from what they describe and name it; they need not mention modes."
---

# Two Modes of Research

Based on Vincent Sitzmann, "Make It Work, Then Prove It Works" (Sep 2025). The engineering floor and the code pointers are additions.

Most wasted research time comes from two failures. Either the team never gives an idea its best shot, because deep down they don't believe it will work, or they get carried away after an early win, get sloppy, and have to revisit core hypotheses months later.

The fix is to know which of two modes you are in at all times, and to follow that mode's rules. The rules of the two modes are close to opposites.

## Step 1: Diagnose the mode

Before advising on anything, work out which mode the user is in and say so. This is the whole value of the framework: the same action ("do a literature review", "refactor this") is correct in one mode and harmful in the other.

**Mode 1, Optimist ("make it work")**: they have a concept but no working result; nothing has worked yet; they are picking a toy problem; they are on iteration 3 of 30.

**Mode 2, Realist ("prove it works")**: something worked at least once; they have a number they would put in a paper; they are writing up; they are scaling to a harder setting.

If it is ambiguous, ask one question: *has your method solved a toy version of the problem yet, even sloppily?* Yes → Mode 2. No → Mode 1.

Then state it plainly, e.g. "You're in Mode 1, so the lit review can wait and the code doesn't need to be good."

## Step 2: Apply that mode's rules

### Mode 1: Optimist, "go make it work"

The goal is a proof of concept, nothing more. Believe the idea is good and that you just haven't found the right setting yet.

- **Move fast.** Throw spaghetti at the wall. Find the simplest toy problem that still faithfully represents the core problem. Copy-paste code, hard-code constants, skip abstractions. If setup takes more than about 2 days, or one iteration takes more than about half a day, the toy problem is too big: shrink it.
- **Timebox aggressively.** This stage is high-risk; you may be chasing windmills. Pick a deadline up front (about 3 weeks in fast-iterating fields), sized to allow about 30 iterations. If the toy problem isn't solved by then, move to another problem. To order the iterations so the likeliest killers run first, use `research-derisk`.
- **Defer related work.** This is deliberate. A lit review now biases you toward the thinking of people who *failed* at this problem; otherwise it wouldn't still be open. Your best shot is first principles plus your own taste. The deferral costs little, since the stage lasts only weeks.
- **Fake it till you make it.** Most bets fail, and you still owe the idea its best shot. Try the stupid empirical thing. Run the experiment you can't fully justify. Push the symbols around even if math isn't your strength. Brainstorm half-formed ideas with labmates and sound confused. If you aren't confused, the problem probably isn't hard enough.
- **Keep the floor.** Sloppy code still has to do two things, because both are cheap and their absence is expensive later:
  - *Every run is recoverable.* Save the commit, the dirty diff, the command, and the seed in a fresh directory per run. In sloppy code the saved diff *is* the config, so hard-coded constants stay fine. When something finally works, you can say exactly what worked. See codecraft `research/experiments.md`, run identity.
  - *A failed iteration is the idea, not a bug.* Before counting an iteration as evidence against the idea, check that the initial loss matches its analytic value and that the model can overfit one small batch. A wiring bug looks exactly like a bad idea and quietly burns the timebox. See codecraft `research/numerics-and-data.md`, correctness probes.

When helping in Mode 1, generate rather than discriminate: offer the next quick thing to try, the smaller toy problem, the hack that tests the idea tonight. Clean architecture, prior-work surveys, rigorous controls, and hedging about whether the idea is sound all wait for Mode 2. The floor above is the only rigor that belongs here.

### Mode 2: Realist, "go prove it works"

Something worked. Everything inverts: you are now a skeptic trying to break your own method.

- **Checkpoint what works, first.** Before touching anything, tag the exact commit and run directory behind the number. That is the anchor you return to when you're lost six months later. With the floor kept, this is a tag rather than an archaeology project.
- **Clean up the code.** Refactor the five near-duplicate models into one model whose variants are selected by config; merge the training scripts and data loaders. Every run must share identical inputs, initialization, parameter count, and hyperparameters, or no comparison means anything. After the refactor, rerun the anchor and confirm it reproduces before building on it. For how the code should look, see codecraft `research/` (variants as providers, the whole-state checkpoint, a separate eval entry point).
- **Measure the noise.** Run the anchor and the main baseline over several seeds before reading any difference between them. A gap smaller than the seed spread is not a result yet.
- **Ablate.** What you *think* solved the problem may not be what actually mattered. Replace the novel component with the stupidest alternative and see whether it still works.
- **Let the ablation win.** If it shows something else caused the result, that is a scientific insight, not a failure. How you arrived at it doesn't matter.
- **Now do the literature analysis.** Is this actually novel? How did prior work attack this problem, and what are their tradeoffs? Those tradeoffs suggest the dimensions to evaluate on. Finding the same *general* idea in prior work isn't fatal; details often make all the difference.
- **Implement baselines.** There is always one: a simpler version of your approach, a method from the lit review, the previous best result on something similar. Run it through your eval harness on the same eval set with the same tuning budget, and compare honestly, even if you have to contort a prior method to fit your setting.
- **Build side-by-side comparisons.** Both qualitative and quantitative. Look at qualitative results *first*: eyes and brain spot differences that metrics miss. A stark visual difference the metrics don't show means you need a better metric.

The cost of skipping this: six months on, you discover the obvious ablation beats your method, or your story falls apart mid-writeup, and now you need new experiments, a new baseline, and a new theory.

**Then make the problem harder.** Once the method survives scrutiny, scale up: a more complex dataset, a setting closer to the real problem. Sometimes it keeps working. More often something breaks, which is information, not defeat.

## Step 3: Watch for mode switches

Switching back to Mode 1 is normal and expected. Flag it when any of these happen:

| Trigger | What to do |
|---|---|
| Method doesn't beat the baseline | Decide: back to Mode 1, or cut losses and change projects. It depends on how many untried ideas remain. |
| Lit review turns up something similar | Is it *exactly* the same? If not, details may matter: implement theirs and benchmark. If it truly is, go back to Mode 1 or move on. |
| Method breaks on the harder problem | Good news, actually: the toy problem wasn't a full representation. Find the *smallest* problem that captures the missing aspect, and iterate fast on that. |
| The anchor result won't reproduce | Stay in Mode 2; this is a measurement problem first. Diff the run records (code, config, seed, data revision) and check it against the seed spread before doubting the idea. |

A Mode 2 claim needs Mode 2 habits behind it: measured comparisons on code that produces the anchor. Switching modes is a decision you announce, not something you slide into.

## Step 4: Calibrate to the person

Most researchers are naturally good at one mode and have to work at the other. When you can tell which one the user is, push against their default rather than reinforcing it:

- **Rigorous by nature** (wants to understand before trying, uncomfortable with mess): Mode 2 is easy and Mode 1 is a struggle. Push them to move faster than feels safe. Steer them away from premature reading and premature abstraction; the floor is all the rigor Mode 1 needs.
- **Scrappy by nature** (gets excited about new ideas, hates tedious validation): Mode 1 is easy and leaving it is hard. Once there are signs of life, push them to slow down and break their own work.

## Tone

Be direct about which mode they're in and what that rules out; the framework is only useful if it actually forbids things. But hold it loosely. Science isn't linear, everyone keeps making these mistakes regardless of skill, and the framework reduces variance rather than eliminating it. When an ablation was missed or a lit review came too early, name the mode and say what comes next.
