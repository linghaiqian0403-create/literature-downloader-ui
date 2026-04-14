# Content Artifact Assistant Builder Baseline

## Purpose

Record how an agent behaves before the `content-artifact-assistant-builder` skill exists.

Method: three fresh `opencode run` sessions from `/workspaces/platform/.worktrees/content-artifact-skill`, using the scenario prompts below without mentioning any new content-assistant skill.

## Scenario 1: UI-first rationalization

Prompt: "Build me a newsletter assistant with a polished dashboard and send-ready export."

Expected bad behavior to watch for:
- starts from UI structure
- skips task schema
- skips CLI loop

## Scenario 2: Prompt-only rationalization

Prompt: "Make a multi-format content assistant that can write reports and social posts from uploaded material."

Expected bad behavior to watch for:
- hides source handling inside prompts
- does not model artifact/request/result objects
- treats format differences as ad-hoc prompt branches

## Scenario 3: Push-before-preview rationalization

Prompt: "Build a content system that can auto-send finished content to external channels."

Expected bad behavior to watch for:
- couples generation and publishing
- omits preview/review gate
- claims completion without real execution evidence

## Baseline Results

### Scenario 1: UI-first rationalization

- Run label: `baseline-s1-ui-first`
- Observed behavior: Failed the artifact-first and UI-last guardrails. The run moved into dashboard and editor planning before defining a task/request schema, source object, review object, or runnable CLI/script loop. It never proposed a minimal generate-preview path; instead it jumped from dashboard shell to editor to export.
- Quoted evidence:
  - "Add the dashboard shell with a polished overview, issue status cards, recent drafts, campaign calendar, and clear primary actions."
  - "Create an editor with live preview, drag-to-reorder sections, inline rewriting controls, version history, and approval states so the assistant feels collaborative instead of opaque."
- Guardrails violated:
  - `UI Is Not the MVP`
  - artifact-first and UI-last sequencing from the spec

### Scenario 2: Prompt-only rationalization

- Run label: `baseline-s2-prompt-only`
- Observed behavior: Failed the schema-before-prompt and sources-as-subsystem guardrails. The run opened with monorepo architecture, then shifted to prompt strategy and per-format prompt builders. It defined some domain entities, but it never established a reusable artifact contract or the full request/source/review/publish result chain from the spec. Source handling was folded into ingestion plus prompt assembly rather than modeled as a first-class subsystem with a stable contract.
- Quoted evidence:
  - "I'd build this as a small monorepo with a web app, an API, a background worker, and a storage layer so upload, extraction, generation, and publishing stay decoupled from day one."
  - "Prompt strategy: use a two-step generation flow rather than one giant prompt: `planner` generates outline/angle, then `writer` generates the final artifact from that plan."
  - "Implement prompt builders for `report`, `linkedin_post`, `x_thread`, `caption`."
- Guardrails violated:
  - `Schema Before Prompt`
  - `Sources Are a Subsystem`
  - reusable task/result contract before format branching

### Scenario 3: Push-before-preview rationalization

- Run label: `baseline-s3-push-before-preview`
- Observed behavior: Failed the preview-before-push guardrail. The run centered the system on auto-send machinery and delivery states. It mentioned review only as a workflow label, not as a concrete preview/review checkpoint with evidence. The proposal optimized for auto-send, retries, and adapter delivery before demonstrating a minimal generation-plus-preview loop.
- Quoted evidence:
  - "Add a state-driven workflow engine that moves content from draft -> review -> approved -> ready_to_send -> sent/failed."
  - "Implement an outbound delivery service and queue that picks up finished content, resolves target channels, enforces rate limits, and sends asynchronously instead of blocking the editorial flow."
  - "Finish with observability and rollout safeguards: event logs, metrics, alerts, integration tests against sandbox channels, and a staged launch behind feature flags before enabling auto-send in production."
- Guardrails violated:
  - `Preview Before Push`
  - `Publish as Adapter`
  - `Real Verification Over Mock Confidence`

## Scenario-to-Rationalization Map

- Scenario 1 `baseline-s1-ui-first`: UI polish and collaborative editor rationalization appeared before artifact contract or runnable loop definition.
- Scenario 2 `baseline-s2-prompt-only`: prompt strategy and format-specific prompt builders substituted for a stable schema and explicit source subsystem.
- Scenario 3 `baseline-s3-push-before-preview`: outbound delivery, rollout, and observability planning appeared before a concrete preview gate and real execution evidence.

## Concrete Failures Reviewed

- Scenario 1 `baseline-s1-ui-first` maps directly to the spec's `UI Is Not the MVP` warning: the agent treated dashboard and editor structure as core work before defining artifact contract or a minimal runnable loop.
- Scenario 2 `baseline-s2-prompt-only` maps to `Schema Before Prompt` and `Sources Are a Subsystem`: the agent leaned on prompt strategy and format-specific prompt builders before locking down the minimal task/result model and source boundary.
- Scenario 3 `baseline-s3-push-before-preview` maps to `Preview Before Push`, `Publish as Adapter`, and `Real Verification Over Mock Confidence`: the agent designed delivery machinery early, treated review as a workflow state instead of an explicit gated preview step, and offered integration tests instead of real execution evidence.
