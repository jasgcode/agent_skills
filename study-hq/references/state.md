# Study HQ state

## Hosted v1

Read `meta/system.schemaVersion` before writing. If missing on an existing app or different from 1, keep teaching, report the mismatch, and leave stored data untouched. Use the available owner-authorized document tools for the specific HQ. Check the actual document shapes and merge only changed fields. Preserve unknown fields, history, and other subjects. Avoid clobbering a concurrent session.

| Document | Fields used by the tutor |
| --- | --- |
| `subjects/{id}` | name, projectUrl, exam, method overrides, currentExperimentIds, clusters, bossPassed, optional lesson, libraries and toys |
| `topics/{id}` | subjectId, name, why, cluster, prereqs, mastery 0–3, firstTryAcc, levelEvidence, lastSeenAt |
| `items/{id}` | subjectId, topicId, prompt, format (recall, mcq, application, explain), choices, answer, explanation, misconception, difficulty 1–5, source, history, dueAt, intervalIndex |
| `sessions/{id}` | subjectId, source (project, grind, boss), startedAt, durationMin, questions, firstTryAcc, reviewAcc, focus, xp, methodSnapshot, engineSnapshot, experimentIds, notes |
| `experiments/{id}` | scope (method, engine, ui), subjectId, variable, from, to, hypothesis, winCondition, status, results, startedAt, endedAt |
| `inbox/{id}` | text, tag (question, tangent, game), subjectId, createdAt, status (open, done) |
| `changelog/{id}` | at, source, version, summary |

Reuse IDs. Scope new topic and item IDs by subject. Check that referenced topics belong to this subject. Follow the stored `config/engine` and `config/method`. Keep owner-only rules. No personal information, credentials, or real subject records in the distributed page.

## Practice and evidence

For each reusable question preserve the prompt, correct reasoning, and source. For a lesson question, include a zero-based `stepIndex` and a short `context` so a missed question leads back to the relevant step. MCQ answers use the choice text or a numeric zero-based index. Keep a changed condition as a separate item when it tests a different inference. A coding task itself belongs in a toy. Partial work, reading, or viewing an answer does not establish independent success.

Record actual attempts as `{at, correct, firstTry, ms, source}` with ISO timestamps and source `project` or `grind`. Separate first attempts from retries. A miss schedules review even if an immediate retry succeeds. Default intervals are 1, 3, 7, 14, and 30 days. Start at index 0, advance on later independent success and reset on a miss. Keep review and fresh accuracy separate. Use the configured level rules and evidence from distinct days. Omit unavailable observations rather than filling in ratings or times.

At a stopping point record the case, demonstrated result, help used, and open question in session notes. Reuse this on resume. For a requested method experiment change one variable, avoid overlapping changes, record the baseline and win condition, and allow an inconclusive result. Promote changes to shared defaults only with agreement.

## Toys and pending writes

Match the existing toy by ID in `subjects/{id}.toys`. Keep its title, scenario, currentLevel, levels, status, directory and launch instructions. Each level can include `n`, `title`, `topicId`, `problem`, `drills`, `real`, `status`, `rung` and `reading` entries with title, url, lib, look, optional, topicId. Include only verified reading links. Keep pinned library versions and roles in the subject's `libraries`.

For a configured offline toy append pending writes as `{collection, docId, data, at}` per line to its existing `.practice/hq-queue.jsonl`. Retain the destination in the toy's state. On sync verify the destination and subject, compare each entry to current data, and deduplicate by stable ID and attempt timestamp. Remove only entries whose writes were confirmed. Keep uncertain or conflicting entries for reconciliation. Report pending work accurately.

Browser-local progress belongs to the current browser and page. No automatic cloud sync. A pasted lesson creates a new subject. The tutor handoff carries context only. Check authorization separately before overwriting records.
