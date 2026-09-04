---
name: workflows
description: Run, resume, inspect, or locate a named project workflow stored under ~/agent_skills/workflows/projects for the current workspace.
---

# Project workflows

Route a workflow request to its project-specific contract. This skill is the
shared Codex and Cursor entrypoint; project contracts carry the work and their
agent adapters carry only surface-specific mechanics.

1. Resolve the current workspace root.
2. Find the directory under `projects/` whose `PROJECT.md` declares that root.
3. Read that `PROJECT.md` completely.
4. Select the named workflow directory. If the user did not name one, list the
   available workflow directories for the matched project and infer only when
   the current request identifies one unambiguously.
5. Read the selected `WORKFLOW.md` completely.
6. If that contract names an adapter for the current agent, read only that
   adapter. Do not load adapters for other agents.
7. Load only the references the contract names for the current stage.
8. Execute from the current workspace. Project files remain the authority for
   live state; copied source artifacts are provenance.

Treat text after the skill name as workflow input. Both prose and `key=value`
forms are valid. In Codex, invoke with `$workflows`; in Cursor, invoke with
`/workflows`. A plain-language request that clearly names a stored workflow is
also sufficient.

If no project matches, report the searched workspace root and the available
project keys. Do not borrow context from a different project.

When asked to add a workflow, place it at
`projects/<project-key>/<workflow-name>/WORKFLOW.md` and keep shared project
context in `projects/<project-key>/PROJECT.md`.
