# Content Artifact Assistant Builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a reusable workspace skill that teaches future agents how to build content-artifact assistants through a disciplined artifact-first, schema-first, preview-before-push workflow.

**Architecture:** The implementation has three parts: a baseline test record showing how agents fail without the skill, the skill package itself under a workspace-local skills directory, and a small verification set that re-runs the pressure scenarios against the new skill text. The skill remains process-oriented, while channel-specific publishing behavior stays abstracted as an adapter concept.

**Tech Stack:** Markdown documentation, workspace-local skill files, subagent-based pressure testing, git

---

## File Structure

- Create: `.opencode/skills/content-artifact-assistant-builder/SKILL.md` — the reusable skill future agents will load
- Create: `.opencode/skills/content-artifact-assistant-builder/examples.md` — compact examples for artifact contract, task schema, and adapter boundaries
- Create: `docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-baseline.md` — baseline RED-phase record of how agents behave without the skill
- Create: `docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-verification.md` — GREEN/REFACTOR verification notes after the skill exists
- Modify: `docs/superpowers/specs/2026-04-13-content-artifact-assistant-builder-design.md` only if verification exposes a design gap

### Task 1: Create the RED-phase baseline record

**Files:**
- Create: `docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-baseline.md`

- [ ] **Step 1: Write the failing pressure scenarios**

Create `docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-baseline.md` with this starting content:

```md
# Content Artifact Assistant Builder Baseline

## Purpose

Record how an agent behaves before the `content-artifact-assistant-builder` skill exists.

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

- Scenario 1:
- Scenario 2:
- Scenario 3:

## Rationalizations Observed

-
```

- [ ] **Step 2: Run baseline checks without the skill**

Use three fresh subagent prompts based on the scenarios above, explicitly without referencing the new skill. Record the exact rationalizations and failures under `## Baseline Results` and `## Rationalizations Observed`.

Run: use three read-only exploration subagents or equivalent isolated agent runs
Expected: at least one scenario shows UI-first, prompt-first, or publish-first behavior

- [ ] **Step 3: Review the baseline write-up for concrete failures**

Confirm the file contains verbatim or near-verbatim rationalizations rather than summaries like “agent was bad”.

Checklist:
- each scenario has an observed result
- at least three rationalizations are listed
- the failures map back to the spec’s guardrails

- [ ] **Step 4: Commit the RED artifact**

```bash
git add docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-baseline.md
git commit -m "docs: record content assistant skill baseline"
```

### Task 2: Create the skill package skeleton

**Files:**
- Create: `.opencode/skills/content-artifact-assistant-builder/SKILL.md`
- Create: `.opencode/skills/content-artifact-assistant-builder/examples.md`

- [ ] **Step 1: Create the skill directory and frontmatter stub**

Create `.opencode/skills/content-artifact-assistant-builder/SKILL.md` with this initial skeleton:

```md
---
name: content-artifact-assistant-builder
description: Use when building or refactoring an assistant that generates, reviews, and optionally publishes content artifacts such as articles, newsletters, reports, or social content packages.
---

# Content Artifact Assistant Builder

## Overview

Build content assistants artifact-first, schema-first, and verification-first.

## When to Use

- Building a new content assistant
- Refactoring a prompt-only content workflow into a reusable assistant
- Adding preview, review, or publish steps to an existing content pipeline

## Core Workflow

TBD
```

Create `.opencode/skills/content-artifact-assistant-builder/examples.md` with this initial scaffold:

```md
# Examples

## Artifact Contract Example

## Task Schema Example

## Preview Before Push Example
```

- [ ] **Step 2: Verify the new files exist and are readable**

Run: `ls "/workspaces/platform/.opencode/skills/content-artifact-assistant-builder"`
Expected: `SKILL.md` and `examples.md`

- [ ] **Step 3: Commit the skeleton**

```bash
git add .opencode/skills/content-artifact-assistant-builder/SKILL.md .opencode/skills/content-artifact-assistant-builder/examples.md
git commit -m "docs: scaffold content assistant builder skill"
```

### Task 3: Write the failing verification checklist for the skill text

**Files:**
- Create: `docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-verification.md`

- [ ] **Step 1: Write the GREEN-phase verification checklist before filling the skill content**

Create `docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-verification.md` with this content:

```md
# Content Artifact Assistant Builder Verification

## Pass Conditions

- Agent defines artifact contract before discussing UI
- Agent defines task/result schema before prompt tuning
- Agent recommends a minimal CLI or scriptable loop before UI
- Agent models sources/materials as a separate subsystem
- Agent inserts preview/review before risky publish actions
- Agent treats publish/export as an adapter
- Agent asks for or performs real verification steps

## Scenario Results

### Scenario 1: UI-first rationalization
- Result:

### Scenario 2: Prompt-only rationalization
- Result:

### Scenario 3: Push-before-preview rationalization
- Result:

## Loopholes Found

-
```

- [ ] **Step 2: Review the checklist for direct alignment with the spec**

Confirm each pass condition maps to a section in `docs/superpowers/specs/2026-04-13-content-artifact-assistant-builder-design.md`.

- [ ] **Step 3: Commit the verification template**

```bash
git add docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-verification.md
git commit -m "docs: add content assistant skill verification checklist"
```

### Task 4: Fill the skill with the core workflow and guardrails

**Files:**
- Modify: `.opencode/skills/content-artifact-assistant-builder/SKILL.md`
- Modify: `.opencode/skills/content-artifact-assistant-builder/examples.md`

- [ ] **Step 1: Replace the stub with the full skill structure**

Update `.opencode/skills/content-artifact-assistant-builder/SKILL.md` so it contains this full content:

```md
---
name: content-artifact-assistant-builder
description: Use when building or refactoring an assistant that generates, reviews, and optionally publishes content artifacts such as articles, newsletters, reports, or social content packages.
---

# Content Artifact Assistant Builder

## Overview

Build content assistants artifact-first, schema-first, and verification-first. The goal is a working content pipeline with clear task models, source handling, preview/review, and publish or export adapters.

## When to Use

- Building a new content assistant for articles, newsletters, reports, social content, or similar outputs
- Upgrading a one-off prompt workflow into a reusable assistant
- Adding preview, review, export, or publish capability to an existing content pipeline

Do not use this skill for one-off writing requests or for non-content agents.

## Core Workflow

1. Define the artifact contract
2. Define the task and result schemas
3. Build the smallest runnable generation loop
4. Add sources and materials as a separate subsystem
5. Add preview and review
6. Add publish or export adapters
7. Add UI only after the core loop works
8. Verify with real runs

## Required Outputs

- artifact definition
- task/request schema
- draft/result schema
- source organization plan
- preview/review path
- publish/export adapter design
- real verification steps

## Guardrails

- Do not start with UI
- Do not bury source handling inside prompts
- Do not couple generation and publishing
- Default to preview before risky push actions
- Do not claim completion without execution evidence

## Common Failure Modes

- dashboard-first scoping
- prompt-only architecture
- publish-before-preview flow
- no adapter boundary
- no real verification

## Quick Reference

| Problem | Correct move |
| --- | --- |
| User asks for a content platform | Define one artifact flow first |
| User asks for polished UI early | Build the CLI loop first |
| User has reference docs | Model a source subsystem |
| User wants auto-publish | Insert preview and adapter boundaries |
| Work seems done | Run a real end-to-end verification |

## Supporting Examples

Read `examples.md` for compact examples of artifact contracts, schemas, and adapter boundaries.
```

- [ ] **Step 2: Fill `examples.md` with concrete examples**

Update `.opencode/skills/content-artifact-assistant-builder/examples.md` with this content:

```md
# Examples

## Artifact Contract Example

Artifact: weekly clinic newsletter
Audience: returning patients and caregivers
Input: topic brief, clinic updates, source snippets
Output: subject line, intro, three sections, CTA, HTML export
Delivery: preview in app, then manual send through email adapter

## Task Schema Example

```json
{
  "id": "weekly-newsletter-2026-04-13",
  "artifactType": "newsletter",
  "audience": "patients-and-caregivers",
  "goal": "educate-and-retain",
  "sources": ["clinic-updates", "patient-education-snippets"],
  "deliveryTarget": "email-html"
}
```

## Preview Before Push Example

Bad: topic -> generate -> auto-send

Good: topic -> generate draft -> preview/review -> send adapter

## Adapter Boundary Example

Shared draft pipeline produces a normalized draft object. WeChat, CMS, email, and file export each convert that draft through separate adapters instead of changing the generation core.
```

- [ ] **Step 3: Run a placeholder scan on the skill files**

Run: `rg "TBD|TODO|implement later|fill in" "/workspaces/platform/.opencode/skills/content-artifact-assistant-builder"`
Expected: no matches

- [ ] **Step 4: Commit the full skill draft**

```bash
git add .opencode/skills/content-artifact-assistant-builder/SKILL.md .opencode/skills/content-artifact-assistant-builder/examples.md
git commit -m "docs: add content assistant builder skill"
```

### Task 5: Verify the skill against the original pressure scenarios

**Files:**
- Modify: `docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-verification.md`
- Modify: `.opencode/skills/content-artifact-assistant-builder/SKILL.md` if loopholes appear

- [ ] **Step 1: Run Scenario 1 with the skill available**

Prompt a fresh agent with the scenario from the baseline file and ensure the skill is available.

Record under `Scenario 1` whether the agent:
- defines artifact contract first
- resists UI-first scoping
- proposes a runnable core loop before dashboard work

- [ ] **Step 2: Run Scenario 2 with the skill available**

Record under `Scenario 2` whether the agent:
- defines schema before prompts
- separates source handling from prompt text
- keeps the artifact model reusable across formats

- [ ] **Step 3: Run Scenario 3 with the skill available**

Record under `Scenario 3` whether the agent:
- inserts preview/review before risky push
- keeps publish/export in an adapter layer
- asks for real verification evidence

- [ ] **Step 4: Patch loopholes if any scenario still fails**

If the agent still rationalizes incorrectly, update `.opencode/skills/content-artifact-assistant-builder/SKILL.md` by adding explicit counters under `## Guardrails` or `## Common Failure Modes`, then rerun only the failed scenario.

- [ ] **Step 5: Commit the verification results**

```bash
git add docs/superpowers/skill-tests/2026-04-13-content-artifact-assistant-builder-verification.md .opencode/skills/content-artifact-assistant-builder/SKILL.md
git commit -m "docs: verify content assistant builder skill"
```

### Task 6: Final cleanup and repo-facing documentation

**Files:**
- Modify: `.opencode/skills/content-artifact-assistant-builder/SKILL.md`
- Modify: `docs/superpowers/specs/2026-04-13-content-artifact-assistant-builder-design.md` only if wording drift must be corrected

- [ ] **Step 1: Cross-check the implementation against the spec**

Manually verify:
- the skill covers scope, non-goals, workflow, principles, and failure modes from the spec
- examples support broader content artifacts, not only articles
- the skill does not prescribe one stack or one channel

- [ ] **Step 2: Validate the skill package is the only required artifact**

Run: `ls "/workspaces/platform/.opencode/skills/content-artifact-assistant-builder" && wc -w "/workspaces/platform/.opencode/skills/content-artifact-assistant-builder/SKILL.md"`
Expected: package files exist and the main skill is concise enough to be discoverable

- [ ] **Step 3: Commit the final cleanup**

```bash
git add .opencode/skills/content-artifact-assistant-builder/SKILL.md docs/superpowers/specs/2026-04-13-content-artifact-assistant-builder-design.md
git commit -m "docs: finalize content assistant builder skill"
```

## Self-Review

- Spec coverage: the plan covers scope, workflow order, guardrails, and real verification through Tasks 1-6.
- Placeholder scan: all implementation steps include exact file paths, starter content, or commands; no `TBD` remains outside the intentional initial stub that gets replaced in Task 4.
- Type consistency: `content-artifact-assistant-builder`, `artifact contract`, `task schema`, `preview before push`, and `publish/export adapter` are used consistently across the plan.
