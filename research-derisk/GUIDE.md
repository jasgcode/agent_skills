# Research as a stochastic decision process

## Contents

- [Step 1: Make the plan factor into steps that can fail](#step-1-make-the-plan-factor-into-steps-that-can-fail)
- [Step 2: Attach a probability and a time to each step](#step-2-attach-a-probability-and-a-time-to-each-step)
- [Step 3: Sort by failure rate, not by difficulty](#step-3-sort-by-failure-rate-not-by-difficulty)
- [Step 4: Replace each step with the cheapest probe of that step](#step-4-replace-each-step-with-the-cheapest-probe-of-that-step)
- [Step 5: When something fails, work out why before trying the next thing](#step-5-when-something-fails-work-out-why-before-trying-the-next-thing)
- [Composing with research-two-modes](#composing-with-research-two-modes)
- [How to actually use this in conversation](#how-to-actually-use-this-in-conversation)

Based on Jacob Steinhardt, "Research as a Stochastic Decision Process" (2019).

A project with several parts that all have to work should be approached as a decision process. Each result informs whether the project is worth continuing. The goal is to figure out which action provides the most information per hour.

Sorting by failure rate instead of by difficulty is worth maybe a 2 to 3x speedup. Front-loading the information inside each step is worth much more.

## Step 1: Make the plan factor into steps that can fail

Ask the user to lay out what has to be true for the project to work, if the user is unsure provide your input. Push for steps that are 20 minutes to 2 hours each, phrased so that "it failed" is a thing you could observe. "Set up the pipeline" is not a step. "Confirm the parser produces labels that match the ones in the paper on 200 examples" is.

If they can't name at least three things that could independently sink this, either the plan isn't concrete enough yet or the project is smaller than they think. Both are useful to state.

## Step 2: Attach a probability and a time to each step

Nobody can estimate these well, and should be taken with a grain of salt. Use Steinhardt's buckets, they are enough:

| Feeling | p |
|---|---|
| I'm confident, and I can't see any unforeseen difficulty | 0.95 |
| I'm confident modulo Murphy's law | 0.90 |
| I see the path and every step looks like it should work | 0.65 |
| I have an intuition this is possible but the path is murky | 0.30 |

Time estimates get accurate with practice in a way probabilities don't. Suggest logging estimated versus actual completion time for a few weeks if the user's estimates are wild. About 30% relative error is achievable.

The numbers are a forcing device to make an ordering argument, not a model.

## Step 3: Sort by failure rate, not by difficulty

Two models, two keys:

**Failure can surface partway through.** Treat failure as a Poisson arrival and sort in decreasing order of

    rate = ln(1/p) / t

**Failure only surfaces at the very end.** Then you want to minimize expected time spent before you stop, and an exchange argument gives a closed form: sort in increasing order of

    t / (1 - p)

Compare both rankings. For independent steps with feedback only at completion, multiply each duration by the probability that every previous step succeeded and sum those contributions for expected hours. Put certain successes last among independent tasks. Respect prerequisites.

When the two orderings disagree, that disagreement is the interesting output. It means the answer hinges on whether the step tells you it's broken early or late, which is exactly the thing you can change in step 4. Go make the failure visible earlier and the question dissolves.

Some reference rates, so you can eyeball this without running anything:

| | 30 min | 2 h | 8 h | 24 h |
|---|---|---|---|---|
| p=0.95 | 0.103 | 0.026 | 0.006 | 0.002 |
| p=0.90 | 0.211 | 0.053 | 0.013 | 0.004 |
| p=0.65 | 0.862 | 0.215 | 0.054 | 0.018 |
| p=0.30 | 2.41 | 0.602 | 0.150 | 0.050 |

Note what this says. A half-hour task you're 90% sure of outranks a full-day task you're only 30% sure of. Riskier is not automatically first. Riskier per hour is.

## Step 4: Replace each step with the cheapest probe of that step

This is where the real gains are, and it takes a shift in intent. You are not trying to complete the step. You are trying to find out, for as little time as possible, whether the step can be completed at all.

For each step in the sorted list, ask: what is the cheapest thing I could run that would move me from 0.65 to either 0.95 or 0.05?

Patterns that usually answer that question:

**Subsample first.** Before downloading and parsing 200GB, pull a few thousand examples, look at them by hand, compute the aggregate statistics you're counting on. Most dataset problems are visible in 2000 rows.

**Cheat on the hard component to get a ceiling.** If a system has three interacting parts and one is hard to build, stub it with an oracle version that peeks at the test set or uses information you won't have at deployment. If the system works with the oracle, a good enough implementation will work. If it doesn't work with the oracle, you just saved yourself building the hard part. Choose what to cheat on with the same rate heuristic: if the hard component is itself the main source of uncertainty, cheat on everything else instead and build that one for real.

**Build the baseline early, not at writeup time.** A baseline is a lower bound and a sanity check, and complicated methods lose to simple baselines often enough that finding this out in week 1 rather than month 4 is worth a lot. Ceiling and baseline together bracket the range your real result has to land in, which is what makes the real result readable.

**Brute force before fast.** If there's an easy slow version and a hard fast version, write the slow one, unless the runtime bottlenecks your iteration loop. It de-risks the same way a ceiling does and it gives you a reference output to debug the fast version against.

**For theory, attack your own claim.** Hunt for a counterexample to the intermediate lemma your technique routes through. Better, look for a counterexample to the weakest statement your technique would also prove: if your argument never uses assumption B, then a counterexample under A-without-B kills the whole technique, not just this instance of it. Run simulations before proving anything, checking whether the claim is even true is usually a few lines.

**Shrink the instance.** A simplified version of the problem gives intuition that rules approaches in or out, and ruling out a whole approach is worth far more than one data point.

Then: de-risk everything you can de-risk, and only then execute. Say which of the two you're in. Mixing them is how a de-risking probe quietly turns into three days of implementation.

### The tooling exception

Tooling and infra speed up everything after them, so the naive answer is to build it as soon as you know you'll want it. The catch is that you don't know what the tool should do until you've done the thing by hand a few times, and an early tool is usually the wrong tool. Split the difference: build tooling for the loop you have already run manually more than twice, and not before. Don't let "I should automate this" become the first task in the ordering, it has a high success probability and buys almost no information, so the ordering puts it last for a reason.

## Step 5: When something fails, work out why before trying the next thing

An experiment failing tells you almost nothing on its own. If X is a conceptual approach, "I tried X and it didn't work" is really "I tried one implementation out of hundreds and that one didn't work." That is a nearly worthless update.

So every failure gets a why. The goal is to prune at the level of the approach rather than the instance, because the search tree branches exponentially and you cannot try 10^3 configurations. Pruning one branch at the conceptual level beats a hundred instance-level attempts.

Two questions after any failure:

1. Why did this fail, mechanically?
2. Does that reason apply to the other things I was planning to try?

Question 2 is the one people skip. The classic waste is spending months on five approaches and only then noticing they all died for the same reason, when the evidence for that was in hand after two weeks.

### The bar for declaring an idea dead

Hold this high. These do not count as ruling something out:

- "This doesn't feel like it'll work"
- "I tried a few things along these lines and got discouraged"

Those are small probability updates and they're unreliable. What counts is an argument for why the approach is doomed. If you and the user feel pessimistic, that is a reason to go try to prove the approach can't work, which is a concrete and often quick task. Failing to kill it is evidence, and it is normal to come out of that attempt more optimistic than you went in.

None of this argues for only trying safe ideas. The point of being able to kill ideas cheaply is that it makes low-probability ideas affordable. Someone using this well ends up bottlenecked on generating ideas, not on testing them.

## Composing with research-two-modes

The two skills answer different questions and should be used together.

Two-modes sets the stance: are you an optimist trying to make something work, or a skeptic trying to break something that worked. This skill sets the running order and the shape of each experiment. Do the mode diagnosis first, then the ordering.

In **Mode 1** (make it work), the ordering runs against the 3-week timebox. Sort the proof-of-concept steps by rate, then convert as many as possible into probes. Ceilings and cheating components belong here, they are the purest Mode 1 move: you find out whether the idea has legs without building the idea. The 30-iteration target and the rate ordering are the same instruction from two directions. Both say make each loop cheap and put the scary part early.

In **Mode 2** (prove it works), the things that all have to hold are now claims about the result rather than steps toward it. Sort those by rate too: which check is most likely to invalidate the paper per hour spent? Usually the ablation that replaces your novel component with something stupid, so run that before the polished figures. The "why did it fail" discipline transfers directly to ablations that come back the wrong way.

One real conflict. Two-modes says don't read related work in Mode 1. Steinhardt says buy cheap information about feasibility. Resolve it narrowly: a 20-minute targeted search for a known impossibility result or a paper that already ran your exact experiment is a legitimate de-risking probe and is allowed. A general survey of the area is not, and it still biases you toward the thinking of people who failed at this problem. Search for the thing that would kill you, not for context.

## How to actually use this in conversation

Don't run the full ceremony every time. Most of the time the user says something like "should I set up the eval harness or try the new loss first" and the answer is two sentences of rate reasoning plus a suggested probe.

Reach for the full sort when the plan has four or more steps, when the user is about to commit more than a week, or when they're deciding whether to abandon.

Be willing to say the ordering implies giving up. Expected time under the sorted ordering, next to P(all steps succeed), is often the most useful number in the whole exercise, and it's frequently uncomfortable. Say it anyway.

Don't moralize. Everyone's default instinct here is the naive one, that's why the framework exists. Name the ordering, name the probe, move on.