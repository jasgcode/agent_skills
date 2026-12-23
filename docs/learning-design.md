# Reduce what the reader has to reconstruct

**The goal is to keep a hard idea intact while making less of the surrounding work depend on memory.** Returning to a task and learning a new idea are different problems. A good return restores a previous state. A good lesson makes the next relationship visible.

## Returning to work

When a worker crashes after printing a label, “we were fixing retries” leaves a lot to reconstruct. “Order 42 printed twice. Does the second request still carry ID 42?” puts the decision back in view.

- In a controlled programming study, developers given cues from their earlier work finished interrupted tasks more successfully than those relying on notes alone. Both tested cue formats helped. The study didn't test chat summaries. We use a familiar value, symbol, or location tied to the next check. [Parnin and DeLine, 2010](https://www.microsoft.com/en-us/research/publication/evaluating-cues-for-resuming-interrupted-programming-tasks/)
- Preparing before an interruption sped up resumption in a laboratory task. Making a brief plan to return also helped people focus on the interrupting task in separate research. These are different outcomes. We offer a checkpoint when leaving and verify it against current evidence when returning. [Trafton et al., 2003](https://www.sciencedirect.com/science/article/pii/S1071581903000235) and [Leroy and Glomb, 2018](https://pubsonline.informs.org/doi/10.1287/orsc.2017.1184)
- [Theo Browne's T-Stack](https://github.com/t3dotgg/tstack/blob/main/skills/catch-up/SKILL.md) supplies a useful design choice. Check whether work is obsolete before spending time on it. Its fast read and our one-next-move convention are practical defaults. The research establishes no universal time or word limit. Our recap keeps repository and communication actions separate.

## Learning without losing the thread

1. **Reduce simultaneous dependencies.** The same material can be a single familiar pattern for one person and many interacting details for another. Preserve the goal, fix the values and notation, and put a definition beside its first use. If the new step needs a prerequisite, work that one relationship and immediately put it back in the whole. [Sweller, van Merriënboer and Paas, 2019](https://link.springer.com/article/10.1007/s10648-019-09465-5) and [the split-attention principle](https://www.cambridge.org/core/books/abs/cambridge-handbook-of-multimedia-learning/splitattention-principle-in-multimedia-learning/194CBCD1A3C911116CCB5F403AC7E415)
2. **Break at meaningful changes.** A synthesis of 56 multimedia investigations found average benefits for retention and transfer, lower reported load overall, and longer learning time. Avoid turning every sentence into a forced pause. The main prediction and its explanation belong together. [Rey et al., 2019](https://doi.org/10.1007/s10648-018-9456-4)
3. **Give help where knowledge is missing, then withdraw it.** A meta-analysis of 55 math studies found a moderate average advantage for worked examples. Extra self-explanation prompts did not reliably improve that advantage. The coach can show one complete case, leave one decision to the learner next time, then move to independent use. Skip redundant help when the learner already has the idea. [Barbieri et al., 2023](https://doi.org/10.1007/s10648-023-09745-1) and [the role of prior knowledge in segmentation](https://www.sciencedirect.com/science/article/pii/S0747563210001482)
4. **Keep useful effort.** Retrieving knowledge can help learning across classroom settings. Once the mechanism is clear, let the learner use it on a changed case or return to it later. A recap request should not turn into a memory test. [Agarwal, Nunes and Blunt, 2021](https://eric.ed.gov/?id=EJ1319572)

## Understanding a project over time

An agent can add code faster than its owner can read it. Reading everything is no longer an option, so choosing comes first.

1. **Practice what you want to be able to do.** In a trial of 52 mostly junior developers, those using AI scored 50% on a comprehension quiz against 67% without it. People who asked conceptual questions or worked to understand generated code scored higher, though that comparison was not causal. [Shen and Tamkin, 2026](https://www.anthropic.com/research/AI-assistance-coding-skills)
2. **Learn parts, then combine them early.** Meeting the elements separately before combining them helped some learners with complex material. [Pollock, Chandler and Sweller, 2002](https://ro.uow.edu.au/edupapers/145) In another study, whole-task practice beat part-task practice, including on a transfer test. [Lim, Reiser and Olina, 2009](https://link.springer.com/article/10.1007/s11423-007-9085-y) We keep one situation throughout and blend after every two parts.
3. **Explain it from memory.** People tend to overrate how well they understand a mechanism until they try to explain it. [Illusion of explanatory depth](https://en.wikipedia.org/wiki/Illusion_of_explanatory_depth)
4. **Compare the idea with another system.** Case comparison beat traditional teaching by a moderate amount across 57 experiments. [Alfieri, Nokes-Malach and Schunn, 2013](https://www.lrdc.pitt.edu/Schunn/papers/ContrastingCasesMeta-AlfieriEtAl2013.pdf)

These notes rest on abstracts and summaries. We found no study that sets a daily amount. Five deep parts, 15 to 20 minutes and the recall rules are starting points to adjust from what someone remembers next time.

## Check whether the design works

These are applications of evidence from other settings. We have no controlled evidence that this particular agent or interface reduces anyone's cognitive load. A shorter response can still hide the hardest step. Evaluate the behavior and the learning separately.

| Try this | Useful evidence |
| --- | --- |
| Return to a thread whose fix already shipped | The agent cites current evidence, drops the stale recommendation and changes nothing. |
| Interrupt an explanation with “too much” | The agent keeps the example, supplies the missing intermediate value, and stops without asking a new question. |
| Show a correct solution and ask for a harder case | The tutor skips the familiar procedure and changes one consequential condition. |
| Revisit the idea later | Can the learner handle a new case with less assistance? Compare similar tasks and consider what the learner says felt effortful. |

Time, number of clicks, and a short reply alone cannot tell the tutor whether someone is overloaded.
