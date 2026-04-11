# Doctor Brand Template Enhancement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enhance the `doctor-brand` WeChat article template so it renders opinion-led, clinically grounded, judgment-forward doctor-brand content with distinct modules instead of feeling like a recolored patient-education layout.

**Architecture:** Extend the existing rule-driven block pipeline rather than adding a second renderer. Add doctor-brand-specific block classification in `wechat-block-rules.js`, doctor-brand-specific rendering branches in `wechat-block-renderer.js`, and matching style tokens in `wechat-theme.js`, while keeping `renderWechatHtml()` and `runTask()` as the same public integration points.

**Tech Stack:** Node.js, built-in `node:test`, existing `src/wechat-assistant/pipeline` renderer stack, inline WeChat-safe HTML styles, existing task runner integration

---

## File structure

### Existing files to reference

- `docs/superpowers/specs/2026-04-10-doctor-brand-template-enhancement-design.md` - approved design
- `src/wechat-assistant/pipeline/wechat-block-rules.js` - current generic paragraph upgrade rules
- `src/wechat-assistant/pipeline/wechat-block-renderer.js` - current block-to-HTML renderer
- `src/wechat-assistant/pipeline/wechat-theme.js` - current patient vs doctor theme tokens
- `src/wechat-assistant/pipeline/html-renderer.js` - current orchestration entrypoint
- `src/wechat-assistant/pipeline/run-task.js` - passes `contentLine` into the renderer
- `tests/wechat-assistant/html-renderer.test.js` - renderer tests
- `tests/wechat-assistant/run-task.test.js` - end-to-end task integration tests

### Files to modify

- `src/wechat-assistant/pipeline/wechat-block-rules.js` - add doctor-brand-only rule upgrades
- `src/wechat-assistant/pipeline/wechat-block-renderer.js` - render doctor-brand-specific box types
- `src/wechat-assistant/pipeline/wechat-theme.js` - add style tokens for new doctor-brand modules
- `src/wechat-assistant/pipeline/html-renderer.js` - pass `contentLine` into rule upgrades if needed by current signature
- `tests/wechat-assistant/html-renderer.test.js` - add doctor-brand rule and rendering coverage
- `tests/wechat-assistant/run-task.test.js` - add integrated doctor-brand task output coverage

### New block types introduced

- `opinionLeadBox`
- `clinicalObservationBox`
- `professionalJudgmentBox`
- `expertReminderBox`

---

### Task 1: Add doctor-brand-specific rule classification

**Files:**
- Modify: `src/wechat-assistant/pipeline/wechat-block-rules.js`
- Modify: `src/wechat-assistant/pipeline/html-renderer.js`
- Test: `tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Write the failing doctor-brand rule tests**

Append these tests to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml upgrades opinion-led doctor-brand paragraphs into opinionLeadBox', () => {
  const html = renderWechatHtml('很多人以为恢复快就说明手术做得更成功。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="opinionLeadBox"/);
});

test('renderWechatHtml upgrades clinical observation doctor-brand paragraphs into clinicalObservationBox', () => {
  const html = renderWechatHtml('在门诊中，我更常看到的是患者过度焦虑恢复速度。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="clinicalObservationBox"/);
});

test('renderWechatHtml upgrades professional judgment doctor-brand paragraphs into professionalJudgmentBox', () => {
  const html = renderWechatHtml('我更关注的是术后神经症状是否稳定，而不是下地是不是比别人早。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="professionalJudgmentBox"/);
});

test('renderWechatHtml upgrades tail reminder doctor-brand paragraphs into expertReminderBox', () => {
  const html = renderWechatHtml('正文段落。\n\n最后提醒大家，恢复节奏应服从手术团队判断。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="expertReminderBox"/);
});
```

- [ ] **Step 2: Run the renderer tests and confirm they fail**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: FAIL because the current doctor-brand flow only emits generic blocks like `paragraph`, `tipBox`, or `ctaBox`.

- [ ] **Step 3: Extend the rule engine with content-line-aware upgrades**

Update `src/wechat-assistant/pipeline/wechat-block-rules.js` to accept `contentLine` and add doctor-brand-specific upgrades before the generic rules:

```js
function applyWechatBlockRules(blocks, options = {}) {
  return blocks.map((block, index) => upgradeBlock(block, index, blocks.length, options));
}

function upgradeBlock(block, index, total, options) {
  if (block.type !== 'paragraph' || typeof block.text !== 'string') {
    return block;
  }

  if (options.contentLine === 'doctor-brand') {
    const upgradedDoctorBrand = upgradeDoctorBrandParagraph(block, index, total);
    if (upgradedDoctorBrand !== block) {
      return upgradedDoctorBrand;
    }
  }

  if (/^(注意：|警惕：|出现这些情况|如果有以下情况)/.test(block.text)) {
    return { type: 'warningBox', text: block.text };
  }

  if (/^(温馨提示：|提醒：|小建议：)/.test(block.text)) {
    return { type: 'tipBox', text: block.text };
  }

  if (
    index >= total - 2 &&
    /(建议收藏|欢迎转发|建议提前问清|可以先收藏|把这篇文章收藏起来)/.test(block.text)
  ) {
    return { type: 'ctaBox', text: block.text };
  }

  return block;
}

function upgradeDoctorBrandParagraph(block, index, total) {
  if (/^(我更关注的是|真正重要的不是|关键并不在于|从判断上看)/.test(block.text)) {
    return { type: 'professionalJudgmentBox', text: block.text };
  }

  if (/^(在门诊中|临床上常见|我经常看到|复诊时最常遇到)/.test(block.text)) {
    return { type: 'clinicalObservationBox', text: block.text };
  }

  if (/^(很多人以为|从医生角度看|门诊里最常见的|我最常被问到)/.test(block.text)) {
    return { type: 'opinionLeadBox', text: block.text };
  }

  const isTailBlock = index >= total - 2;
  if (isTailBlock && /^(最后提醒大家|作为医生我想强调|真正需要注意的是|最后想说的是)/.test(block.text)) {
    return { type: 'expertReminderBox', text: block.text };
  }

  return block;
}

module.exports = { applyWechatBlockRules };
```

- [ ] **Step 4: Pass `contentLine` into the rule application step**

Update `src/wechat-assistant/pipeline/html-renderer.js` so the block pipeline becomes:

```js
function renderWechatHtml(markdown, options = {}) {
  const blocks = applyWechatBlockRules(parseWechatBlocks(markdown), {
    contentLine: options.contentLine,
  });
  const theme = options.theme || getWechatTheme(options.contentLine);
  return renderWechatBlocks(blocks, theme, escapeHtml);
}
```

- [ ] **Step 5: Re-run the renderer tests**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: PASS for the new doctor-brand block upgrade tests.

### Task 2: Add doctor-brand-specific module rendering and styles

**Files:**
- Modify: `src/wechat-assistant/pipeline/wechat-block-renderer.js`
- Modify: `src/wechat-assistant/pipeline/wechat-theme.js`
- Test: `tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Write the failing render-style tests for the new doctor-brand blocks**

Append these tests to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml renders opinionLeadBox with doctor-brand styling', () => {
  const html = renderWechatHtml('很多人以为恢复快就说明手术做得更成功。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="opinionLeadBox"/);
  assert.match(html, /border-left: 4px solid #0f766e/);
});

test('renderWechatHtml renders professionalJudgmentBox with doctor-brand styling', () => {
  const html = renderWechatHtml('我更关注的是术后神经症状是否稳定。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="professionalJudgmentBox"/);
  assert.match(html, /background: #eef6f5/);
});
```

- [ ] **Step 2: Run the renderer tests and confirm they fail**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: FAIL because the renderer does not yet know the new box types.

- [ ] **Step 3: Add doctor-brand style tokens to the theme module**

Extend `src/wechat-assistant/pipeline/wechat-theme.js` doctor-brand theme with:

```js
    opinionLeadBox: 'margin: 0 0 18px; padding: 16px 18px; background: #f2fbf9; border-radius: 12px; border-left: 4px solid #0f766e;',
    opinionLeadBoxText: 'margin: 0; font-size: 16px; line-height: 1.85; color: #16323f; font-weight: 600;',
    clinicalObservationBox: 'margin: 0 0 18px; padding: 14px 16px; background: #f7fbfa; border-radius: 10px; border-left: 4px solid #2ea597;',
    clinicalObservationBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #18453f;',
    professionalJudgmentBox: 'margin: 0 0 18px; padding: 16px 18px; background: #eef6f5; border-radius: 12px; border: 1px solid #c8dfdb;',
    professionalJudgmentBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #16323f; font-weight: 600;',
    expertReminderBox: 'margin: 24px 0 0; padding: 16px 18px; background: #f8fafc; border-radius: 12px; border-left: 4px solid #475569;',
    expertReminderBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #334155;'
```

- [ ] **Step 4: Add new rendering branches for the doctor-brand modules**

Extend `src/wechat-assistant/pipeline/wechat-block-renderer.js` with:

```js
    case 'opinionLeadBox':
      return `<section data-block="opinionLeadBox" style="${theme.opinionLeadBox}"><p style="${theme.opinionLeadBoxText}">${renderInlineMarkdown(block.text, escapeHtml)}</p></section>`;
    case 'clinicalObservationBox':
      return `<section data-block="clinicalObservationBox" style="${theme.clinicalObservationBox}"><p style="${theme.clinicalObservationBoxText}">${renderInlineMarkdown(block.text, escapeHtml)}</p></section>`;
    case 'professionalJudgmentBox':
      return `<section data-block="professionalJudgmentBox" style="${theme.professionalJudgmentBox}"><p style="${theme.professionalJudgmentBoxText}">${renderInlineMarkdown(block.text, escapeHtml)}</p></section>`;
    case 'expertReminderBox':
      return `<section data-block="expertReminderBox" style="${theme.expertReminderBox}"><p style="${theme.expertReminderBoxText}">${renderInlineMarkdown(block.text, escapeHtml)}</p></section>`;
```

- [ ] **Step 5: Re-run the renderer tests**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: PASS for both rule detection and styled rendering of doctor-brand blocks.

### Task 3: Add doctor-brand integration coverage in the task runner

**Files:**
- Modify: `tests/wechat-assistant/run-task.test.js`

- [ ] **Step 1: Add a failing integration test that exercises doctor-brand-only modules**

Append this test to `tests/wechat-assistant/run-task.test.js`:

```js
test('runTask renders doctor-brand-specific modules in the final html output', async () => {
  const rootDir = await makeTempDir();
  const config = await makeConfig(rootDir, {
    wechat: { autoPushDraft: false },
  });
  const logger = makeLogger();

  const result = await runTask({
    config,
    task: {
      id: 'task-doctor-brand-modules',
      topic: '门诊故事',
      contentLine: 'doctor-brand',
      sourceMode: 'hybrid',
      audience: '患者',
      goal: 'push-to-wechat-draft',
      style: 'professional-warm',
      wordCountRange: '1200-1800',
      reviewMode: 'outline-first',
      autoPushToWechatDraft: false,
      status: 'pending',
      createdAt: '2026-04-10T00:00:00.000Z',
    },
    assets: [],
    logger,
    fetchImpl: makeFetchQueue([
      {
        json: {
          output_text: JSON.stringify({
            titleOptions: ['门诊故事'],
            recommendedTitle: '门诊故事',
            outline: ['一段门诊观察'],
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
            bodyMarkdown: '很多人以为恢复快就说明手术做得更成功。\n\n在门诊中，我更常看到的是患者过度焦虑恢复速度。\n\n我更关注的是术后神经症状是否稳定。\n\n最后提醒大家，恢复节奏应服从手术团队判断。',
          }),
        },
      },
    ]),
  });

  assert.match(result.draft.bodyHtml, /data-block="opinionLeadBox"/);
  assert.match(result.draft.bodyHtml, /data-block="clinicalObservationBox"/);
  assert.match(result.draft.bodyHtml, /data-block="professionalJudgmentBox"/);
  assert.match(result.draft.bodyHtml, /data-block="expertReminderBox"/);
});
```

- [ ] **Step 2: Run the task-runner test and confirm it fails**

Run: `node --test tests/wechat-assistant/run-task.test.js`
Expected: FAIL because the current integration path does not yet emit the new doctor-brand block types.

- [ ] **Step 3: Re-run task-runner tests after the renderer changes**

Run: `node --test tests/wechat-assistant/run-task.test.js`
Expected: PASS with the doctor-brand integration test green.

### Task 4: Add a realistic doctor-brand article regression test and run full verification

**Files:**
- Modify: `tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Add a realistic doctor-brand mixed-article regression test**

Append this test to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml formats a realistic doctor-brand article with opinion, observation, judgment, and reminder modules', () => {
  const markdown = [
    '# 门诊里，我更担心的是患者过早和别人比较恢复速度',
    '',
    '很多人以为恢复快就一定代表手术做得更成功。',
    '',
    '在门诊中，我更常看到的是患者因为焦虑而不断放大正常恢复期的不适。',
    '',
    '## 真正需要关注什么',
    '',
    '我更关注的是术后神经症状是否稳定，以及活动耐受度是不是循序改善。',
    '',
    '最后提醒大家，恢复节奏应服从手术团队判断，而不是服从别人分享的恢复日记。'
  ].join('\n');

  const html = renderWechatHtml(markdown, { contentLine: 'doctor-brand' });

  assert.match(html, /data-block="opinionLeadBox"/);
  assert.match(html, /data-block="clinicalObservationBox"/);
  assert.match(html, /data-block="professionalJudgmentBox"/);
  assert.match(html, /data-block="expertReminderBox"/);
  assert.match(html, /border-left: 4px solid #0f766e/);
});
```

- [ ] **Step 2: Run the full test suite**

Run: `npm test`
Expected: PASS for the entire test suite with the new doctor-brand coverage included.

- [ ] **Step 3: Smoke-test a doctor-brand dry run**

Run: `node src/wechat-assistant/index.js tasks/demo-task.json`
Expected: If `tasks/demo-task.json` is still patient-education, do not mutate it. Instead create a one-off temporary doctor-brand task file under `/tmp/doctor-brand-preview.json` and run `node src/wechat-assistant/index.js /tmp/doctor-brand-preview.json`. The resulting printed JSON or saved draft should include `data-block="opinionLeadBox"` or the other new doctor-brand module markers in `bodyHtml`.

- [ ] **Step 4: Commit the enhancement**

```bash
git add src/wechat-assistant/pipeline/wechat-block-rules.js src/wechat-assistant/pipeline/wechat-block-renderer.js src/wechat-assistant/pipeline/wechat-theme.js src/wechat-assistant/pipeline/html-renderer.js tests/wechat-assistant/html-renderer.test.js tests/wechat-assistant/run-task.test.js
git commit -m "feat: enhance doctor brand article templates"
```

## Self-review checklist

- Spec coverage: doctor-brand-only rule upgrades, doctor-brand-specific rendering branches, style token additions, task integration coverage, and realistic regression coverage all map to explicit tasks
- Placeholder scan: no `TBD`, `TODO`, or “similar to” shortcuts remain
- Type consistency: the new block names are used consistently across rules, renderer, theme, and tests (`opinionLeadBox`, `clinicalObservationBox`, `professionalJudgmentBox`, `expertReminderBox`)

## Implementation notes

- Keep patients and doctor-brand behavior separate: all new upgrade heuristics must be gated behind `contentLine === 'doctor-brand'`.
- Do not weaken the existing patient-education tests while making doctor-brand stronger.
- If a sentence matches both a doctor-brand rule and a generic tip/cta rule, doctor-brand wins.
