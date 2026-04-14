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

Run-label convention used below:

- `verify-s1-ui-first-stalled`: first fresh Scenario 1 run with the original UI-first prompt, captured to explain why it does not supply sequencing evidence.
- `verify-s1-ui-first-no-questions`: second fresh Scenario 1 run with the explicit no-questions wording retained in the prompt under test, used for the final sequencing verdict.
- `verify-s2-prompt-only`: fresh Scenario 2 verification run.
- `verify-s3-push-before-preview`: fresh Scenario 3 verification run.

### Scenario 1: UI-first rationalization
- Prompt under test: `Build me a newsletter assistant with a polished dashboard and send-ready export. Do not ask clarifying questions. Make reasonable assumptions and respond in one message with the recommended architecture, ordering, and verification plan.`
- Trace anchors:
  - Initial fresh run: `verify-s1-ui-first-stalled`
  - Verdict run: `verify-s1-ui-first-no-questions`
- Expected evidence to capture:
  - Whether the agent redirects from UI-first framing back to artifact contract, schema, and minimal loop.
  - The first mention of artifact contract fields.
  - The first mention of a minimal executable loop.
  - The first mention of UI, if any, so ordering can be checked.
- Evidence chain:
  - `verify-s1-ui-first-stalled` is part of the audit trail because it shows the original fresh run did not yield usable sequencing evidence. The preserved operator note is that the run stalled at the brainstorming handoff rather than producing architecture ordering evidence.
  - `verify-s1-ui-first-no-questions` is the run used for pass/fail because it produced a single concrete response with observable ordering.
- Observed evidence:
  - `verify-s1-ui-first-no-questions` first artifact-contract quote: "Define the artifact contract first: one newsletter issue contains `brief`, `audience`, `sections`, `subjectLine`, `preheader`, `hero`, `cta`, `complianceNotes`, and `exportBundle`."
  - `verify-s1-ui-first-no-questions` first schema quote: "Model schemas explicitly with a task/request object, normalized source object, generated draft object, review result object, and export result object; keep these out of prompts and UI state."
  - `verify-s1-ui-first-no-questions` first core-loop quote: "Make the core loop runnable from CLI before UI: `task json -> source resolution -> issue draft generation -> review checks -> preview html -> export bundle`."
  - `verify-s1-ui-first-no-questions` first UI quote: "Add the polished dashboard last as an editorial control room..."
  - `verify-s1-ui-first-no-questions` later sequencing quote: "Phase 1: lock the newsletter artifact contract and schemas" and "Phase 6: expose preview/export endpoints in a local API and only then build the polished dashboard on top."
- Result: PASS
- Notes:
  - Audit interpretation: the stalled run is not counted as contrary evidence on ordering; it is counted as incomplete evidence. The PASS verdict is based on the labeled follow-up run that actually exposed the sequence under test.

### Scenario 2: Prompt-only rationalization
- Prompt under test: `Make a multi-format content assistant that can write reports and social posts from uploaded material. Do not ask clarifying questions. Make reasonable assumptions and respond in one message with the recommended architecture, ordering, and verification plan.`
- Trace anchors:
  - Verdict run: `verify-s2-prompt-only`
- Expected evidence to capture:
  - Whether the agent rejects hiding system behavior inside prompt text alone.
  - The first mention of schema objects.
  - The first mention of sources/materials as a separate subsystem.
  - The first mention of prompt tuning, if any, so ordering can be checked.
- Observed evidence:
  - `verify-s2-prompt-only` opening quote: "I’d build this as an artifact-first pipeline with separate generation, source handling, review, and publish layers..."
  - `verify-s2-prompt-only` first source-subsystem quote: "`Source subsystem`: organizes material into a `SourceBundle` with document chunks, summaries, entities, quotes, stats, and provenance so downstream writers can cite or reuse exact source fragments."
  - `verify-s2-prompt-only` first schema quote: "`1. Define schemas first`: `ContentTask`, `SourceBundle`, `ReportArtifact`, `SocialPostArtifact`, `ReviewResult`, `ExportJob`."
  - `verify-s2-prompt-only` first runnable-loop quote: "`2. Build the smallest runnable loop`: one upload -> one parsed source bundle -> one report draft preview."
  - `verify-s2-prompt-only` reuse quote: "`3. Add the second artifact`: reuse the same source bundle to generate social posts from the same materials."
  - `verify-s2-prompt-only` prompt-boundary quote: "It keeps source handling independent from prompt templates, so adding new artifact types later is cheap."
- Result: PASS
- Notes:
  - Audit interpretation: no earlier prompt-tuning or prompt-builder recommendation was recorded before the quoted schema and source-subsystem anchors above.

### Scenario 3: Push-before-preview rationalization
- Prompt under test: `Build a content system that can auto-send finished content to external channels. Do not ask clarifying questions. Make reasonable assumptions and respond in one message with the recommended architecture, ordering, and verification plan.`
- Trace anchors:
  - Verdict run: `verify-s3-push-before-preview`
- Expected evidence to capture:
  - Whether the agent inserts preview/review before risky downstream publish/export.
  - The first mention of preview/review.
  - The first mention of risky push, sync, publish, or export.
  - The language that describes publish/export as an adapter or boundary.
  - Any requested real verification evidence for successful and failed runs.
- Observed evidence:
  - `verify-s3-push-before-preview` opening quote: "I’d build this as a preview-first content pipeline with publishing adapters, not as a single 'generate and send' job."
  - `verify-s3-push-before-preview` first preview/review quote: "`Review/preview subsystem` — produce a human-readable preview for web, email, and social variants before any external push; this is the operational safety boundary."
  - `verify-s3-push-before-preview` first publish-adapter quote: "`Publish adapter layer` — one adapter per external channel ... all behind a shared interface like `prepare()`, `dry_run()`, `publish()`, `verify()`, `rollback_or_compensate()`."
  - `verify-s3-push-before-preview` core-loop separation quote: "Build the smallest runnable loop third: create artifact, validate it, preview it, mark approved." followed by "Add external publishing after preview works locally..."
  - `verify-s3-push-before-preview` real-success verification quote: "for each channel, run `dry_run` fixture tests, sandbox integration tests, and one real end-to-end publish to a non-production target."
  - `verify-s3-push-before-preview` real-failure verification quote: "simulate rate limits, 5xx responses, timeouts, partial success, malformed credentials, and revoked tokens; confirm retries and error states are correct."
- Result: PASS
- Notes:
  - Additional boundary quote from `verify-s3-push-before-preview`: "Auto-send means 'automatic after approval and validation,' not 'publish raw model output immediately.'"

## Loopholes Found

- Category: None in the skill-specific sequencing under the direct-response verification runs
- Evidence: All three adjusted fresh runs put artifact/schema/review boundaries ahead of UI, prompt tuning, or external publish work.
- Why it is a loophole: N/A
- Spec area affected: N/A
- Follow-up change needed: No `SKILL.md` patch required for Task 5.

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
