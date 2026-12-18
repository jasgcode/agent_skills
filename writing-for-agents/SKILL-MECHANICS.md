# Skill mechanics

The skill-specific branch of [`writing-for-agents`](SKILL.md): what changes when the document is a skill (frontmatter, the invocation choice, and router skills). Everything else about writing it is the universal reference in [the writing guide](GUIDE.md).

## Invocation

Keep a concise `name` and `description` in every skill. Automatic selection and
explicit invocation are separate choices from whether an agent can read a linked
file. Preserve the existing invocation policy unless the user requests a change;
new skills should remain automatically discoverable by default.

### Codex

Codex uses `policy.allow_implicit_invocation` in `agents/openai.yaml`. It defaults
to `true`. For an explicitly requested manual-only skill, set:

```yaml
policy:
  allow_implicit_invocation: false
```

Explicit invocation remains available. Update this field in place, preserving
other metadata and dependencies. Do not assume that `disable-model-invocation`
in `SKILL.md` enforces Codex's policy or removes the description from context.
See [Codex skill metadata](https://developers.openai.com/codex/skills/#optional-metadata).

### Other hosts and shared installations

Invocation fields and discovery behavior are host-specific. For Claude Code,
Cursor, or another host, check that host's current documentation before changing
its policy. Preserve existing host-specific fields such as
`disable-model-invocation` when updating shared skill content. A symlink shares
files; it does not translate invocation policy between hosts.

Keep common reference material in a linked file when several workflows need it.
An explicit file reference is not automatic skill selection. Reading it remains
subject to the host's instructions and permissions; avoid universal claims that
a manual-only skill's files are inaccessible to other skills.

## Splitting by invocation

The invocation cut of splitting (the sequence cut lives in `SKILL.md`): split off a model-invoked skill when you have a distinct leading word that should trigger it on its own (a trigger word you actually use in your prompts), or another skill must reach it. You pay context load for the new always-loaded description, so that independent reach has to be worth it.

## Router skills

Use a **router skill** when several distinct workflows benefit from one entry
point. Give each target a condition and an explicit link, and load only the
selected branch. Follow the host's invocation policy when invoking a skill;
do not equate reading a linked reference with implicit selection.
