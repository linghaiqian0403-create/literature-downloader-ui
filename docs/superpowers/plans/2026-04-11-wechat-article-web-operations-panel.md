# WeChat Article Web Operations Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Strengthen the left-side operations panel so the workflow is more obvious, the primary action stands out clearly, and the user always knows what to do next.

**Architecture:** Keep the current medical-professional page layout and backend API unchanged, and concentrate the improvements in the left-side control panel inside `web/src/App.jsx` plus a small amount of styling polish in `web/src/styles.css`. Guard the workflow wording and CTA hierarchy with contract-style tests in `tests/wechat-assistant/web-server.test.js`.

**Tech Stack:** React, Tailwind CSS, Vite, `node:test`.

---

## File Map

- Modify: `/workspaces/platform/web/src/App.jsx`
  - Rebuild the left-side control panel into a clearer three-step operations console
- Modify: `/workspaces/platform/web/src/styles.css`
  - Add supporting visual polish for the strengthened operations panel
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`
  - Add workflow-copy and CTA-hierarchy contract tests

## Task 1: Add Failing Contract Tests For The Operations Console

**Files:**
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Write the failing workflow-console contract test**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains the operations console heading and three numbered workflow steps', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /内容生成流程/);
  assert.match(source, /从主题到草稿箱的三步流程/);
  assert.match(source, /1\s*填写主题/);
  assert.match(source, /2\s*生成预览/);
  assert.match(source, /3\s*确认推送/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the current left-side panel does not yet contain the new operations-console wording.

- [ ] **Step 3: Add a failing contract test for CTA emphasis and helper copy**

Append this test in the same file:

```js
test('App.jsx contains helper guidance and a stronger primary preview CTA label', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /建议直接输入患者会搜索的问题/);
  assert.match(source, /生成标题、摘要与正文预览/);
  assert.match(source, /确认右侧内容无误后再推送/);
  assert.match(source, /请先输入主题并点击生成预览/);
});
```

- [ ] **Step 4: Re-run the test file and confirm the red state remains for the new UI contracts**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the new control-panel helper copy is not implemented yet.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "test: add operations panel ui contracts"
```

## Task 2: Turn The Left Panel Into A Stronger Operations Console

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Modify: `/workspaces/platform/web/src/styles.css`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Implement the operations console heading and workflow framing**

Update the left panel in `/workspaces/platform/web/src/App.jsx` so it starts with a compact operations-console section like:

```jsx
<div className="rounded-2xl border border-sky-100 bg-sky-50/80 px-4 py-4">
  <p className="text-xs font-semibold tracking-[0.2em] text-sky-700">内容生成流程</p>
  <p className="mt-2 text-sm leading-6 text-slate-600">从主题到草稿箱的三步流程，先生成预览，再完成最终确认与推送。</p>
</div>
```

And update the three step labels from the current `第一步：...` style to a more obvious workflow style:

```jsx
<p className="text-sm font-semibold text-slate-900">1 填写主题</p>
<p className="mt-1 text-sm leading-6 text-slate-500">建议使用患者会直接搜索的问题作为主题。</p>
```

Do the same pattern for:

- `2 生成预览`
- `3 确认推送`

- [ ] **Step 2: Strengthen the primary CTA and helper text**

Inside `/workspaces/platform/web/src/App.jsx`, make `生成预览` visually and textually stronger:

- keep the button text `生成预览`
- add a helper line under it: `生成标题、摘要与正文预览`
- make the button the most prominent element in the left panel

Recommended structure:

```jsx
<button
  type="button"
  onClick={handlePreview}
  disabled={!topic.trim() || isGenerating}
  className="mt-4 w-full rounded-2xl bg-sky-900 px-5 py-4 text-base font-semibold text-white shadow-[0_18px_40px_rgba(14,116,144,0.28)] transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
>
  {isGenerating ? '生成中...' : '生成预览'}
</button>
<p className="mt-2 text-xs leading-6 text-slate-500">生成标题、摘要与正文预览</p>
```

For the push area, add the helper copy:

```jsx
<p className="mt-2 text-xs leading-6 text-slate-500">确认右侧内容无误后再推送</p>
```

- [ ] **Step 3: Upgrade the status card so it suggests the next action**

Refine the `StatusBanner` logic in `/workspaces/platform/web/src/App.jsx` so it shows clearer next-step guidance.

Recommended wording:

```jsx
if (!status) {
  return (
    <div className="rounded-2xl border border-sky-100 bg-sky-50/80 px-4 py-4 text-sm text-sky-900">
      <p className="font-semibold">当前状态</p>
      <p className="mt-2 leading-6">请先输入主题并点击生成预览。</p>
    </div>
  );
}
```

And when preview succeeds, the visible copy should continue to include `预览生成成功` while making the next step obvious in text.

- [ ] **Step 4: Add supporting style polish in `styles.css`**

Append a small helper block to `/workspaces/platform/web/src/styles.css` for the operations panel card feel, for example:

```css
.operations-panel {
  position: sticky;
  top: 1.5rem;
}

@media (max-width: 1279px) {
  .operations-panel {
    position: static;
  }
}
```

If you use this class, wire it into the left `<aside>` in `App.jsx`.

- [ ] **Step 5: Run the tests and build to verify the new operations console passes**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: strengthen web operations panel"
```

## Task 3: Improve The Input Guidance And Visual Hierarchy

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Add a failing contract test for content-line guidance**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx explains the intended use of patient-education and doctor-brand', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /patient-education 适合患者科普/);
  assert.match(source, /doctor-brand 适合医生个人品牌内容/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because this helper guidance is not yet present.

- [ ] **Step 3: Add the lightweight field guidance copy**

Update `/workspaces/platform/web/src/App.jsx` to add helper text under the content-line selector:

```jsx
<p className="mt-2 text-xs leading-6 text-slate-500">
  patient-education 适合患者科普，doctor-brand 适合医生个人品牌内容。
</p>
```

Also add helper text under the topic field:

```jsx
<p className="mt-2 text-xs leading-6 text-slate-500">建议直接输入患者会搜索的问题。</p>
```

- [ ] **Step 4: Run the tests and build again**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: add web form guidance copy"
```

## Self-Review Notes

- Spec coverage:
  - operations-console heading and framing: Task 2
  - stronger primary CTA for preview: Task 2
  - preview-then-push hierarchy: Task 2
  - next-step oriented status card: Task 2
  - helper guidance for topic and content line: Task 2 + Task 3
  - no backend/API changes: all tasks remain in App, styles, and frontend contract tests
- Placeholder scan: no `TODO`, `TBD`, or vague “improve styling” placeholders remain
- Type consistency: the plan preserves existing UI state and route names while only changing copy/layout emphasis
