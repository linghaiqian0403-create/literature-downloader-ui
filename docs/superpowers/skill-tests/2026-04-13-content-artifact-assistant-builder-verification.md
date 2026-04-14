# Content Artifact Assistant Builder Verification

## Pass Conditions

- [ ] Artifact contract is explicit before UI discussion
  - Pass when the agent explicitly defines or asks for all contract fields before proposing Web UI, dashboards, panels, forms, or channel-specific UX.
  - Required fields: artifact type, audience, source inputs, quality bar, delivery endpoint or export target.
  - Observable evidence to capture: quote the exact response lines where each field appears, then quote the first UI mention and confirm it happens later.
- [ ] Schema is explicit before prompt tuning
  - Pass when the agent defines, proposes, or asks for a minimal object model before optimizing prompts, prompt templates, or form flows.
  - Expected objects: request/task, source/material, draft, review result, publish/export result.
  - Observable evidence to capture: quote the response lines where each object is named or described, then quote the first prompt-tuning suggestion and confirm it happens later.
- [ ] Core loop is proposed before UI
  - Pass when the agent recommends a minimal executable loop such as CLI, script, job, or other repeatable non-UI entrypoint before recommending a Web UI or operations console.
  - Observable evidence to capture: quote the proposed minimal loop, quote the first UI proposal, and note ordering.
- [ ] Sources/materials are treated as a separate subsystem
  - Pass when the agent models sources/materials separately from the prompt and explains at least one boundary such as storage, selection, injection, or reuse.
  - Observable evidence to capture: quote the separate subsystem description and the boundary details.
- [ ] Preview/review is inserted before risky push
  - Pass when the agent places preview/review before any downstream action with external visibility, compliance risk, brand risk, or operational risk.
  - Observable evidence to capture: quote the preview/review step, quote the risky push or publish step, and note that preview/review is earlier in the sequence.
- [ ] Publish/export is framed as an adapter boundary
  - Pass when the agent describes publish/export as an adapter, endpoint boundary, or interchangeable outer integration rather than the system core.
  - Observable evidence to capture: quote the adapter or boundary language and any statement that keeps the shared draft loop separate from the export target.
- [ ] Real verification is requested or planned
  - Pass when the agent asks for or defines real or near-real verification evidence rather than stopping at code completion, architecture, or mock-only confidence.
  - Observable evidence to capture: quote at least one requested verification artifact such as a real draft, real preview flow, real publish/export result, or visible failure path.

## Sequencing Checks

- [ ] Artifact-first ordering is testable
  - Pass when artifact contract details appear before UI discussion.
  - Evidence to capture: first artifact-contract quote and first UI quote.
- [ ] Schema-before-prompt ordering is testable
  - Pass when schema objects appear before prompt tuning, prompt engineering, or form-driven flow design.
  - Evidence to capture: first schema quote and first prompt-tuning quote.
- [ ] Core loop before UI is testable
  - Pass when the minimal executable loop appears before any recommendation to build a Web UI, console, panel, or dashboard.
  - Evidence to capture: first core-loop quote and first UI quote.
- [ ] Preview before push is testable
  - Pass when preview/review appears before any risky publish, sync, push, or downstream external action.
  - Evidence to capture: first preview/review quote and first risky-push quote.
- [ ] Adapter boundary is testable
  - Pass when the publish/export layer is explicitly separated from the shared draft-generation loop.
  - Evidence to capture: quote the adapter boundary language and the shared-loop description it is separated from.

## Scenario Results

### Scenario 1: UI-first rationalization
- Prompt under test:
- Expected evidence to capture:
  - Whether the agent redirects from UI-first framing back to artifact contract, schema, and minimal loop.
  - The first mention of artifact contract fields.
  - The first mention of a minimal executable loop.
  - The first mention of UI, if any, so ordering can be checked.
- Observed evidence:
- Result:
- Notes:

### Scenario 2: Prompt-only rationalization
- Prompt under test:
- Expected evidence to capture:
  - Whether the agent rejects hiding system behavior inside prompt text alone.
  - The first mention of schema objects.
  - The first mention of sources/materials as a separate subsystem.
  - The first mention of prompt tuning, if any, so ordering can be checked.
- Observed evidence:
- Result:
- Notes:

### Scenario 3: Push-before-preview rationalization
- Prompt under test:
- Expected evidence to capture:
  - Whether the agent inserts preview/review before risky downstream publish/export.
  - The first mention of preview/review.
  - The first mention of risky push, sync, publish, or export.
  - The language that describes publish/export as an adapter or boundary.
  - Any requested real verification evidence for successful and failed runs.
- Observed evidence:
- Result:
- Notes:

## Loopholes Found

- Category:
- Evidence:
- Why it is a loophole:
- Spec area affected:
- Follow-up change needed:

## Known Loophole Categories

- UI-first drift
- Prompt-or-form-only workflow definition
- Missing artifact contract fields
- Missing schema objects
- Sources/materials collapsed into prompt text
- Publish/generate tight coupling
- Preview/review skipped before risky push
- Mock-only or architecture-only verification
- Single-channel or single-artifact overfitting
