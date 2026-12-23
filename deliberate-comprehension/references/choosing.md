# Choosing what to understand

A fast project outgrows anyone's attention. Decide what deserves it, and make leaving out the rest a choice.

## Survey

1. Read the README, design docs, manifests and recent history.
2. Search the code for everything that runs: entry points, subprocesses, threads, loops, services and scheduled jobs. Imports and docs often leave these out.
3. Open the file behind each one. In the progress file, under `## What runs`, write one line for each: its file, what it decides, and what it can change or stop.
4. Open the main file of every other component you might rank deep or rough.

Rank only what you have opened. Finish when every running thing has its line, and every component has one level below or is listed as unread. Tell the user what is unread.

If the user names a gap, check the name against the code first. One vague name often covers two parts with different jobs. Name them and say what each one does.

## Three questions

1. **How bad is it if this is wrong?** Look for harm, lost or corrupted data, money, access, and anything that can't be undone.
2. **How much depends on it?** Count direct and indirect importers. Then look for what imports miss: programs started as separate processes, messages, shared files and schemas, configuration, and code in another language.
3. **Will the user need to explain it, make decisions about it, or reuse it?** The project's central claim, disputed design choices, and ideas found in other systems all count. So does a gap the user names.

A strong answer to the first question is enough for the deep level. Check it against `## What runs`: anything there that starts, stops or times a real effect is deep, or the user gets the reason it isn't. Related ones can share a part. A high count in the second with weak answers elsewhere, such as a shared helper, usually needs only a rough picture.

## Levels

- **Deep.** Practiced until learned. Keep at most five unlearned deep parts. A more important one replaces the lowest.
- **Rough.** One sentence on what it does and when to worry about it. No practice.
- **Skip.** Named, with no practice.

## Parts and order

A part is one idea the user could explain in about two minutes. It may be a slice of one file or cross several. Split anything that needs two rules.

Pick one concrete situation that touches most deep parts, such as two users editing the same record. Use it in every session. Order the parts so each one needs only those before it, starting with what happens when nothing goes wrong. Plan a blend after every two.

## Show the sort

Show a table with one row per deep part and a short reason for each. Put the rough parts in one row and the skipped parts in another. Give the evidence behind any surprising placement. Say the user can move anything, then begin session one in the same reply. Waiting for approval would make setup the first obstacle.
