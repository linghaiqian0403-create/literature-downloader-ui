# Doctor-Brand Early Paragraph Boost Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve real `doctor-brand` article opening paragraphs so first-person doctor viewpoint and clinic-observation paragraphs reliably upgrade into `opinionLeadBox` and `clinicalObservationBox` without regressing existing `professionalJudgmentBox`, `expertReminderBox`, or `patient-education` behavior.

**Architecture:** Keep the change isolated to the rule-classification layer in `wechat-block-rules.js`, then lock it down with focused renderer regressions and end-to-end `run-task` regressions. Use TDD for each rule refinement so the new opening-window behavior is proven before code changes and verified again against the current doctor-brand pipeline.

**Tech Stack:** Node.js, built-in `node:test`, `node:assert/strict`, existing WeChat assistant pipeline and renderer.

---

## File Map

- Modify: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/src/wechat-assistant/pipeline/wechat-block-rules.js`
  - Add the opening-window helper(s)
  - Add targeted early-paragraph phrase detection for `opinionLeadBox`
  - Add targeted early-paragraph phrase detection for `clinicalObservationBox`
  - Preserve existing doctor-brand priority order and current tail reminder behavior
- Modify: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/html-renderer.test.js`
  - Add failing renderer regressions for real early doctor-viewpoint and clinic-observation phrasing
  - Add negative tests proving the same phrasing later in the article does not over-upgrade
  - Add a priority regression proving strong judgment still wins over opening-viewpoint logic
- Modify: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/run-task.test.js`
  - Add a failing end-to-end regression built from the real doctor-brand opening pattern
  - Verify `bodyHtml` contains `opinionLeadBox` and `clinicalObservationBox` while retaining the existing modules

## Task 1: Add Opening-Paragraph Renderer Regression Tests

**Files:**
- Modify: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/html-renderer.test.js`
- Test: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Write the failing opening-viewpoint and opening-observation tests**

Add the following tests near the existing doctor-brand rule tests in `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml upgrades early first-person doctor viewpoint paragraphs into opinionLeadBox', () => {
  const html = renderWechatHtml([
    '# 标题',
    '',
    '作为医生，我想说的是：恢复快当然重要，但这从来不是我判断手术质量的第一标准。',
    '',
    '后面展开说明。',
  ].join('\n'), {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="opinionLeadBox"/);
});

test('renderWechatHtml upgrades early clinic observation paragraphs into clinicalObservationBox', () => {
  const html = renderWechatHtml([
    '# 标题',
    '',
    '门诊里很多患者一上来就会问：是不是恢复越快，就代表手术做得越成功？',
    '',
    '后面展开说明。',
  ].join('\n'), {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="clinicalObservationBox"/);
});
```

- [ ] **Step 2: Run the targeted renderer tests to verify the new tests fail**

Run:

```bash
node --test tests/wechat-assistant/html-renderer.test.js
```

Expected: FAIL on the two new tests because the current rules do not yet recognize these opening patterns.

- [ ] **Step 3: Add negative-position regressions before implementation**

Add these tests in the same file so the implementation cannot become a global over-match:

```js
test('renderWechatHtml does not upgrade the same doctor viewpoint phrase when it appears late as ordinary explanation', () => {
  const html = renderWechatHtml([
    '# 标题',
    '',
    '前言。',
    '',
    '中段说明。',
    '',
    '作为医生，我想说的是：这里更多是在补充解释，而不是作为开头观点引入。',
  ].join('\n'), {
    contentLine: 'doctor-brand',
  });

  assert.doesNotMatch(html, /data-block="opinionLeadBox"/);
});

test('renderWechatHtml does not upgrade generic patient mentions into clinicalObservationBox without clinic-source phrasing', () => {
  const html = renderWechatHtml([
    '# 标题',
    '',
    '很多患者担心恢复速度。',
  ].join('\n'), {
    contentLine: 'doctor-brand',
  });

  assert.doesNotMatch(html, /data-block="clinicalObservationBox"/);
});
```

- [ ] **Step 4: Run the renderer tests again to verify the suite still fails for the expected reason**

Run:

```bash
node --test tests/wechat-assistant/html-renderer.test.js
```

Expected: FAIL only on the new positive cases; the negative cases should already pass or at least not be the primary failure reason.

- [ ] **Step 5: Commit the red tests**

```bash
git add tests/wechat-assistant/html-renderer.test.js
git commit -m "test: add doctor-brand early paragraph regressions"
```

## Task 2: Implement Opening-Window Rule Refinements

**Files:**
- Modify: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/src/wechat-assistant/pipeline/wechat-block-rules.js`
- Test: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Add a failing priority regression for judgment-over-viewpoint behavior**

Before changing the implementation, add this test to `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml keeps professionalJudgmentBox priority over early first-person viewpoint phrases', () => {
  const html = renderWechatHtml([
    '# 标题',
    '',
    '作为医生，我想说的是：真正重要的不是恢复得比别人快，而是神经症状是否稳定。',
  ].join('\n'), {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="professionalJudgmentBox"/);
  assert.doesNotMatch(html, /data-block="opinionLeadBox"/);
});
```

- [ ] **Step 2: Run the renderer suite to confirm the priority regression behavior is captured before code changes**

Run:

```bash
node --test tests/wechat-assistant/html-renderer.test.js
```

Expected: The suite still fails because the opening positive cases are not implemented yet, but this test documents the priority guardrail before touching production code.

- [ ] **Step 3: Implement the minimal opening-window helpers and phrase groups**

Update `/workspaces/platform/.worktrees/doctor-brand-rule-opt/src/wechat-assistant/pipeline/wechat-block-rules.js` with code shaped like this:

```js
const DOCTOR_BRAND_EARLY_OPINION_PHRASES = [
  '作为医生，我想说的是',
  '作为医生我想说的是',
  '但作为医生',
  '在我看来',
  '我更在意的是',
  '我更想提醒的是',
];

const DOCTOR_BRAND_EARLY_OBSERVATION_PHRASES = [
  '门诊里很多患者',
  '门诊中很多患者',
  '临床上经常会遇到',
  '我接诊时常见到',
  '我接诊时经常遇到',
  '复诊时常见到',
];

function isEarlyParagraphWindow(index) {
  return index <= 3;
}

function matchesEarlyOpinionLead(text, index) {
  return isEarlyParagraphWindow(index) && includesAnyPhrase(text, DOCTOR_BRAND_EARLY_OPINION_PHRASES);
}

function matchesEarlyClinicalObservation(text, index) {
  return isEarlyParagraphWindow(index) && includesAnyPhrase(text, DOCTOR_BRAND_EARLY_OBSERVATION_PHRASES);
}
```

Then wire those helpers into `upgradeDoctorBrandParagraph()` without changing the existing top-level priority shape:

```js
function upgradeDoctorBrandParagraph(block, index, total) {
  const text = block.text;

  if (isShortJudgmentSentence(text) || includesAnyPhrase(text, DOCTOR_BRAND_JUDGMENT_PHRASES)) {
    return { type: 'professionalJudgmentBox', text };
  }

  if (
    includesAnyPhrase(text, DOCTOR_BRAND_OBSERVATION_PHRASES) ||
    matchesEarlyClinicalObservation(text, index)
  ) {
    return { type: 'clinicalObservationBox', text };
  }

  if (
    (isLeadPosition(index) && includesAnyPhrase(text, DOCTOR_BRAND_OPINION_PHRASES)) ||
    matchesEarlyOpinionLead(text, index)
  ) {
    return { type: 'opinionLeadBox', text };
  }

  if (isTailPosition(index, total) && includesAnyPhrase(text, DOCTOR_BRAND_REMINDER_PHRASES)) {
    return { type: 'expertReminderBox', text };
  }

  return block;
}
```

- [ ] **Step 4: Run the renderer tests and verify they pass**

Run:

```bash
node --test tests/wechat-assistant/html-renderer.test.js
```

Expected: PASS, including the new opening positive cases, the negative cases, and the priority regression.

- [ ] **Step 5: Commit the minimal rule-layer implementation**

```bash
git add src/wechat-assistant/pipeline/wechat-block-rules.js tests/wechat-assistant/html-renderer.test.js
git commit -m "feat: boost early doctor-brand module detection"
```

## Task 3: Add End-to-End Pipeline Regression for Real Opening Patterns

**Files:**
- Modify: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/run-task.test.js`
- Test: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/run-task.test.js`

- [ ] **Step 1: Write the failing runTask regression using the new early doctor-brand phrases**

Add this test near the existing doctor-brand end-to-end regressions in `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tests/wechat-assistant/run-task.test.js`:

```js
test('runTask upgrades early doctor-brand opening paragraphs into opinion and observation modules without regressing later modules', async () => {
  const rootDir = await makeTempDir();
  const config = await makeConfig(rootDir, {
    wechat: { autoPushDraft: false },
  });
  const logger = makeLogger();
  const calls = [];

  const result = await runTask({
    config,
    task: {
      id: 'task-doctor-brand-early-boost',
      topic: '恢复快≠手术更成功',
      contentLine: 'doctor-brand',
      sourceMode: 'hybrid',
      audience: '潜在患者及家属',
      goal: 'push-to-wechat-draft',
      style: 'professional-warm',
      wordCountRange: '1200-1800',
      reviewMode: 'outline-first',
      autoPushToWechatDraft: false,
      status: 'pending',
      createdAt: '2026-04-11T00:00:00.000Z',
    },
    assets: [],
    logger,
    fetchImpl: makeFetchQueue(
      [
        {
          json: {
            output_text: JSON.stringify({
              titleOptions: ['恢复快≠手术更成功'],
              recommendedTitle: '恢复快≠手术更成功',
              outline: ['一段医生观点'],
              hook: 'hook',
              corePoints: ['point'],
              cta: 'cta',
            }),
          },
        },
        {
          json: {
            output_text: JSON.stringify({
              summary: 'summary',
              coverSubtitle: 'subtitle',
              bodyMarkdown: [
                '作为医生，我想说的是：恢复快很重要，但这从来不是我判断手术质量的第一标准。',
                '',
                '门诊里很多患者一上来就会问：是不是恢复越快，就代表手术做得越成功？',
                '',
                '真正重要的不是和别人比速度，而是看治疗目标有没有达成。',
                '',
                '如果你或家人正在面临手术，不妨把关注点扩展到长期效果。',
              ].join('\n'),
            }),
          },
        },
      ],
      calls
    ),
  });

  assert.match(result.draft.bodyHtml, /data-block="opinionLeadBox"/);
  assert.match(result.draft.bodyHtml, /data-block="clinicalObservationBox"/);
  assert.match(result.draft.bodyHtml, /data-block="professionalJudgmentBox"/);
  assert.match(result.draft.bodyHtml, /data-block="expertReminderBox"/);
});
```

- [ ] **Step 2: Run the targeted runTask file to verify the new regression fails before the implementation is proven end to end**

Run:

```bash
node --test tests/wechat-assistant/run-task.test.js
```

Expected: If Task 2 is already complete, this may already pass. If it fails, the failure should be a missing `data-block` for the new opening modules, which means the pipeline still needs adjustment.

- [ ] **Step 3: If needed, make the smallest end-to-end fix and keep it inside the existing rule flow**

Only if the test from Step 2 fails after Task 2, adjust `/workspaces/platform/.worktrees/doctor-brand-rule-opt/src/wechat-assistant/pipeline/wechat-block-rules.js` minimally. Do not add a second classification layer or special-case the renderer.

The only acceptable shape here is a small rule refinement like:

```js
function matchesEarlyClinicalObservation(text, index) {
  return (
    isEarlyParagraphWindow(index) &&
    includesAnyPhrase(text, DOCTOR_BRAND_EARLY_OBSERVATION_PHRASES)
  );
}
```

If the runTask regression already passes after Task 2, skip this step and make no production changes.

- [ ] **Step 4: Run the focused pipeline suite and verify it passes**

Run:

```bash
node --test tests/wechat-assistant/html-renderer.test.js tests/wechat-assistant/run-task.test.js tests/wechat-assistant/generate-article.test.js
```

Expected: PASS for all three files.

- [ ] **Step 5: Commit the end-to-end regression coverage**

```bash
git add tests/wechat-assistant/run-task.test.js tests/wechat-assistant/html-renderer.test.js src/wechat-assistant/pipeline/wechat-block-rules.js
git commit -m "test: cover doctor-brand early paragraph pipeline"
```

## Task 4: Perform Real Doctor-Brand Verification

**Files:**
- Use: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/tasks/live-push-doctor-brand-optimized-task.json`
- Inspect: `/workspaces/platform/.worktrees/doctor-brand-rule-opt/drafts/*.json`

- [ ] **Step 1: Run the focused automated suite before live verification**

Run:

```bash
node --test tests/wechat-assistant/generate-article.test.js tests/wechat-assistant/html-renderer.test.js tests/wechat-assistant/run-task.test.js
```

Expected: PASS.

- [ ] **Step 2: Run the real doctor-brand push with the explicit env file**

Run:

```bash
DOTENV_CONFIG_PATH="/workspaces/platform/.env" node -r dotenv/config src/wechat-assistant/index.js tasks/live-push-doctor-brand-optimized-task.json
```

Expected: JSON output with `"status": "pushed"` plus a `mediaId`.

- [ ] **Step 3: Inspect the latest saved draft and verify all four doctor-brand modules**

Read the newest draft JSON from `/workspaces/platform/.worktrees/doctor-brand-rule-opt/drafts/` and confirm `bodyHtml` contains all of these markers:

```text
data-block="opinionLeadBox"
data-block="clinicalObservationBox"
data-block="professionalJudgmentBox"
data-block="expertReminderBox"
```

- [ ] **Step 4: If the live draft still misses one of the opening modules, capture the exact opening paragraph and stop for a new spec revision**

Do not keep broadening phrases ad hoc. Record the exact missed paragraph in the branch notes and stop implementation so the next refinement stays spec-driven.

- [ ] **Step 5: Commit the verified early-paragraph boost work**

```bash
git add src/wechat-assistant/pipeline/wechat-block-rules.js tests/wechat-assistant/html-renderer.test.js tests/wechat-assistant/run-task.test.js tests/wechat-assistant/generate-article.test.js
git commit -m "feat: improve early doctor-brand module hits"
```

## Self-Review Notes

- Spec coverage:
  - Opening-window behavior: covered in Task 2
  - `opinionLeadBox` early first-person doctor viewpoint: covered in Tasks 1 and 3
  - `clinicalObservationBox` early clinic observation: covered in Tasks 1 and 3
  - Priority preservation for `professionalJudgmentBox`: covered in Task 2
  - Patient-education isolation and anti-overmatching: covered in Task 1 and the full suite runs in Tasks 3 and 4
  - Real-push validation: covered in Task 4
- Placeholder scan: no `TODO`, `TBD`, or “handle appropriately” placeholders remain
- Type consistency: all tasks use existing `renderWechatHtml`, `runTask`, and `bodyHtml` names consistently
