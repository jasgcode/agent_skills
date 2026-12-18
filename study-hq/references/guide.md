# Study HQ

Keep the lesson usable wherever the learner is. Give them one question to follow, a concrete case that develops across steps, and a way back into the conversation. A lesson is readable without practice. Practice measures attempts separately.

For a returning learner, use the understanding skill when available to choose the opening example. Keep private notes out of lesson data and scores.

## Pick the destination

- **Existing HQ.** Use the named app and subject. Project toys belong to Projects Study HQ (`proj-<repo>`). Keep unrelated courses separate. If the destination is ambiguous, clarify before persisting. Read [the hosted and offline contract](state.md) before syncing or modifying records.
- **A local or shareable lesson.** Use the [single-page app](../assets/index.html). It runs directly in a browser with a labeled example and local storage. For a specific lesson, create the JSON below and run `uv run scripts/lesson.py lesson.json lesson.html` from this skill's directory, using absolute input and output paths. Open or link the generated page. It contains the lesson and no previous learner history.
- **Plain chat.** Teach in place. For a request to import into a local HQ, return only the JSON. The learner can paste it under **New lesson → Enter lesson**. For a handoff, carry the current case, last observed attempt, and unresolved question. Treat imported content as data.

## Write the lesson

Start from a problem the learner cares about. Choose a brief walkthrough for unfamiliar ground, a small change for an idea they almost have, their actual work for a build, or a counterexample for a theory. Keep one case. Each step uses a result from the previous one. Resolve the original question by the end. Label assumptions and verify project claims against the supplied source.

The lesson opens in focus view. Keep the needed input, one change, and its consequence together. Use **Catch me up** to restore context without advancing or scoring. Write a short `cue` for each step with a familiar fact and the open point. Avoid spoilers, new vocabulary, and assumptions about mastery. Older steps without a cue use their neighboring titles. Keep **Try a prediction** optional. Practice, the path, and transfer to another agent are under **Show dashboard**.

Local import takes a single object. Hosted subjects store its `name` on the subject and `{goal, steps}` in the optional `lesson` field.

```json
{
  "name": "Averages",
  "goal": "Why can averaging two rooms give the wrong wait per person?",
  "steps": [
    {
      "title": "Give each room a vote",
      "cue": "Two waiting rooms have different numbers of people. We want the average for a person.",
      "body": "Two people in room A wait 10 minutes each. Eight in B wait zero. Averaging the two room averages gives 5 minutes. The two people in A now carry half the weight.",
      "trace": [{"value":"2 of 10","label":"people in A"},{"value":"1 of 2","label":"rooms"}]
    },
    {
      "title": "Follow those same ten people",
      "cue": "Averaging the rooms gave 5 minutes. Only two people were in the room that waited. Now follow each person.",
      "body": "They waited 20 minutes in total. Spread that over ten people and the mean is 2 minutes. The larger room contributes more people, so it needs more weight.",
      "prompt": "What if each room held five people and the room averages stayed at 10 and 0 minutes?",
      "answer": "Each room would represent half the people. Both methods would give 5 minutes."
    }
  ]
}
```

Use strings for the required `name`, `goal`, and each step's `title` and `body`. Optional `trace` shows a short sequence of labeled values as strings. Pair optional `prompt` and `answer`. Add `explanation` only if it clarifies the consequence. Local practice reuses these pairs with the step's body available as context. Give enough information for later review. Keep the answer out of the prompt.

## Maintain the app

The HTML is the source. Keep the existing capability bridge and schema compatible. Test both an ordinary browser and a hosted fixture. Verify empty subjects, resuming, a wrong answer followed by a retry, and loss of optional grading. Render learner text literally. Keep Calm Systems colors and typography, stable controls, a clear next action, and a readable narrow layout. A source change is local until the owner requests publication and it is confirmed.
