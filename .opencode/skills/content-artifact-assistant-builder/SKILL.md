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

## Non-Goals

- Do not treat this as a general-purpose agent build guide
- Do not assume one stack, model provider, UI, or channel
- Do not require real publishing if export or preview is enough for the current stage

## Core Workflow

1. Define the artifact contract
2. Define the task and result schemas
3. Build the smallest runnable generation loop
4. Add sources and materials as a separate subsystem
5. Add preview and review
6. Add publish or export adapters
7. Add UI only after the core loop works
8. Verify with real runs
9. Close out with usage and handoff documentation

## Required Outputs

- artifact definition
- task/request schema
- draft/result schema
- source organization plan
- preview/review path
- publish/export adapter design
- real verification steps
- closeout notes covering usage, boundaries, task format, verification, and run notes

## Principles

- artifact first
- schema before prompt
- sources are a subsystem
- preview before push
- publish as adapter
- real verification over mock confidence
- UI is not the MVP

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
