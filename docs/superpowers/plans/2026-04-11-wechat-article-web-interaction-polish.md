# WeChat Article Web Interaction Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify the buttons, status cards, success cards, and feedback states so the page feels like a mature medical product rather than a collection of styled modules.

**Architecture:** Keep the page structure, workflow, and backend API unchanged. Focus on a small component-language cleanup inside `web/src/App.jsx` and `web/src/styles.css`, and guard the refined interaction states with contract tests in `tests/wechat-assistant/web-server.test.js`.

**Tech Stack:** React, Tailwind CSS, Vite, `node:test`.

---

## File Map

- Modify: `/workspaces/platform/web/src/App.jsx`
  - Refine button hierarchy, status-card structure, and result-card messaging
- Modify: `/workspaces/platform/web/src/styles.css`
  - Add shared interaction polish for button states, cards, and system feedback
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`
  - Add contract tests for the unified interaction language

## Task 1: Add Failing Contract Tests For The Unified Interaction Language

**Files:**
- Modify: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Write a failing contract test for the refined system feedback labels**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains the refined system feedback labels', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /系统状态/);
  assert.match(source, /执行结果/);
  assert.match(source, /下一步建议/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the current cards do not yet use these unified labels.

- [ ] **Step 3: Add a second failing contract test for CTA helper-state wording**

Append this test in the same file:

```js
test('App.jsx contains the refined CTA helper-state wording', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /生成完成后将自动刷新右侧稿件预览/);
  assert.match(source, /预览确认后再执行推送操作/);
});
```

- [ ] **Step 4: Re-run the test file and confirm the red state remains for the new interaction contracts**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL for the newly added interaction-polish tests.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "test: add interaction polish contracts"
```

## Task 2: Unify Button Hierarchy And CTA States

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Modify: `/workspaces/platform/web/src/styles.css`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Strengthen the primary CTA helper language and secondary CTA guidance**

Update the CTA helper copy in `/workspaces/platform/web/src/App.jsx`:

```jsx
<p className="mt-2 text-xs leading-6 text-slate-500">生成完成后将自动刷新右侧稿件预览。</p>
```

And for the push helper:

```jsx
<p className="mt-2 text-xs leading-6 text-slate-500">预览确认后再执行推送操作。</p>
```

- [ ] **Step 2: Introduce shared button classes or class-group consistency**

Without rewriting the app into a component library, make the button system more unified inside `web/src/App.jsx` and `web/src/styles.css`.

For example, add shared helper classes in `styles.css`:

```css
.action-button {
  @apply inline-flex items-center justify-center rounded-2xl px-5 py-4 text-base font-semibold transition duration-200;
}

.action-button--primary {
  @apply bg-sky-900 text-white shadow-[0_18px_40px_rgba(14,116,144,0.22)] hover:bg-sky-800;
}

.action-button--secondary {
  @apply bg-emerald-600 text-white shadow-[0_18px_36px_rgba(22,163,74,0.16)] hover:bg-emerald-500;
}

.action-button:disabled {
  @apply cursor-not-allowed bg-slate-300 text-slate-100 shadow-none;
}
```

Then use those shared classes in `App.jsx` so the preview and push CTAs feel like members of one system.

- [ ] **Step 3: Run the tests and build to verify the CTA refinement passes**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: unify web cta styling"
```

## Task 3: Unify Status, Success, And Error Cards

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Modify: `/workspaces/platform/web/src/styles.css`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Add a failing contract test for refined status/result card titles**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx uses the unified card titles for status and push result', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /系统状态/);
  assert.match(source, /执行结果/);
});
```

- [ ] **Step 2: Run the test file to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL until the card titles are updated.

- [ ] **Step 3: Refine the feedback cards into a consistent system**

Update `StatusBanner` and the push-result card in `/workspaces/platform/web/src/App.jsx` so they share a clearer system language.

Recommended direction:

```jsx
<p className="font-semibold">系统状态</p>
...
<p className="font-semibold">执行结果</p>
```

And add supporting card classes in `/workspaces/platform/web/src/styles.css`, for example:

```css
.system-card {
  @apply rounded-2xl border px-4 py-4 text-sm shadow-sm;
}

.system-card--neutral {
  @apply border-sky-100 bg-sky-50/80 text-sky-900;
}

.system-card--success {
  @apply border-emerald-200 bg-emerald-50 text-emerald-900;
}

.system-card--error {
  @apply border-rose-200 bg-rose-50 text-rose-900;
}
```

Then reuse these classes in both status and result cards.

- [ ] **Step 4: Add a small “next step” line in status cards where appropriate**

Keep the content concise, but when status is neutral or success, include a short next-step hint inside the same card, such as:

```jsx
<p className="mt-2 leading-6">下一步建议：请先输入主题并点击生成预览。</p>
```

or after success:

```jsx
<p className="mt-2 leading-6">下一步建议：请检查右侧内容后再决定是否推送。</p>
```

- [ ] **Step 5: Run the tests and build again**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: unify web feedback cards"
```

## Task 4: Final Interaction-State Polish

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Modify: `/workspaces/platform/web/src/styles.css`

- [ ] **Step 1: Add a failing contract test for final next-step wording**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains the final next-step suggestion wording', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /下一步建议/);
});
```

- [ ] **Step 2: Run the test file to verify it fails only if the wording is absent**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL if the wording is still absent; PASS once it has been added in the previous task. If already PASS because Task 3 introduced it, note that this final check is satisfied and do not force extra code changes.

- [ ] **Step 3: Make final small consistency adjustments if needed**

Only if the page still feels inconsistent after Task 3, make small polish-only tweaks, such as:

- align card title spacing
- make disabled CTA text more readable
- soften success/error border contrast

Do not restructure the page in this step.

- [ ] **Step 4: Run the full frontend contract tests and build one final time**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add /workspaces/platform/web/src/App.jsx /workspaces/platform/web/src/styles.css /workspaces/platform/tests/wechat-assistant/web-server.test.js
git commit -m "feat: polish web interaction system"
```

## Self-Review Notes

- Spec coverage:
  - unified primary/secondary CTA system: Task 2
  - unified status/success/error cards: Task 3
  - clearer loading/disabled/next-step language: Task 2 + Task 3 + Task 4
  - no layout or backend overhaul: all tasks remain in frontend/test files only
- Placeholder scan: no `TODO`, `TBD`, or vague interaction placeholders remain
- Type consistency: the plan preserves the current workflow and state model while refining only the presentation language and interaction styling
