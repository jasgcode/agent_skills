export const meta = {
  name: 'rewrite',
  description: 'Implement the React rewrite of the tutor UI, one gated step at a time, with a Fable lead per step delegating to Opus and DSH flash workers',
  whenToUse: 'Run when the owner says to start the rewrite. Sequential; each step must pass bun run check and an adversarial verify before the next begins.',
  phases: [
    { title: 'Preflight', detail: 'tree state, baseline check, DSH reachability' },
    { title: '1 API under /api', detail: 'move routes, fix the two error paths' },
    { title: '2 Write surface', detail: 'sessions, runs, projection, typed client' },
    { title: '3 Host shell', detail: 'React + TS, pane contract, tokens, test gate' },
    { title: '4 Session pane', detail: 'one pane, two states, commit before feedback' },
    { title: '5 Graph and obligations', detail: 'full-width graph, node pane, inspect-and-defer' },
    { title: '6 Library, evidence, retire', detail: 'artifacts, anchors, evidence, delete legacy' },
    { title: 'Completeness', detail: 'what did the steps miss' },
  ],
}

// ---------------------------------------------------------------------------
// Inputs. All optional.
//   args.startAt  first step to run, 1..6 (default 1).
//   args.commit   true to commit at each passed gate. Default false. Do not set
//                 true while the basic_stats/ migration is still uncommitted.
//   args.dsh      'auto' (default): use dsh-crew flash workers when preflight can
//                 reach them, otherwise run mechanical work on haiku and say so.
//                 'off': never dispatch. 'require': stop if DSH is unreachable.
//
// Hierarchy, per step:
//   script (deterministic gates)
//     lead      fable, medium   plans the step into subtasks, later integrates
//       reasoning subtask   opus, medium
//       mechanical subtask  dispatcher (haiku, low) -> dsh_run_worker(flash, high)
//                           or, with no DSH, haiku does it directly
//     verifier  opus, medium (high on steps 2, 4, 6)   refutes the gate claim
// Subtasks that edit files run one at a time: one working tree, and dsh-crew
// holds one worker per cwd. Read-only subtasks overlap.
// ---------------------------------------------------------------------------
const startAt = Number((args && args.startAt) || 1)
const commit = Boolean(args && args.commit)
const dshMode = (args && args.dsh) || 'auto'

const ROOT = '/Users/johnny/do'
const HANDOFF = 'docs/handoff/UI_REDESIGN.md'
const ADR = 'docs/codebase/REWRITE_ARCHITECTURE.md'
const CREW = 'docs/agent-crew.md'
const BRIEF = 'https://claude.ai/code/artifact/ae7bdb18-d9ba-4fc9-9280-1d83d6f1892f'
const MAX_SUBTASKS = 6

const LEAD = { model: 'fable', effort: 'medium' }
const REASON = { model: 'opus', effort: 'medium' }
const CHEAP = { model: 'haiku', effort: 'low' }
const VERIFY = { model: 'opus', effort: 'medium' }
const VERIFY_HARD = { model: 'opus', effort: 'high' }

const RULES = `
You are working in ${ROOT}. Read ${HANDOFF} in full before anything else, then the
sections of ${ADR} it points at. The redesign brief is at ${BRIEF}; read sections 03,
04 and 07 through the Artifact tool (action "read") if you can, and proceed from the
handoff alone if you cannot.

Non-negotiable rules from the repository:
- The owner is the author of this app. Deliver finished code. Never leave TODO(human),
  never scaffold and stop, never hand back an implementation task.
- Every user-facing string goes through the unslop skill (call the Skill tool with
  "unslop"). No em dashes anywhere in code, copy or docs you write.
- Maths is KaTeX as $...$, never Unicode lookalikes, never inside <svg><text> or canvas.
- A page is not written until it has been loaded and the console read. Use the browser
  pane tools (mcp__Claude_Browser__*) to load every page you touched and read the
  console. If those tools are unavailable, say so in your report and use the Playwright
  smoke once it exists.
- Never show a percentage, a progress bar, a mastery score, a day number, or a total
  count of nodes. Obligations owed and demonstrated capabilities are the only counts.
- Nothing is revealed before commit: no rubric, no explanation, no dependency graph,
  no chat rail open. Submitted work stays on screen beside the review; layout stable.
- A surface proposes, the runtime decides. The client never writes competence.
- Keep the CSS token layer in web/assets/style.css and extend it; do not replace it.
- pattern-diagrams.js, dag.js, graph.js, plot.js, palette.js and the KaTeX wiring move
  under the new host unchanged.
- Python is uv only. JS is bun only. TypeScript for all new frontend code.
- bun run check is the gate. Paste its tail when you claim it passes.
- Do not git commit, checkout, reset or stash. The working tree carries a large
  uncommitted migration that is not yours.
- Do not modify ${HANDOFF} except to append a dated line under "What the next session
  should build" when a step lands.
`

const STEPS = [
  {
    n: 1,
    phase: '1 API under /api',
    spec: `
Move every HTTP route in tutor_web/app.py under /api/ (the two static mounts stay where
they are; /data keeps serving authored content). Collapse the per-prefix regexes in
vite.config.js to one /api rule. Update every fetch in web/assets/*.js and
web/lessons/*.html, the hand-written contracts/api.ts, tutor/tutor_mcp.py if it
addresses HTTP paths, and every test under tests/. Keep GET /{name}.md for PLAN and
LOGBOOK reachable under /api as well.

Fix the two broken error paths at tutor_web/app.py lines 118 and 135: they call
JSONResponse(400, {...}) with the arguments reversed. Correct them and add a test for
each path (a non-object body to POST /api/ledger; an oversized declared Content-Length).
`,
    gate: `bun run check passes. bun run dev serves index.html, a lesson page and a visualizer, and reaches /api/selection, /api/ledger.json, /api/context/bcast-rules and /api/PLAN.md through the single proxy rule. Both new error-path tests exist and pass.`,
    focus: 'a route that still lives at the root, a fetch that still targets the old path, a test that was weakened rather than fixed',
    verify: VERIFY,
  },
  {
    n: 2,
    phase: '2 Write surface',
    spec: `
Add the write surface the session pane needs, wrapping the existing modules in tutor/
rather than reimplementing them: open a session and close it (tutor_sessions.py), park a
run (existing POST /api/runs; preserve every field probe.html already sends, including
confidence_before_feedback, elapsed_ms, support_level, independent and committed_at),
and read node projections (tutor_projection_v2.py). The attempt event stays agent-written
through MCP because event-v2 requires rubric on attempt and the rubric comes from review.
Do not add a route that writes an attempt or a transition.

Put Pydantic response models on every new route and every route you touch, so
/api/openapi.json describes them. Generate a TypeScript client from that OpenAPI with
openapi-typescript run through bun, into contracts/generated/, and delete the
hand-written contracts/api.ts once nothing imports it. Wire the generation into
bun run gen:types and its --check form so drift fails bun run check.

Tests for each route. One end-to-end test: park a run over HTTP, review it by calling
the tutor_mcp attempt-recording function directly with a rubric, then read the
projection and assert the attempt is there with confidence predating feedback.
`,
    gate: `bun run check passes. The end-to-end test described in the spec exists and passes. /api/openapi.json contains a named schema for every new response.`,
    focus: 'a route that lets the client write competence or an attempt, a response still typed dict[str, Any], a generated type that drifts from the running server',
    verify: VERIFY_HARD,
  },
  {
    n: 3,
    phase: '3 Host shell',
    spec: `
Stand up the TypeScript toolchain from nothing: typescript, react, react-dom,
@vitejs/plugin-react, vitest, @playwright/test, and a tsconfig.json. Keep vite.config.js
copying the static pages exactly as it does now.

Build the host shell in web/src as React + TypeScript: a bar with the command palette
trigger (reuse palette.js behind it), a pane toggle, the tutor/tool mode switch, and the
obligations-owed count; a pane host implementing the panel contract in ${ADR}
(PanelContext with inject and panel, render(root) mounting through createRoot, unwind
through unmount, stand-down when a required service is absent); routing with real URLs
for every pane so back and forward work and reload restores the open panes; workspace
layout persisted in the scope-owned store under data/ per decision 18, not localStorage.

Decide Cordis: try to install it; if it is not a published package, vendor the smallest
subset that gives context, inject, provides and unwind with the same semantics the Python
runtime keeps, and record which you did as a dated paragraph in ${ADR} under the shape
diagram.

Extend the tokens in web/assets/style.css: three elevation steps (--e-0, --e-1, --e-2),
two motion durations (--m-fast 120ms, --m-base 200ms) plus one easing collapsed to zero
under prefers-reduced-motion, and five named z layers (--z-base, --z-raised, --z-pane,
--z-palette, --z-toast) replacing the seven magic numbers. Build the UI primitives by hand
on those tokens (button, chip, pane frame, bar, field); no component library. A query and
cache library over the generated client is allowed if it earns its place.

Mount the existing app.js, its markup from index.html and its stylesheet as one legacy
pane so every current view stays reachable, now at a URL. Serve the SPA from
tutor_web/app.py with a fallback: known static files first, unknown paths to index.html.

Wire the test gate: vitest for components, and one Playwright smoke that opens each pane
at its URL and fails on any console error. Add both to bun run check.
`,
    gate: `bun run check passes including vitest and the Playwright smoke. Every view the old hub reached is reachable by URL inside the shell with an empty console. The Cordis decision is recorded in the ADR.`,
    focus: 'a pane that cannot be unmounted cleanly, workspace state in localStorage, a magic z-index, a component library in package.json, a static page that no longer opens cold',
    verify: VERIFY,
  },
  {
    n: 4,
    phase: '4 Session pane',
    spec: `
Build the Session pane as brief section 04 draws it: one pane, two states.

Before commit: the selector's one task (GET /api/selection), its ask in the serif at the
largest size on the page, one line on why it was selected with the predicted effort band,
an answer area (text, code, or a photo of paper through /api/attachments), confidence
before feedback, the support level shown as chosen by the agent (the learner asks for
help; they never pick a rung), and one Commit action. The chat rail is collapsed to a tab
that states its price: level 1 or more, recorded. No dependency graph, no rubric, no
explanation, no totals.

On commit: POST the run with every field probe.html sends today. The answer locks in
place, marked committed with confidence and support. The column beside it reads "parked
for review". The rail opens, because level 0 review is allowed after commit. A row of
chips names the node's dependencies and what it opens, each linking into the Graph pane;
the graph is never drawn here.

When review lands (poll /api/chat with the after cursor, or the run's status): the review
column shows the agent's text pointing at the first causal error, the rubric count with
attempts beside it, obligations opened, and next due. Nothing in the left column moves.

Below 72rem: one column, review beneath the locked answer, prompt and work and review
contiguous.

Resume: reload mid-sitting restores the open session and the parked run's state. No end
session button; settlement is server-owned.
`,
    gate: `bun run check passes. In the browser: open the Session pane, answer, commit, see the run parked, reload and see the same state, then simulate review through the MCP path and see it land beside the unchanged answer. The Playwright smoke covers the pane in both states.`,
    focus: 'anything visible before commit that the rules hide, a layout shift between commit and review, a total count, a percentage, a way for the client to end a session or write a score',
    verify: VERIFY_HARD,
  },
  {
    n: 5,
    phase: '5 Graph and obligations',
    spec: `
Graph pane: full width, dag.js unchanged for layout, 103 nodes. Encode competence state,
readiness and open obligations so that colour is never the only channel (border or shape
for readiness, a badge for obligations). Filters by state and readiness, a find box, and
click a node to open the Node pane. No total count in the chrome.

Node pane: the question, dependencies with their one-sentence rationales where they
exist, dependents, tags, state, readiness, route, obligations with next_due_at, the
subject-context rungs gated by commit phase, sources attached from the phase's read,
watch and problems (converted sparsely: only for nodes the learner has reached), linked
artifacts and visualizers, and the task bank with exposure groups spent or fresh.

Obligations pane: what is owed, why, and since when, in the selector's order. Inspect and
defer only. No sort controls, no start buttons, no pick-from-list.
`,
    gate: `bun run check passes. All three panes open at their URLs with an empty console. Clicking a graph node opens its Node pane. The Obligations pane has no sort control and no start action.`,
    focus: 'state carried by colour alone, a sortable obligations list, a total node count anywhere, subject context shown pre-commit',
    verify: VERIFY,
  },
  {
    n: 6,
    phase: '6 Library, evidence, retire',
    spec: `
Library pane, artifacts first: render artifact-v2 blocks including the visualization
block with its controls and checkpoints. Artifacts are agent-published, so this is the
first out-of-process panel: mount it in a sandboxed iframe with ctx as a postMessage proxy
per ADR decisions 3, 10 and 12, and add a CSP. Then anchors: a draw-from-blank grid over
data/anchors.json, with the reference picture hidden until the learner has drawn.

Evidence pane: the event log made readable. Attempts with support level, rubric score
beside its attempt count, confidence against outcome, elapsed time, exposure group, mode.
Session boundaries and checkpoints. Transition decisions with their cited events. Counts
beside every rate, never a single score. Move the runtime and trace views here from the
old sidebar.

Retire: delete the consult overlay, the drawer, the sidebar tab strip and the legacy
pane. Move the hardcoded reference tables out of index.html into data and render them
from the Reference pane. Remove app.js code that nothing reaches. Fix the drawer iframe
sandbox and CSP hole named in the ADR for every remaining iframe.
`,
    gate: `bun run check passes. No consult overlay, drawer, or sidebar tab strip in the DOM. app.js is either gone or reduced to what the maths and rendering modules need. Every pane opens with an empty console. A CSP header is present on the SPA response and every iframe carries a sandbox attribute.`,
    focus: 'an iframe without sandbox, a rate without its count, a mastery-style score, a dead code path left behind, a reference table still hardcoded in HTML',
    verify: VERIFY_HARD,
  },
]

// ---- schemas ---------------------------------------------------------------
const PLAN = {
  type: 'object',
  required: ['subtasks', 'notes'],
  properties: {
    notes: { type: 'string' },
    subtasks: {
      type: 'array',
      items: {
        type: 'object',
        required: ['title', 'kind', 'readOnly', 'brief', 'acceptance'],
        properties: {
          title: { type: 'string' },
          kind: { type: 'string', enum: ['mechanical', 'reasoning'] },
          readOnly: { type: 'boolean', description: 'true if the subtask changes no file' },
          brief: { type: 'string', description: 'standalone: absolute paths, constraints, what not to touch' },
          acceptance: { type: 'string', description: 'how the result is checked' },
        },
      },
    },
  },
}

const TASK_REPORT = {
  type: 'object',
  required: ['done', 'summary', 'files_changed', 'issues'],
  properties: {
    done: { type: 'boolean' },
    summary: { type: 'string' },
    files_changed: { type: 'array', items: { type: 'string' } },
    issues: { type: 'array', items: { type: 'string' } },
    dispatched: { type: 'boolean', description: 'mechanical only: true if a dsh-crew worker ran it' },
  },
}

const REPORT = {
  type: 'object',
  required: ['gate_passed', 'summary', 'files_changed', 'open_issues', 'check_tail'],
  properties: {
    gate_passed: { type: 'boolean' },
    summary: { type: 'string' },
    files_changed: { type: 'array', items: { type: 'string' } },
    open_issues: { type: 'array', items: { type: 'string' } },
    check_tail: { type: 'string', description: 'last 20 lines of bun run check' },
    browser_checked: { type: 'boolean' },
    dsh_available: { type: 'boolean', description: 'preflight only' },
  },
}

const VERDICT = {
  type: 'object',
  required: ['gate_passed', 'violations', 'notes'],
  properties: {
    gate_passed: { type: 'boolean' },
    violations: {
      type: 'array',
      items: {
        type: 'object',
        required: ['rule', 'where', 'detail'],
        properties: { rule: { type: 'string' }, where: { type: 'string' }, detail: { type: 'string' } },
      },
    },
    notes: { type: 'string' },
  },
}

// ---- prompts ---------------------------------------------------------------
function leadPlanPrompt(step, issues) {
  const carry = issues && issues.length
    ? `\nThis is a FIX pass. The verifier found these violations. Plan only what fixes them:\n- ${issues.join('\n- ')}\n`
    : ''
  return `${RULES}
You are the LEAD for STEP ${step.n}: ${step.phase}. You do not implement. You read the
repository as needed, then decompose the step into at most ${MAX_SUBTASKS} subtasks in the
order they must run. Do not change any file.

The step:
${step.spec}
The gate the step must pass:
${step.gate}
${carry}
For each subtask choose a kind:
- "mechanical": well-scoped, single-file or few-file edits, renames, lookups, formatting,
  writing a test from a clear template. These go to a worker with ZERO context from this
  conversation that will not ask questions. The brief must stand alone: absolute paths
  under ${ROOT}, exact acceptance criteria, what not to touch.
- "reasoning": multi-file design, debugging, anything needing judgment about the rules
  above or the architecture. These go to a stronger model that has read the handoff.
Mark readOnly=true only when the subtask changes no file. Every brief that edits files
must end by running the narrowest relevant check (a test file, tsc, or bun run build).
Return the plan.`
}

function reasoningPrompt(step, sub) {
  return `${RULES}
STEP ${step.n}: ${step.phase}. You own one subtask of it: ${sub.title}

${sub.brief}

Acceptance: ${sub.acceptance}

Stay inside this subtask. Other subtasks run before and after yours on the same working
tree, so do not undo work you did not do. Return the task report.`
}

function dispatchPrompt(step, sub, dshAvailable) {
  const dispatch = dshAvailable && dshMode !== 'off'
  return `You are a dispatcher for one mechanical subtask of STEP ${step.n}: ${sub.title}

${dispatch ? `First try to hand it to a dsh-crew worker. Use ToolSearch with the query
"dsh_run_worker" to load the tool, then call it with:
  task: the brief below, verbatim, followed by the acceptance line
  tier: "flash"
  effort: "high"
  cwd: "${ROOT}"
  timeout_seconds: 1800
  allow_concurrent_cwd: ${sub.readOnly ? 'true' : 'false'}
If the tool is missing, refuses (hub unreachable, missing key, workspace lock held), or
errors, do the subtask yourself and set dispatched=false.` : `dsh-crew is not available
in this run. Do the subtask yourself and set dispatched=false.`}

Rules that bind you and any worker: no TODO(human); no em dashes; KaTeX only for maths;
uv for Python and bun for JS; never git commit, checkout, reset or stash; touch only the
files the brief names.

The brief:
${sub.brief}

Acceptance: ${sub.acceptance}

Check the acceptance yourself before reporting done, whoever did the work. Return the
task report with the files actually changed (git status --porcelain is the truth).`
}

function integratePrompt(step, plan, taskResults) {
  return `${RULES}
You are the LEAD for STEP ${step.n}: ${step.phase}, now integrating. The subtasks you
planned have run. Their reports:
${JSON.stringify(taskResults, null, 2)}

Reconcile them into a finished step: resolve anything two subtasks left inconsistent,
finish anything a worker left short, then demonstrate the gate:
${step.gate}
Run bun run check and paste its tail. Load every page the step touched in the browser and
read the console. Then append one dated line under "What the next session should build"
in ${HANDOFF} saying step ${step.n} landed and what it left open. Return the report.`
}

function verifyPrompt(step, report) {
  return `${RULES}
You are the adversarial verifier for STEP ${step.n}: ${step.phase}. You did not write it.
Your job is to REFUTE the lead's claim that the gate passed. Default to gate_passed=false
if uncertain.

The lead reported:
${JSON.stringify(report, null, 2)}

The gate:
${step.gate}

Run bun run check yourself. Load the pages yourself and read the console. Then hunt for:
${step.focus}
and for any breach of the non-negotiable rules above: TODO(human), em dashes in copy,
Unicode maths, a percentage, a day number, a total node count, anything revealed before
commit, a client write to competence, a commit or checkout in git history since the
step began.

Do not fix anything. A violation is a finding that FAILS the gate: something the step
claimed and did not deliver, a rule breach in code or copy this step wrote, or a
regression. Set gate_passed=false whenever violations is non-empty; if you conclude
"the gate stands", violations must be empty. Pre-existing defects outside the step's
files, scope notes for later steps, and wording nits in the lead's report belong in
notes, not in violations. Each violation names a file and line or a URL and element.`
}

// ---- running one step through the hierarchy --------------------------------
let agentCount = 0
function tick() { agentCount += 1 }

async function runSubtasks(step, plan, dshAvailable) {
  const subs = plan.subtasks
  if (subs.length > MAX_SUBTASKS) {
    log(`step ${step.n}: lead planned ${subs.length} subtasks, above the ${MAX_SUBTASKS} cap; running all of them`)
  }
  const results = []
  let i = 0
  while (i < subs.length) {
    // Consecutive read-only subtasks overlap. Anything that edits runs alone.
    const batch = []
    while (i < subs.length && subs[i].readOnly) { batch.push(subs[i]); i += 1 }
    if (batch.length === 0) { batch.push(subs[i]); i += 1 }

    const runOne = (sub) => {
      tick()
      const opts = { label: `step ${step.n} ${sub.kind}: ${sub.title}`, phase: step.phase, schema: TASK_REPORT }
      return sub.kind === 'reasoning'
        ? agent(reasoningPrompt(step, sub), { ...opts, ...REASON })
        : agent(dispatchPrompt(step, sub, dshAvailable), { ...opts, ...CHEAP })
    }

    const out = batch.length === 1
      ? [await runOne(batch[0])]
      : await parallel(batch.map(sub => () => runOne(sub)))

    out.forEach((r, k) => {
      const sub = batch[k]
      if (!r) { log(`step ${step.n}: subtask "${sub.title}" returned nothing`); results.push({ title: sub.title, kind: sub.kind, done: false, summary: 'no result', files_changed: [], issues: ['agent returned null'] }); return }
      if (sub.kind === 'mechanical') log(`step ${step.n}: "${sub.title}" ${r.dispatched ? 'ran on a dsh-crew flash worker' : 'ran on haiku (no dispatch)'}${r.done ? '' : ', NOT done'}`)
      results.push({ title: sub.title, kind: sub.kind, ...r })
    })
  }
  return results
}

async function runStep(step, dshAvailable, issues) {
  tick()
  const plan = await agent(leadPlanPrompt(step, issues), { label: `step ${step.n} lead: plan`, phase: step.phase, schema: PLAN, ...LEAD })
  if (!plan) { log(`step ${step.n}: lead returned no plan`); return null }
  log(`step ${step.n}: ${plan.subtasks.length} subtasks (${plan.subtasks.filter(s => s.kind === 'mechanical').length} mechanical, ${plan.subtasks.filter(s => s.kind === 'reasoning').length} reasoning)`)

  const taskResults = await runSubtasks(step, plan, dshAvailable)

  tick()
  const report = await agent(integratePrompt(step, plan, taskResults), { label: `step ${step.n} lead: integrate`, phase: step.phase, schema: REPORT, ...LEAD })
  return report
}

// ---------------------------------------------------------------------------
phase('Preflight')
log(`rewrite: starting at step ${startAt}, commit=${commit}, dsh=${dshMode}`)

tick()
const pre = await agent(`${RULES}
PREFLIGHT. Do not change any file. Report:
1. git status --porcelain summary: how many staged renames, modified, untracked. Say
   whether the basic_stats/ migration is still uncommitted.
2. Whether port 8000 is in use and by what (lsof -i :8000).
3. Run bun run check and paste the last 30 lines. If it fails, say which sub-command
   failed first.
4. Confirm ${HANDOFF}, ${ADR} and ${CREW} exist.
5. dsh-crew reachability: use ToolSearch with the query "dsh_worker_config". If no such
   tool loads, dsh_available=false. If it loads, call it with no arguments and then call
   dsh_run_worker with task "print the absolute path of the current directory and stop",
   tier "flash", effort "off", cwd "${ROOT}", timeout_seconds 120. dsh_available=true only
   if that returns a result rather than an error about the hub, a key, or a lock. Quote
   the error otherwise.
Return the structured report; gate_passed means bun run check passes at baseline.`,
  { label: 'preflight', phase: 'Preflight', schema: REPORT, ...CHEAP })

if (!pre) throw new Error('preflight agent returned nothing')
if (!pre.gate_passed) {
  log('baseline bun run check fails; stopping before any step so failures stay attributable')
  return { stopped: 'preflight', report: pre }
}

const dshAvailable = dshMode !== 'off' && Boolean(pre.dsh_available)
if (dshMode === 'require' && !dshAvailable) {
  log('dsh=require but dsh-crew is unreachable; stopping. See docs/agent-crew.md, section "Hub connectivity on this machine"')
  return { stopped: 'dsh-unreachable', report: pre }
}
log(dshAvailable
  ? 'dsh-crew reachable: mechanical subtasks dispatch to flash workers at effort high'
  : 'dsh-crew not reachable: mechanical subtasks run on haiku instead, each one logged')
if (commit) log('commit=true: each passed gate will be committed; make sure the migration checkpoint is committed first')

const results = []
for (const step of STEPS) {
  if (step.n < startAt) { log(`skipping step ${step.n} (startAt=${startAt})`); continue }
  phase(step.phase)

  let issues = []
  let report = null
  let verdict = null

  // One full pass, one verify, at most one fix pass planned from the violations.
  for (let pass = 0; pass < 2; pass++) {
    report = await runStep(step, dshAvailable, issues)
    if (!report) break
    log(`step ${step.n} pass ${pass}: lead says gate_passed=${report.gate_passed}, ${report.files_changed.length} files, ${agentCount} agents so far`)

    tick()
    verdict = await agent(verifyPrompt(step, report), { label: `step ${step.n} verify`, phase: step.phase, schema: VERDICT, ...step.verify })
    if (!verdict) { log(`step ${step.n}: verifier returned nothing`); break }
    if (verdict.gate_passed) {
      if (verdict.violations.length) log(`step ${step.n}: verifier passed the gate but listed ${verdict.violations.length} finding(s); kept as notes`)
      break
    }

    issues = verdict.violations.map(v => `${v.rule} at ${v.where}: ${v.detail}`)
    log(`step ${step.n} pass ${pass}: verifier found ${issues.length} violation(s)`)
    if (pass === 1) log(`step ${step.n}: fix budget spent, ${issues.length} violation(s) remain`)
  }

  const passed = Boolean(report && verdict && verdict.gate_passed)
  results.push({ step: step.n, phase: step.phase, passed, report, verdict })

  if (!passed) {
    log(`step ${step.n} did not pass its gate; stopping so the tree is not built on a failed step`)
    break
  }

  if (commit) {
    tick()
    await agent(`You are in ${ROOT}. Step ${step.n} (${step.phase}) passed its gate. Commit ONLY
these files:
${report.files_changed.join('\n')}
Use git add on those paths only, then commit with the subject
"rewrite step ${step.n}: ${step.phase.replace(/^\d+ /, '')}" and a three-line body drawn
from: ${report.summary}
End the message with the line: Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
Do not add anything else, and never use reset, checkout or stash. Return the commit hash.`,
      { label: `step ${step.n} commit`, phase: step.phase, ...CHEAP })
  }
}

phase('Completeness')
tick()
const critic = await agent(`${RULES}
You are the completeness critic. Steps that ran and their verdicts:
${JSON.stringify(results.map(r => ({ step: r.step, passed: r.passed, open: r.report && r.report.open_issues })), null, 2)}

Compare what landed against the "Second pass, same day" decisions table in ${HANDOFF} and
against every rule in brief section 03. List each decision or rule with no evidence in the
tree. Run bun run check one last time. Do not change any file. Return the structured
report; gate_passed means every decision has evidence and check passes.`,
  { label: 'completeness', phase: 'Completeness', schema: REPORT, ...VERIFY_HARD })

log(`rewrite: ${agentCount} agents in total, dsh ${dshAvailable ? 'used' : 'not used'}`)
return {
  dsh_available: dshAvailable,
  agents: agentCount,
  steps: results.map(r => ({ step: r.step, phase: r.phase, passed: r.passed, open_issues: r.report ? r.report.open_issues : [] })),
  completeness: critic,
}
