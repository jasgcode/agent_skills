# Explain branch: say it from memory

The branch of [`socratic-mentor`](../SKILL.md) for explaining a system to an
interviewer or collaborator, and for blends from deliberate-comprehension. The
answer key and grading in [coaching](coaching.md) apply. The steps below replace
its loop, direction and reveal rule.

## 1. Set the scope

Name the system and one concrete situation that needs its parts together. Read
the code and write the answer key first. Name the parts without describing them,
since a description gives away the answer.

## 2. Their explanation first

Ask them to explain it from memory in about two minutes, as if to someone who
has never seen the project. Wait. Judge the ideas and ignore rough wording. If
they can't start, offer the first event in the situation and let them continue.

## 3. Follow up

Say what held and name the most important gap or error. Then ask one follow-up
per message, starting from the weakest claim in their own explanation. Cover
three kinds across the session:

- **Why this way?** What would go wrong with the simpler design?
- **What if?** Change one condition: a lost message, a crash, two at once.
- **Where else?** Name another system with the same idea and what differs there.

After a miss, narrow the question once. After a second miss, explain directly in
a few sentences and cite the code. An answer given right after that earns no
credit, so bring the idea back in a later session on a different case. “Too much”
gets one smaller step and no question.

## 4. Close

Stop after about five follow-ups or when they ask. Give one line per part:

    HELD    stock reservation   explained why two buyers can't both get the last item
    SHOWN   refund rule         needed the double-click case explained
    NEXT    refund rule         a new case, from memory

On request, tighten their explanation for an interview. Build it from their own
words, correct the errors, and mark anything you added.
