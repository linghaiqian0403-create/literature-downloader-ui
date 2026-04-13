# WeChat Article Web UI Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the current web page into a cleaner, more trustworthy medical-professional workbench without changing the core preview-then-push workflow.

**Architecture:** Keep the current single-page React structure and backend API unchanged, and focus the work inside the frontend presentation layer. Most changes should stay in `web/src/App.jsx` and `web/src/styles.css`, with only lightweight contract-test updates to preserve the key controls and statuses.

**Tech Stack:** React, Vite, Tailwind CSS, existing local web API, `node:test`.

---

## File Map

- Modify: `/workspaces/platform/web/src/App.jsx`
  - Refine layout, copy, section hierarchy, and state presentation
- Modify: `/workspaces/platform/web/src/styles.css`
  - Add page-level visual polish, background treatment, and medical-professional reading styles
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`
  - Tighten UI contract coverage for the new medical-professional page structure

## Task 1: Add UI Refresh Contract Tests

**Files:**
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Write a failing contract test for the professional workbench labels**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains the medical-professional workbench sections', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /微信文章助手/);
  assert.match(source, /生成预览并确认后推送到草稿箱/);
  assert.match(source, /第一步：填写主题/);
  assert.match(source, /第二步：生成预览/);
  assert.match(source, /第三步：确认推送/);
  assert.match(source, /当前草稿预览/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the current UI copy and structure do not yet include these labels.

- [ ] **Step 3: Add a failing status-visibility contract test**

Append this second test in the same file:

```js
test('App.jsx contains explicit success and error presentation markers', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /预览生成成功/);
  assert.match(source, /推送成功/);
  assert.match(source, /mediaId/);
  assert.match(source, /error/);
});
```

- [ ] **Step 4: Re-run the test file and confirm the same UI-refresh red state remains**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL for the new UI-refresh contract tests.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "test: add web ui refresh contracts"
```

## Task 2: Refine The Header And Left-Hand Workbench Panel

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Modify: `/workspaces/platform/web/src/styles.css`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Implement the medical-professional header and step framing**

Update `/workspaces/platform/web/src/App.jsx` so the top and left panel include:

- a professional Chinese-only page header
- a short, trustworthy subtitle
- three step labels inside the input panel
- removal of the temporary English eyebrow `Local article draft studio`

The intended shape should look like:

```jsx
<header className="mb-8 rounded-[28px] border border-sky-100 bg-white/90 px-8 py-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
  <p className="text-sm font-medium tracking-[0.24em] text-sky-700">MEDICAL CONTENT WORKBENCH</p>
  <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">微信文章助手</h1>
  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">生成预览并确认后推送到草稿箱，适合医疗内容团队在本地快速完成文章生产。</p>
</header>
```

And the left panel should add section labels like:

```jsx
<div className="space-y-6">
  <section>
    <p className="text-xs font-semibold tracking-[0.2em] text-sky-700">第一步：填写主题</p>
    ...
  </section>
  <section>
    <p className="text-xs font-semibold tracking-[0.2em] text-sky-700">第二步：生成预览</p>
    ...
  </section>
  <section>
    <p className="text-xs font-semibold tracking-[0.2em] text-sky-700">第三步：确认推送</p>
    ...
  </section>
</div>
```

- [ ] **Step 2: Add supporting visual styles in `styles.css`**

Extend `/workspaces/platform/web/src/styles.css` with page-level styles like:

```css
body {
  font-family: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  background:
    radial-gradient(circle at top left, rgba(186, 230, 253, 0.45), transparent 28%),
    linear-gradient(180deg, #f4f8fb 0%, #edf4f7 100%);
  color: #0f172a;
}

#root {
  min-height: 100vh;
}
```

- [ ] **Step 3: Run the contract tests to verify they now pass for the header/workbench labels**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: The new section-label tests now pass, while later visual refinements are still pending.

- [ ] **Step 4: Run a build check**

Run:

```bash
npm run web:build
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: refresh web workbench header and controls"
```

## Task 3: Upgrade Status Feedback And Preview Presentation

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Modify: `/workspaces/platform/web/src/styles.css`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Add a failing contract test for preview/status cards**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains a dedicated draft preview section and mediaId success card copy', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /当前草稿预览/);
  assert.match(source, /摘要/);
  assert.match(source, /推送结果/);
  assert.match(source, /已成功推送到微信公众号草稿箱/);
});
```

- [ ] **Step 2: Run the test file to verify this new contract fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the current preview pane and status feedback do not yet include these exact sections.

- [ ] **Step 3: Implement status cards and a more professional preview panel**

Refine `/workspaces/platform/web/src/App.jsx` so the right panel has:

- a dedicated heading `当前草稿预览`
- a summary card labeled `摘要`
- a reading container for `bodyHtml`
- a success card that appears after push and contains `推送结果` plus `mediaId`

Recommended state additions:

```jsx
const [pushResult, setPushResult] = useState(null);
```

Recommended push success handling:

```jsx
setPushResult(payload.pushResult);
setStatus('推送成功');
```

Recommended success card:

```jsx
{pushResult ? (
  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-900">
    <p className="font-semibold">推送结果</p>
    <p className="mt-2">已成功推送到微信公众号草稿箱</p>
    <p className="mt-1 break-all text-emerald-700">mediaId：{pushResult.mediaId}</p>
  </div>
) : null}
```

Recommended preview structure:

```jsx
<div className="rounded-[28px] border border-slate-200 bg-white/95 p-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
  <div className="flex items-center justify-between gap-4">
    <div>
      <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">PREVIEW</p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-900">当前草稿预览</h2>
    </div>
  </div>
  ...
</div>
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
git commit -m "feat: improve web preview and status feedback"
```

## Task 4: Polish Responsive Layout And Empty States

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Modify: `/workspaces/platform/web/src/styles.css`

- [ ] **Step 1: Add a failing contract test for empty-state and mobile-friendly wording**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains a professional empty state prompt for preview generation', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /生成预览后，这里会显示标题、摘要和正文内容/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL until the empty state wording is upgraded.

- [ ] **Step 3: Implement final polish for layout and empty state**

Update `/workspaces/platform/web/src/App.jsx` and `/workspaces/platform/web/src/styles.css` to ensure:

- the desktop layout stays two-column with balanced spacing
- mobile naturally stacks into top/bottom sections
- empty state wording becomes more professional
- buttons keep clear spacing and size on narrow screens

Recommended empty state text:

```jsx
<div className="flex min-h-[520px] items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-slate-50/80 px-8 text-center text-sm leading-7 text-slate-500">
  生成预览后，这里会显示标题、摘要和正文内容，便于你在推送前完成最后确认。
</div>
```

Recommended top-level layout refinement:

```jsx
<main className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
  <div className="grid gap-6 xl:grid-cols-[380px,minmax(0,1fr)] xl:items-start">
```

- [ ] **Step 4: Run the tests and build one final time**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: polish web article workbench layout"
```

## Self-Review Notes

- Spec coverage:
  - medical-professional visual direction: Task 2 + Task 3 + Task 4
  - stronger hierarchy in left/right panels: Task 2 + Task 3
  - clearer status feedback and success handling: Task 3
  - responsive/mobile stacking and empty state polish: Task 4
  - no backend API changes: all tasks stay within frontend/test files only
- Placeholder scan: no `TODO`, `TBD`, or “style appropriately” placeholders remain
- Type consistency: the plan preserves existing UI state keys and API route names (`topic`, `contentLine`, `previewResult`, `/api/articles/preview`, `/api/articles/push`)
