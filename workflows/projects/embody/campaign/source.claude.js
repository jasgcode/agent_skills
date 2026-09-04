export const meta = {
  name: 'embody-campaign',
  description: 'Execute the 2026-09-03 xembodiment plan: signs-of-life probes and positive control first (Mode 1), then tooling, the three-arm pilot, the persistence factorial, and the confirmatory sweep (Mode 2), each behind a refuting verifier',
  whenToUse: 'Run when the owner says to execute or resume the experiment campaign in /Users/johnny/embody. Sequential; every step must pass make verify and an adversarial verify before the next begins. Simulator steps need a reachable AnyBody host.',
  phases: [
    { title: 'Preflight', detail: 'tree, verify baseline, host doctor, campaign log, timebox dates' },
    { title: '1 Probes', detail: 'Mode 1: IK ceiling, observation dump, hand-written controller, plumbing' },
    { title: '2 Positive control', detail: 'R1 with the preregistered criterion, then the mode switch' },
    { title: '3 Tooling', detail: 'Mode 2: temperature, sweep arms, validator lock, report wiring' },
    { title: '4 Pilot', detail: 'R2: resample vs retry vs persistent, 3 seeds' },
    { title: '5 Factorial', detail: 'R3 R4 R5: persist controller / memory / both / full history, 5 seeds' },
    { title: '6 Confirmatory', detail: 'expanded hidden split, push task, preregistration, 10 seeds' },
    { title: '7 Completeness', detail: 'critic, index, what remains' },
  ],
}

// ---------------------------------------------------------------------------
// Inputs. All optional.
//   args.startAt   first step to run, 0..7 (default: resume from the log)
//   args.stopAt    last step to run, 0..7 (default 7)
//   args.host      how to reach the AnyBody host, e.g. "ssh gpubox". Without
//                  it, simulator gates stop and report the commands to run.
//   args.modelId   Prime Agent model id for simulator runs (required for 1, 2, 4..6)
//   args.date      YYYY-MM-DD stamp for notes and sweep names (required; the
//                  script cannot read the clock)
//   args.commit    true to commit at each passed gate. Default false.
//
// Hierarchy, per step:
//   script (deterministic gates, sequencing)
//     lead        inherits session model, medium   plans, integrates, launches
//       explorer  opus, low                        reads code / literature
//       implementer inherits, medium               owns a file set, serialized
//     verifier    opus, high                       refutes the gate claim
// ---------------------------------------------------------------------------
const ROOT = '/Users/johnny/embody'
const PLAN = `${ROOT}/docs/superpowers/plans/2026-09-03-sharpen-experiments.md`
const LOG = `${ROOT}/docs/research/campaign-log.md`
const CONTRACT = '/Users/johnny/agent_skills/workflows/projects/embody/campaign/WORKFLOW.md'
const STEPS = '/Users/johnny/agent_skills/workflows/projects/embody/campaign/steps.md'
const PROJECT = '/Users/johnny/agent_skills/workflows/projects/embody/PROJECT.md'

const stopAt = Number((args && args.stopAt) ?? 7)
const host = (args && args.host) || null
const modelId = (args && args.modelId) || null
const date = args && args.date
const commit = Boolean(args && args.commit)
if (!date) throw new Error('args.date (YYYY-MM-DD) is required; the script cannot read the clock')

const EXPLORE = { model: 'opus', effort: 'low' }
const VERIFY = { model: 'opus', effort: 'high' }

const STEP_TITLES = {
  0: 'Preflight', 1: '1 Probes', 2: '2 Positive control', 3: '3 Tooling', 4: '4 Pilot',
  5: '5 Factorial', 6: '6 Confirmatory', 7: '7 Completeness',
}
const NEEDS_HOST = new Set([1, 2, 4, 5, 6])

const RULES = `
You are working in ${ROOT}. Read ${PROJECT}, ${CONTRACT}, and ${PLAN} in full before
anything else, then the heading for your step in ${STEPS}, then ${LOG}.
Non-negotiable:
- The owner authorized heavy codebase changes. Deliver finished code, tests, configs,
  analysis, and notes. Never leave TODO(human) except the preregistration decision in
  step 2, which must be confirmed by the owner before that run launches.
- Hidden and downstream evaluation stay sealed. Selection uses visible validation only.
- Preregister criteria, arms, seeds, and contrasts in ${LOG} before the run they judge.
- Every arm in a comparison shares model, harness, temperature, budgets, rounds, seeds.
- Failures (invalid, no-op, plumbing, infra) are outcomes; report them in every table.
- Never delete or rerun into an existing run id under integrations/anybody/results.
- uv only. make verify is the Mac gate; the five macOS failures in
  tests/isolation/test_local_backend.py are the accepted baseline. make schemas after
  config model changes. No em dashes in anything you write.
- Do not commit, checkout, reset, or stash. Preserve unrelated working-tree changes.
- Never print credential values.
- Simulator work runs on the AnyBody host${host ? ` via: ${host}` : ', which is NOT reachable in this run: do all Mac-side work, then stop at the simulator gate and return the exact commands with env vars filled in'}.
${modelId ? `- Simulator runs use XEMB_MODEL_ID=${modelId}.` : '- No model id was provided; simulator launches must stop and ask.'}
- Date stamp for notes and sweep names: ${date}.
- Mode discipline: steps 0 to 2 are Mode 1. Move fast, copy-paste in probe scripts under
  integrations/anybody/scripts/probes/, and do not build arms, CIs, sweep changes, or report
  wiring. Steps 3 to 7 are Mode 2 and start only after the mode-switch entry in the log.
  The Stage 0 timebox is three weeks from the preflight date; past it, recommend the fallback
  (observation adapter change or the planar-arm toy) instead of more infrastructure.
`

const STEP_RESULT = {
  type: 'object',
  required: ['status', 'summary', 'changed_files', 'run_ids', 'evidence', 'verify_tail', 'blocked_on'],
  properties: {
    status: { type: 'string', enum: ['gate_met', 'blocked_on_owner', 'blocked_on_host', 'failed'] },
    summary: { type: 'string' },
    changed_files: { type: 'array', items: { type: 'string' } },
    run_ids: { type: 'array', items: { type: 'string' } },
    evidence: { type: 'array', items: { type: 'string' }, description: 'file paths or result paths backing each gate claim' },
    verify_tail: { type: 'string' },
    blocked_on: { type: 'string', description: 'the question for the owner or the commands to run on the host; empty if not blocked' },
  },
}

const VERDICT = {
  type: 'object',
  required: ['pass', 'violations'],
  properties: {
    pass: { type: 'boolean' },
    violations: {
      type: 'array',
      items: {
        type: 'object',
        required: ['location', 'invariant', 'detail'],
        properties: { location: { type: 'string' }, invariant: { type: 'string' }, detail: { type: 'string' } },
      },
    },
    notes: { type: 'string' },
  },
}

const RESUME = {
  type: 'object',
  required: ['first_incomplete_step', 'reasoning'],
  properties: { first_incomplete_step: { type: 'integer', minimum: 0, maximum: 7 }, reasoning: { type: 'string' } },
}

function leadPrompt(step, priorFindings) {
  return `${RULES}
You are the lead for step ${step} ("${STEP_TITLES[step]}") of the campaign. Execute exactly
that heading of ${STEPS}. Decompose into at most six subtasks. Use the Agent tool for
delegation: explorers (model opus, low effort) for reading code and literature, one
implementer at a time for write-capable subtasks (they share one working tree), and
tell each agent which files it owns. Integrate the results yourself, run the narrow
tests, then make verify, and keep its last 30 lines.
${priorFindings ? `A verifier rejected the previous attempt. Fix exactly these findings and nothing else:\n${priorFindings}\n` : ''}
When the gate stands, append one dated entry to ${LOG} (step, what landed, files,
run ids, gate evidence, what remains). If you are blocked on the owner or the host,
do every Mac-side task first, write the log entry as "blocked", and return that status.
Return the structured result.`
}

function verifierPrompt(step, result) {
  return `${RULES}
You are an independent read-only verifier for step ${step} ("${STEP_TITLES[step]}").
You inherit no conversation. The lead claims:
${JSON.stringify(result, null, 2)}
Read the "Gate" and "Refute by" lines under that step in ${STEPS}. Inspect the actual
tree and the actual results files, rerun make verify and any narrow check you can,
and try hard to refute the gate claim along every refutation line. Check the sealing
tests, the preregistration ordering in ${LOG} (entry dated before the run id it
judges), budget parity across arms, and that every number in any new note matches the
file it cites. Do not fix anything. Fail closed when uncertain. Name a file and line
or a results path for every violation. You cannot pass with a non-empty violation
list. Return the structured verdict.`
}

async function runStep(step) {
  const title = STEP_TITLES[step]
  phase(title)
  if (NEEDS_HOST.has(step) && !modelId) {
    log(`step ${step}: no args.modelId; the lead will stop at the simulator launch`)
  }
  let result = await agent(leadPrompt(step, null), { label: `lead:${step}`, phase: title, schema: STEP_RESULT })
  if (!result) return { step, status: 'failed', summary: 'lead returned nothing' }
  if (result.status !== 'gate_met') return { step, ...result }

  let verdict = await agent(verifierPrompt(step, result), { label: `verify:${step}`, phase: title, schema: VERDICT, ...VERIFY })
  if (!verdict) return { step, status: 'failed', summary: 'verifier returned no verdict', result }
  if (!verdict.pass) {
    const findings = verdict.violations.map(v => `- ${v.location}: ${v.invariant}: ${v.detail}`).join('\n')
    log(`step ${step}: ${verdict.violations.length} violation(s); one bounded fix pass`)
    result = await agent(leadPrompt(step, findings), { label: `fix:${step}`, phase: title, schema: STEP_RESULT })
    if (!result || result.status !== 'gate_met') return { step, status: 'failed', summary: 'fix pass did not reach the gate', result, verdict }
    verdict = await agent(verifierPrompt(step, result), { label: `reverify:${step}`, phase: title, schema: VERDICT, ...VERIFY })
    if (!verdict || !verdict.pass) return { step, status: 'failed', summary: 'gate violations remain after one fix pass', result, verdict }
  }

  if (commit) {
    const c = await agent(`${RULES}
Commits are authorized for step ${step}. Verify the pre-step tree was clean per ${LOG}, wait for
an idle tree, stage only these files: ${JSON.stringify(result.changed_files)}, confirm
"git diff --cached --name-only" equals that list exactly, inspect the staged diff, and commit
with a message describing step ${step}. Abort and report if anything else is staged or dirty.
Return the commit hash or the word ABORTED with the reason.`, { label: `commit:${step}`, phase: title })
    result.commit = c
  }
  return { step, status: 'gate_met', result, verdict }
}

// Resolve the starting step: explicit, else read the log and the tree.
let startAt = args && args.startAt != null ? Number(args.startAt) : null
if (startAt == null) {
  phase('Preflight')
  const r = await agent(`${RULES}
Read ${LOG} if it exists, then inspect the tree and integrations/anybody/results to determine
the first step of ${STEPS} whose gate is NOT satisfied. Treat log entries as claims to verify.
Return the structured answer.`, { label: 'resume', phase: 'Preflight', schema: RESUME, ...EXPLORE })
  startAt = r ? r.first_incomplete_step : 0
  log(`resuming at step ${startAt}${r ? `: ${r.reasoning}` : ''}`)
}

const outcomes = []
for (let step = startAt; step <= stopAt; step++) {
  const o = await runStep(step)
  outcomes.push(o)
  log(`step ${step} (${STEP_TITLES[step]}): ${o.status}`)
  if (o.status !== 'gate_met') break
}

const last = outcomes[outcomes.length - 1]
const summary = {
  ran: outcomes.map(o => ({ step: o.step, status: o.status })),
  stopped_at: last && last.status !== 'gate_met' ? last.step : null,
  blocked_on: last && last.result && last.result.blocked_on ? last.result.blocked_on : '',
  files_changed: outcomes.flatMap(o => (o.result && o.result.changed_files) || []),
  run_ids: outcomes.flatMap(o => (o.result && o.result.run_ids) || []),
  open_violations: last && last.verdict && !last.verdict.pass ? last.verdict.violations : [],
  commits: outcomes.map(o => o.result && o.result.commit).filter(Boolean),
}
return summary
