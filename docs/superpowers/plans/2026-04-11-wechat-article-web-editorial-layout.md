# WeChat Article Web Editorial Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine the current page into a medical-editorial workbench where the right-side preview feels like a polished magazine-style article page while the left-side controls remain clearly usable.

**Architecture:** Keep the current single-page React structure and backend logic unchanged, and focus on typography hierarchy, preview composition, and reading rhythm in the frontend. The work should stay inside `web/src/App.jsx`, `web/src/styles.css`, and contract-style checks in `tests/wechat-assistant/web-server.test.js`.

**Tech Stack:** React, Tailwind CSS, Vite, `node:test`.

---

## File Map

- Modify: `/workspaces/platform/web/src/App.jsx`
  - Upgrade the right-side preview composition into a magazine-style article page
- Modify: `/workspaces/platform/web/src/styles.css`
  - Add editorial typography, spacing, and paper-like reading treatment
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`
  - Add contract tests for editorial layout markers and hierarchy

## Task 1: Add Editorial Layout Contract Tests

**Files:**
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Write the failing contract test for the preview editorial structure**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains the editorial preview structure markers', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /稿件预览/);
  assert.match(source, /当前草稿预览/);
  assert.match(source, /导语摘要/);
  assert.match(source, /正文内容/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the current preview section does not yet include these editorial structure labels.

- [ ] **Step 3: Add a second failing contract test for stronger preview hierarchy and paper-like copy**

Append this test in the same file:

```js
test('App.jsx contains the editorial reading prompt and publication-style preview copy', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /请在推送前检查标题、摘要和正文排版/);
  assert.match(source, /稿件已生成，可按刊物视角检查内容节奏/);
});
```

- [ ] **Step 4: Re-run the test file and confirm the red state remains for the new editorial contracts**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL for the newly added editorial-layout contracts.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "test: add editorial layout contracts"
```

## Task 2: Rebuild The Right Preview Panel Into A Magazine-Style Draft Page

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Add the editorial preview eyebrow, title structure, and reading guidance**

Update the right-side preview card in `/workspaces/platform/web/src/App.jsx` so the top of the panel includes a publication-like structure, for example:

```jsx
<div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
  <div>
    <p className="text-xs font-semibold tracking-[0.2em] text-sky-700">稿件预览</p>
    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">当前草稿预览</h2>
    <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">稿件已生成，可按刊物视角检查内容节奏。</p>
  </div>
  <div className="rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-medium text-sky-700">
    请在推送前检查标题、摘要和正文排版
  </div>
</div>
```

- [ ] **Step 2: Turn the summary and article body into separated editorial sections**

Update the preview body in `/workspaces/platform/web/src/App.jsx` so it uses clearly separated sections like:

```jsx
<div className="mt-8 space-y-8">
  <header className="max-w-3xl space-y-4">
    <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">文章标题</p>
    <h3 className="text-4xl font-semibold leading-[1.15] tracking-tight text-slate-900">
      {previewResult.draft.recommendedTitle}
    </h3>
  </header>

  <section className="max-w-3xl rounded-[24px] border border-slate-200 bg-slate-50/80 p-6">
    <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">导语摘要</p>
    <p className="mt-4 text-base leading-8 text-slate-700">{previewResult.draft.summary}</p>
  </section>

  <section className="editorial-divider pt-2">
    <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">正文内容</p>
    <article className="medical-article medical-article--editorial prose prose-slate mt-6 max-w-none" dangerouslySetInnerHTML={{ __html: previewResult.draft.bodyHtml }} />
  </section>
</div>
```

- [ ] **Step 3: Keep the empty state aligned with the new editorial language**

Update the empty preview state copy to stay consistent with the new design, for example:

```jsx
<div className="...">
  生成预览后，这里会显示标题、导语摘要和正文内容，便于你按刊物阅读方式完成最终确认。
</div>
```

- [ ] **Step 4: Run the test file to verify the editorial structure now passes**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: PASS for the new editorial contract tests.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: add editorial article preview layout"
```

## Task 3: Add Typography Hierarchy And Paper-Like Reading Rhythm

**Files:**
- Modify: `/workspaces/platform/web/src/styles.css`
- Modify: `/workspaces/platform/web/src/App.jsx`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Add a failing contract test for editorial-specific class usage**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx uses the editorial article class for the preview body', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /medical-article--editorial/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL until the editorial class is wired in.

- [ ] **Step 3: Add editorial typography and divider styles**

Extend `/workspaces/platform/web/src/styles.css` with layout-specific styles like:

```css
.editorial-divider {
  border-top: 1px solid rgba(148, 163, 184, 0.35);
}

.medical-article--editorial {
  max-width: 42rem;
  font-size: 1.04rem;
}

.medical-article--editorial h1,
.medical-article--editorial h2,
.medical-article--editorial h3 {
  margin-top: 2.2rem;
  margin-bottom: 1rem;
  font-weight: 600;
  line-height: 1.25;
}

.medical-article--editorial p {
  margin-top: 1.05rem;
  margin-bottom: 0;
  line-height: 2;
}

.medical-article--editorial p:first-child {
  margin-top: 0;
}
```

Keep the look refined, not decorative overload.

- [ ] **Step 4: Run the tests and build again**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: refine editorial reading rhythm"
```

## Task 4: Balance Layout Rhythm Between The Control Panel And Draft Page

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Modify: `/workspaces/platform/web/src/styles.css`

- [ ] **Step 1: Add a failing contract test for the final editorial empty-state wording**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains the editorial empty-state prompt', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /按刊物阅读方式完成最终确认/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL until the empty-state copy is updated.

- [ ] **Step 3: Fine-tune spacing and panel rhythm**

Refine `/workspaces/platform/web/src/App.jsx` and `/workspaces/platform/web/src/styles.css` so:

- the right preview panel breathes more than the left control panel
- the preview card interior spacing is visibly more generous
- the left panel stays compact and procedural
- the empty-state copy includes `按刊物阅读方式完成最终确认`

Recommended layout refinement in `App.jsx`:

```jsx
<div className="grid gap-6 xl:grid-cols-[380px,minmax(0,1fr)] xl:items-start">
```

Recommended empty-state wording:

```jsx
生成预览后，这里会显示标题、导语摘要和正文内容，便于你按刊物阅读方式完成最终确认。
```

- [ ] **Step 4: Run the full frontend contract tests and build one final time**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: polish editorial article workbench"
```

## Self-Review Notes

- Spec coverage:
  - editorial preview hierarchy: Task 2
  - stronger title / summary / body separation: Task 2
  - publication-style reading guidance: Task 2
  - paper-like typography rhythm: Task 3
  - final layout balance and empty-state polish: Task 4
  - no backend changes: all tasks stay in frontend/test files only
- Placeholder scan: no `TODO`, `TBD`, or vague aesthetic placeholders remain
- Type consistency: the plan preserves existing preview/push flow and state names while upgrading only the visual composition
