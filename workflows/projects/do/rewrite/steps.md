# Rewrite steps and gates

Read only the heading for the current step. The requirements below are adapted
from [source.claude.js](source.claude.js); the handoff and architecture
documents remain authoritative when the repository has moved beyond an old
line number or implementation detail.

## Step 1: API under `/api`

Move every HTTP route in `tutor_web/app.py` under `/api/`. Keep the two static
mounts and `/data` where they are. Collapse the Vite proxy rules to one `/api`
rule. Update browser fetches, contracts, HTTP-addressing MCP code, and tests.
Keep PLAN and LOGBOOK reachable under `/api/{name}.md`.

Correct malformed JSON response handling for a non-object ledger body and an
oversized declared `Content-Length`, with a test for each path.

Gate: `bun run check` passes. The dev server serves the hub, a lesson, and a
visualizer; `/api/selection`, `/api/ledger.json`,
`/api/context/bcast-rules`, and `/api/PLAN.md` work through the single proxy;
both error-path tests exist and pass.

Refute by finding a root-level API route, an old fetch path, or a weakened test.

## Step 2: Write surface

Expose session open and close, parked runs, and node projections by wrapping
the existing tutor modules. Preserve every run field sent by `probe.html`,
including confidence before feedback, elapsed time, support level,
independence, and commit time. Attempts and transitions remain agent-written
through MCP. The HTTP client must not gain a competence-writing route.

Use Pydantic response models so OpenAPI describes every new or touched route.
Generate the TypeScript client from OpenAPI through `bun` into
`contracts/generated/`. Wire generation and drift checking into the existing
type and full gates. Remove the hand-written client after its final import is
gone.

Add route tests and an end-to-end test that parks a run over HTTP, reviews it
through the same function MCP uses with a rubric, then reads the attempt from
the projection and proves confidence predates feedback.

Gate: `bun run check` passes, the end-to-end test passes, and OpenAPI contains
a named schema for every new response.

Refute by finding an HTTP competence or attempt writer, an untyped response,
or generated types that drift from the running server.

## Step 3: Host shell

Add the React and TypeScript host toolchain with Vite, Vitest, and Playwright.
Keep existing static pages available.

Build the shell in `web/src`: command palette trigger, pane toggle, tutor/tool
mode, obligations-owed count, real URLs for panes, reload and history restore,
and scope-owned workspace state under `data/`. Implement the panel lifecycle in
the architecture note, including inject, mount, unmount, unwind, and stand-down
when a required service is absent.

Resolve the Cordis decision with evidence. Use the published package if it is
usable. Otherwise vendor the smallest compatible context, inject, provides,
and unwind subset, then record the decision in the architecture note.

Extend the existing CSS tokens with the specified elevation, motion, reduced
motion, and named z-layer values. Build the button, chip, pane frame, bar, and
field primitives on those tokens without a component library.

Mount the existing hub as one reversible legacy pane so every current view
stays reachable. Serve the SPA with known static files first and unknown
application routes falling back to the shell.

Add component tests and a Playwright smoke that opens every pane URL and fails
on console errors. Include both in `bun run check`.

Gate: the full check, component tests, and browser smoke pass; every old hub
view is reachable by URL with a clean console; the Cordis decision is recorded.

Refute by finding a pane that leaks on unmount, workspace state in
`localStorage`, a magic z-index, a component library, or a static page that no
longer opens cold.

## Step 4: Session pane

Build one session pane with two states.

Before commit, show the selector's one task, its ask as the page's largest
serif text, one selection reason with predicted effort, an answer area for
text, code, or a paper photo, confidence before feedback, agent-chosen support
level, one Commit action, and a collapsed chat tab that states its recorded
support cost. Keep explanations, rubric, dependency graph, totals, and the
open rail hidden.

On commit, park the full run payload. Lock the answer in place with confidence
and support visible. Show "parked for review" beside it, open the rail for
post-commit review, and add dependency and dependent chips that open the Graph
pane without drawing the graph here.

When review arrives, keep the left column fixed. Show the first causal error,
rubric score beside attempt count, opened obligations, and next due in the
review column. Below 72rem, put review beneath the locked answer. Reloading
must restore the session and parked run. Session settlement stays server-owned.

Gate: the full check passes; a browser run can answer, commit, reload, retain
the same state, receive a simulated MCP-path review, and keep the answer fixed;
Playwright covers both states.

Refute by finding forbidden pre-commit information, layout movement after
commit, a total or percentage, or a client action that closes a session or
writes a score.

## Step 5: Graph and obligations

Build a full-width Graph pane containing all 103 nodes and using `dag.js`
unchanged for layout. Encode competence, readiness, and obligations with
redundant visual channels. Add state and readiness filters plus find. Clicking
a node opens its Node pane. Keep total counts out of the chrome.

The Node pane shows the question, dependencies and available rationales,
dependents, tags, state, readiness, route, obligations and due times,
commit-gated subject context, sources converted sparsely for reached nodes,
linked artifacts and visualizers, and task-bank exposure freshness.

The Obligations pane follows selector order and supports inspect and defer. It
has no sorting, start action, or choose-from-list workflow.

Gate: the full check passes; Graph, Node, and Obligations URLs load with clean
consoles; graph clicks open Node; Obligations has no sorting or start action.

Refute by finding state carried by color alone, sortable obligations, a total
node count, or subject context exposed before commit.

## Step 6: Library, evidence, and legacy retirement

Build the Library pane with artifacts first and anchors second. Render
artifact-v2 blocks, including visualization controls and checkpoints. Run
agent-published artifacts in a sandboxed iframe with the architecture's
`postMessage` capability proxy and CSP. Render anchors as a draw-from-blank
grid backed by `data/anchors.json`, and keep each reference hidden until the
learner draws.

Build the Evidence pane as a readable event log. Show attempts with support,
rubric score beside attempt count, confidence against outcome, elapsed time,
exposure group, and mode. Show sessions, checkpoints, and transition decisions
with cited events. Put counts beside rates and avoid a single mastery score.
Move runtime and trace views here.

Retire the consult overlay, drawer, sidebar tab strip, and legacy pane. Move
hardcoded reference tables to data and render them from the Reference pane.
Remove unreachable `app.js` code. Every remaining iframe needs a sandbox, and
the SPA response needs a CSP.

Gate: the full check passes; retired chrome is absent from the DOM; `app.js` is
gone or contains only reached rendering support; every pane opens with a clean
console; the SPA has a CSP header; every iframe has a sandbox attribute.

Refute by finding an unsandboxed iframe, a rate without its count, a mastery
score, dead legacy code, or a reference table still hardcoded in HTML.
