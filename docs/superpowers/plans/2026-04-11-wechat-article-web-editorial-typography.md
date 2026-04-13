# WeChat Article Web Editorial Typography Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine the preview page’s title, eyebrow, lead, and reading transition so the right side feels more like a polished medical magazine page while preserving the current workflow.

**Architecture:** Keep the current two-column app structure, control panel workflow, and backend behavior unchanged. Focus this pass on the right preview composition and typography rhythm in `web/src/App.jsx` and `web/src/styles.css`, using lightweight contract tests in `tests/wechat-assistant/web-server.test.js` to guard the editorial hierarchy.

**Tech Stack:** React, Tailwind CSS, Vite, `node:test`.

---

## File Map

- Modify: `/workspaces/platform/web/src/App.jsx`
  - Refine eyebrow, title, lead, and body-intro structure in the preview area
- Modify: `/workspaces/platform/web/src/styles.css`
  - Tune typography hierarchy, measure, and spacing for the editorial preview
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`
  - Add contract tests for the refined editorial hierarchy and lead structure

## Task 1: Add Failing Contract Tests For Editorial Typography Hierarchy

**Files:**
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Write a failing contract test for the refined eyebrow/title/lead structure**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains the refined editorial hierarchy markers', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /医疗内容稿页/);
  assert.match(source, /主标题/);
  assert.match(source, /刊物导语/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the current preview copy does not yet include the refined editorial labels.

- [ ] **Step 3: Add a second failing contract test for the new lead-review wording**

Append this test in the same file:

```js
test('App.jsx contains the refined lead-review guidance copy', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /先看标题层级，再检查导语和正文节奏/);
  assert.match(source, /适合按刊物首屏的阅读顺序完成最后确认/);
});
```

- [ ] **Step 4: Re-run the test file and confirm the red state remains for the new typography contracts**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL for the newly added editorial-typography contract tests.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "test: add editorial typography contracts"
```

## Task 2: Refine The Eyebrow, Title, And Lead Structure

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Replace the preview header copy with a more refined editorial hierarchy**

Update the top of the right preview panel in `/workspaces/platform/web/src/App.jsx` to use a more publication-like stack, for example:

```jsx
<div className="editorial-header flex items-start justify-between gap-6 border-b border-slate-200 pb-6">
  <div className="max-w-3xl">
    <p className="text-[0.72rem] font-semibold tracking-[0.26em] text-sky-700">医疗内容稿页</p>
    <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">当前草稿预览</h2>
    <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">适合按刊物首屏的阅读顺序完成最后确认。</p>
  </div>
  <div className="rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-medium text-sky-700">
    先看标题层级，再检查导语和正文节奏
  </div>
</div>
```

- [ ] **Step 2: Refine the internal article structure labels**

Update the article sections so the labels become more explicitly editorial:

```jsx
<header className="max-w-3xl space-y-4">
  <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">主标题</p>
  <h3 className="text-4xl font-semibold leading-[1.1] tracking-tight text-slate-900">
    {previewResult.draft.recommendedTitle}
  </h3>
</header>

<section className="max-w-3xl rounded-[24px] border border-slate-200 bg-slate-50/80 p-6">
  <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">刊物导语</p>
  <p className="mt-4 text-[1.02rem] leading-8 text-slate-700">{previewResult.draft.summary}</p>
</section>
```

- [ ] **Step 3: Keep the body section label restrained and publication-like**

Refine the body label to stay lighter than before, for example:

```jsx
<section className="editorial-divider pt-4">
  <p className="text-[0.72rem] font-semibold tracking-[0.2em] text-slate-500">正文内容</p>
  <article className="medical-article medical-article--editorial prose prose-slate mt-6 max-w-none" dangerouslySetInnerHTML={{ __html: previewResult.draft.bodyHtml }} />
</section>
```

- [ ] **Step 4: Run the tests to verify the new hierarchy contracts pass**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: PASS for the newly added editorial hierarchy tests.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: refine editorial preview hierarchy"
```

## Task 3: Tune Typography Rhythm And Lead Spacing

**Files:**
- Modify: `/workspaces/platform/web/src/styles.css`
- Modify: `/workspaces/platform/web/src/App.jsx`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Add a failing contract test for editorial lead class usage**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx uses the editorial lead class for the preview summary block', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /editorial-lead/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL until the new lead class is wired in.

- [ ] **Step 3: Add the editorial lead class and refine spacing in `styles.css`**

Extend `/workspaces/platform/web/src/styles.css` with the lead block and title rhythm styles, for example:

```css
.editorial-header {
  align-items: flex-start;
}

.editorial-lead {
  max-width: 36rem;
  background: rgba(248, 250, 252, 0.88);
}

.medical-article--editorial {
  max-width: 40rem;
  font-size: 1.06rem;
}

.medical-article--editorial p {
  margin-top: 1.12rem;
  line-height: 2.02;
}
```

Wire the lead class in `/workspaces/platform/web/src/App.jsx`:

```jsx
<section className="editorial-lead max-w-3xl rounded-[24px] border border-slate-200 p-6">
```

- [ ] **Step 4: Run the tests and build again**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: tune editorial lead spacing"
```

## Task 4: Polish The Final Reading Transition And Empty State Rhythm

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Modify: `/workspaces/platform/web/src/styles.css`

- [ ] **Step 1: Add a failing contract test for the final preview-reading wording**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains the final editorial reading transition wording', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /导语与正文的阅读节奏/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL until the new editorial transition wording is added.

- [ ] **Step 3: Update the empty state and guidance copy to the final refined wording**

Refine the empty-state or review guidance copy in `/workspaces/platform/web/src/App.jsx` so it references the final editorial reading transition, for example:

```jsx
生成预览后，这里会显示主标题、刊物导语和正文内容，便于你检查导语与正文的阅读节奏。
```

If needed, slightly soften spacing in `/workspaces/platform/web/src/styles.css` so the preview top stack feels more cohesive than the current version.

- [ ] **Step 4: Run the full frontend contract tests and build one final time**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: polish editorial preview typography"
```

## Self-Review Notes

- Spec coverage:
  - eyebrow / title / lead hierarchy: Task 2
  - stronger title and lead structure: Task 2
  - improved typography rhythm and reading feel: Task 3
  - final reading transition and empty-state polish: Task 4
  - no backend changes: all tasks stay in frontend/test files only
- Placeholder scan: no `TODO`, `TBD`, or vague aesthetic placeholders remain
- Type consistency: the plan preserves the current workflow and state shape while refining only preview composition and typography
