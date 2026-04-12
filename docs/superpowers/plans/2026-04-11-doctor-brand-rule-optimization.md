# Doctor Brand Rule Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve doctor-brand module hit rate so real doctor-brand drafts reliably trigger `opinionLeadBox`, `clinicalObservationBox`, `professionalJudgmentBox`, and `expertReminderBox` without requiring rigid template phrasing.

**Architecture:** Keep the existing doctor-brand module set and theme styles intact. Focus changes in `wechat-block-rules.js`, expanding from rigid prefix checks to controlled phrase groups, position-aware matching, and short judgment sentence detection, then prove the improvement with regression tests and one real doctor-brand republish.

**Tech Stack:** Node.js, built-in `node:test`, existing `src/wechat-assistant/pipeline` renderer stack, WeChat draft CLI pipeline, JSON task fixtures

---

## File structure

### Existing files to reference

- `docs/superpowers/specs/2026-04-11-doctor-brand-rule-optimization-design.md` - approved design
- `src/wechat-assistant/pipeline/wechat-block-rules.js` - current doctor-brand rule engine
- `tests/wechat-assistant/html-renderer.test.js` - current doctor-brand rule and renderer coverage
- `tests/wechat-assistant/run-task.test.js` - current integrated doctor-brand task-runner coverage
- `tasks/live-push-doctor-brand-task.json` - current doctor-brand live push fixture (in worktree or to be created during publish verification)
- `/workspaces/platform/.worktrees/doctor-brand-first-publish/drafts/task-1775897588627-0ad960d4-6eb3-46fd-949b-04c44e4d2d45.json` - real published doctor-brand sample to mine for missed hits

### Files to modify

- `src/wechat-assistant/pipeline/wechat-block-rules.js` - expand phrase groups, position awareness, and short judgment detection
- `tests/wechat-assistant/html-renderer.test.js` - add realistic doctor-brand phrase/position regression tests
- `tests/wechat-assistant/run-task.test.js` - add integration regression for the missed-hit phrases if needed

### Files to create

- `tasks/live-push-doctor-brand-rule-optimized-task.json` - optional dedicated live verification fixture if keeping the previous one unchanged is cleaner

---

### Task 1: Add regression tests from the real doctor-brand publish output

**Files:**
- Modify: `tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Write the failing real-phrase regression tests**

Append these tests to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml upgrades real doctor-brand opinion phrases that do not start with strict legacy prefixes', () => {
  const html = renderWechatHtml('从专业角度看，如果只盯着“出院快不快、伤口小不小、几天能下床”，很容易把短期表现误当成长期成功。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="opinionLeadBox"|data-block="professionalJudgmentBox"/);
});

test('renderWechatHtml upgrades short judgment sentences into professionalJudgmentBox', () => {
  const html = renderWechatHtml('安全性，永远排在前面。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="professionalJudgmentBox"/);
});

test('renderWechatHtml upgrades real closing reminder phrases into expertReminderBox', () => {
  const html = renderWechatHtml('正文段落。\n\n如果你或家人正在面临手术，不妨把关注点从“多久恢复”扩展到“是否解决问题、是否更安全、长期效果如何”。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="expertReminderBox"/);
});
```

- [ ] **Step 2: Run the renderer tests to confirm failure**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: FAIL because current rules only match strict prefixes like `很多人以为`, `在门诊中`, `我更关注的是`, `最后提醒大家`.

- [ ] **Step 3: Commit the failing-test checkpoint only if your workflow requires it**

```bash
git add tests/wechat-assistant/html-renderer.test.js
git commit -m "test: cover real doctor brand missed-hit phrases"
```

### Task 2: Expand doctor-brand phrase groups and position-aware matching

**Files:**
- Modify: `src/wechat-assistant/pipeline/wechat-block-rules.js`

- [ ] **Step 1: Implement reusable phrase-group helpers**

Update `src/wechat-assistant/pipeline/wechat-block-rules.js` to start with reusable phrase arrays and helper functions:

```js
const DOCTOR_BRAND_OPINION_PHRASES = [
  '很多人以为',
  '答案是',
  '但问题在于',
  '从专业角度看',
  '从医生角度看',
];

const DOCTOR_BRAND_OBSERVATION_PHRASES = [
  '在门诊中',
  '临床中',
  '临床上',
  '我经常看到',
  '很多患者会',
];

const DOCTOR_BRAND_JUDGMENT_PHRASES = [
  '真正成功',
  '真正专业的评估',
  '医生更看重的是',
  '安全性，永远排在前面',
  '医学决策的目标',
];

const DOCTOR_BRAND_REMINDER_PHRASES = [
  '如果你或家人',
  '建议直接问清楚',
  '也欢迎把这篇文章',
  '最后想强调',
  '真正需要记住的是',
];

function includesAnyPhrase(text, phrases) {
  return phrases.some((phrase) => text.includes(phrase));
}

function isLeadPosition(index) {
  return index <= 2;
}

function isTailPosition(index, total) {
  return index >= total - 3;
}

function isShortJudgmentSentence(text) {
  return text.length <= 28 && /(真正成功|安全性，永远排在前面|长期功能和生活质量)/.test(text);
}
```

- [ ] **Step 2: Replace strict prefix-only doctor-brand matching with controlled phrase + position logic**

Update `upgradeDoctorBrandParagraph()` to:

```js
function upgradeDoctorBrandParagraph(block, index, total) {
  const text = block.text;

  if (isShortJudgmentSentence(text) || includesAnyPhrase(text, DOCTOR_BRAND_JUDGMENT_PHRASES)) {
    return { type: 'professionalJudgmentBox', text };
  }

  if (includesAnyPhrase(text, DOCTOR_BRAND_OBSERVATION_PHRASES)) {
    return { type: 'clinicalObservationBox', text };
  }

  if (isLeadPosition(index) && includesAnyPhrase(text, DOCTOR_BRAND_OPINION_PHRASES)) {
    return { type: 'opinionLeadBox', text };
  }

  if (isTailPosition(index, total) && includesAnyPhrase(text, DOCTOR_BRAND_REMINDER_PHRASES)) {
    return { type: 'expertReminderBox', text };
  }

  return block;
}
```

- [ ] **Step 3: Re-run the renderer tests**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: PASS for the new real-phrase regression tests plus all previous doctor-brand rule tests.

- [ ] **Step 4: Commit the rule-engine change**

```bash
git add src/wechat-assistant/pipeline/wechat-block-rules.js tests/wechat-assistant/html-renderer.test.js
git commit -m "feat: improve doctor brand rule matching"
```

### Task 3: Add line-isolation and non-regression coverage

**Files:**
- Modify: `tests/wechat-assistant/html-renderer.test.js`
- Modify: `tests/wechat-assistant/run-task.test.js`

- [ ] **Step 1: Write a failing patient-education isolation test**

Append this test to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml does not apply doctor-brand upgrades to patient-education content', () => {
  const html = renderWechatHtml('从专业角度看，如果只盯着恢复快不快，很容易产生误判。', {
    contentLine: 'patient-education',
  });

  assert.doesNotMatch(html, /data-block="opinionLeadBox"/);
  assert.doesNotMatch(html, /data-block="professionalJudgmentBox"/);
});
```

- [ ] **Step 2: Write a failing position-sensitivity test**

Append this test to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml only upgrades reminder phrases near the tail into expertReminderBox', () => {
  const html = renderWechatHtml([
    '如果你或家人正在面临手术，不妨先了解长期目标。',
    '',
    '中间正文。',
    '',
    '另一个中间正文。'
  ].join('\n'), {
    contentLine: 'doctor-brand',
  });

  assert.doesNotMatch(html, /data-block="expertReminderBox"/);
});
```

- [ ] **Step 3: Add a task-runner regression using real doctor-brand phrases**

Append this test to `tests/wechat-assistant/run-task.test.js`:

```js
test('runTask upgrades real doctor-brand publication phrases into specialized modules', async () => {
  const rootDir = await makeTempDir();
  const config = await makeConfig(rootDir, {
    wechat: { autoPushDraft: false },
  });
  const logger = makeLogger();

  const result = await runTask({
    config,
    task: {
      id: 'task-doctor-brand-real-phrases',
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
    fetchImpl: makeFetchQueue([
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
              '从专业角度看，如果只盯着恢复快不快，很容易把短期表现误当成长期成功。',
              '',
              '在门诊中，我更常看到的是患者拿自己的恢复速度去和别人比较。',
              '',
              '安全性，永远排在前面。',
              '',
              '如果你或家人正在面临手术，不妨把关注点扩展到长期效果。'
            ].join('\n')
          }),
        },
      },
    ]),
  });

  assert.match(result.draft.bodyHtml, /data-block="opinionLeadBox"|data-block="professionalJudgmentBox"/);
  assert.match(result.draft.bodyHtml, /data-block="clinicalObservationBox"/);
  assert.match(result.draft.bodyHtml, /data-block="professionalJudgmentBox"/);
  assert.match(result.draft.bodyHtml, /data-block="expertReminderBox"/);
});
```

- [ ] **Step 4: Run focused tests**

Run: `node --test tests/wechat-assistant/html-renderer.test.js tests/wechat-assistant/run-task.test.js`
Expected: PASS for the new isolation, position, and real-phrase integration coverage.

### Task 4: Re-publish a doctor-brand article to verify improved module hit rate

**Files:**
- Create: `tasks/live-push-doctor-brand-optimized-task.json`

- [ ] **Step 1: Write the optimized live doctor-brand task fixture**

Create `tasks/live-push-doctor-brand-optimized-task.json` with:

```json
{
  "topic": "很多患者以为恢复快就代表手术更成功，但我更关注的是这3件事",
  "contentLine": "doctor-brand",
  "sourceMode": "hybrid",
  "autoPushToWechatDraft": true,
  "coverImagePath": "/workspaces/platform/pic/OK.jpg"
}
```

- [ ] **Step 2: Run the full automated test suite**

Run: `npm test`
Expected: all tests pass after the doctor-brand rule optimization.

- [ ] **Step 3: Re-run the real doctor-brand push with the optimized rules**

Run: `node src/wechat-assistant/index.js tasks/live-push-doctor-brand-optimized-task.json`
Expected: command prints JSON with `status: "pushed"` and a new `pushResult.mediaId`.

- [ ] **Step 4: Verify the latest saved draft now contains doctor-brand module markers**

Run: `node -e "const fs=require('fs'); const path=require('path'); const dir='drafts'; const files=fs.readdirSync(dir).filter((f)=>f.endsWith('.json')).map((f)=>({file:f,mtime:fs.statSync(path.join(dir,f)).mtimeMs})).sort((a,b)=>b.mtime-a.mtime); const draft=JSON.parse(fs.readFileSync(path.join(dir,files[0].file),'utf8')); const html=draft.bodyHtml; const checks=[/data-block=\"opinionLeadBox\"/.test(html) || /data-block=\"professionalJudgmentBox\"/.test(html), /data-block=\"clinicalObservationBox\"/.test(html), /data-block=\"professionalJudgmentBox\"/.test(html), /data-block=\"expertReminderBox\"/.test(html)]; console.log(JSON.stringify({file:files[0].file, checks, mediaId:draft.pushResult?.mediaId || null}, null, 2)); if (checks.some((ok)=>!ok)) process.exit(1);"`
Expected: all checks are `true` and the newest draft includes a non-empty `mediaId`.

- [ ] **Step 5: Commit the optimized rule fixture and code**

```bash
git add src/wechat-assistant/pipeline/wechat-block-rules.js tests/wechat-assistant/html-renderer.test.js tests/wechat-assistant/run-task.test.js tasks/live-push-doctor-brand-optimized-task.json
git commit -m "feat: improve doctor brand module hit rate"
```

## Self-review checklist

- Spec coverage: phrase expansion, position awareness, short judgment detection, isolation tests, real-phrase regression tests, and a real doctor-brand re-publish are all mapped to explicit tasks
- Placeholder scan: no `TBD`, `TODO`, or vague manual-only steps remain
- Type consistency: existing doctor-brand module names stay unchanged (`opinionLeadBox`, `clinicalObservationBox`, `professionalJudgmentBox`, `expertReminderBox`)

## Implementation notes

- Do not change the doctor-brand theme tokens in this round.
- All new relaxed phrase matching must remain scoped to `contentLine === 'doctor-brand'`.
- If the live republish is blocked by an external WeChat/IP problem, stop and capture exact evidence before making any code changes.
