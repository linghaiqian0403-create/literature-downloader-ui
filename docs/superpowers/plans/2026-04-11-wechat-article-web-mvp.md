# WeChat Article Web MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local web page where the user can input a topic, generate an article preview, and manually push the approved draft to the WeChat draft box.

**Architecture:** Add a thin Node HTTP API layer inside the existing project and keep all article-generation logic in the current `wechat-assistant` pipeline. Add a small React + Vite frontend that talks only to the local API, displays preview results, and exposes a separate manual push action after preview generation succeeds.

**Tech Stack:** Node.js, built-in `http` or minimal server routing, existing WeChat assistant modules, React, Vite, Tailwind CSS, browser `fetch`, `node:test`.

---

## File Map

- Modify: `/workspaces/platform/package.json`
  - Add scripts for web dev/build/test flow and frontend dependencies
- Create: `/workspaces/platform/src/wechat-assistant/web/create-web-task.js`
  - Convert API request payload into a validated assistant task object
- Create: `/workspaces/platform/src/wechat-assistant/web/preview-article.js`
  - Run preview generation without pushing to WeChat
- Create: `/workspaces/platform/src/wechat-assistant/web/push-generated-draft.js`
  - Push an already generated draft object to WeChat draft box
- Create: `/workspaces/platform/src/wechat-assistant/web/server.js`
  - Local HTTP API + static frontend serving entrypoint
- Create: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`
  - API regression coverage for preview and push endpoints
- Create: `/workspaces/platform/web/index.html`
  - Vite SPA HTML shell
- Create: `/workspaces/platform/web/src/main.jsx`
  - React entry
- Create: `/workspaces/platform/web/src/App.jsx`
  - Single-page UI for input, preview, status, and push
- Create: `/workspaces/platform/web/src/styles.css`
  - Tailwind imports or minimal app styles
- Create: `/workspaces/platform/web/vite.config.js`
  - Frontend build/dev config, including API proxy in dev if needed
- Create: `/workspaces/platform/web/postcss.config.js`
  - Tailwind processing config if Tailwind is used
- Create: `/workspaces/platform/web/tailwind.config.js`
  - Tailwind theme configuration if Tailwind is used

## Task 1: Add Web Task Adapters For Preview And Push

**Files:**
- Create: `/workspaces/platform/src/wechat-assistant/web/create-web-task.js`
- Create: `/workspaces/platform/src/wechat-assistant/web/preview-article.js`
- Create: `/workspaces/platform/src/wechat-assistant/web/push-generated-draft.js`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Write the failing test for preview payload mapping**

Create `/workspaces/platform/tests/wechat-assistant/web-server.test.js` with an initial focused test like:

```js
const test = require('node:test');
const assert = require('node:assert/strict');

const { createWebTask } = require('../../src/wechat-assistant/web/create-web-task');

test('createWebTask builds a preview-safe patient education task from web input', () => {
  const task = createWebTask({
    topic: '骨质疏松患者摔倒后为什么容易骨折',
    contentLine: 'patient-education',
  });

  assert.equal(task.topic, '骨质疏松患者摔倒后为什么容易骨折');
  assert.equal(task.contentLine, 'patient-education');
  assert.equal(task.autoPushToWechatDraft, false);
  assert.equal(task.sourceMode, 'hybrid');
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL with module-not-found or function-not-defined because the web adapter files do not exist yet.

- [ ] **Step 3: Implement the minimal web task factory**

Create `/workspaces/platform/src/wechat-assistant/web/create-web-task.js`:

```js
const { createTask } = require('../tasks/task-schema');

function createWebTask({ topic, contentLine }) {
  return createTask({
    topic,
    contentLine: contentLine || 'patient-education',
    sourceMode: 'hybrid',
    autoPushToWechatDraft: false,
  });
}

module.exports = {
  createWebTask,
};
```

Create `/workspaces/platform/src/wechat-assistant/web/preview-article.js`:

```js
const { loadAssets } = require('../assets/asset-repository');
const { createLogger } = require('../shared/logger');
const { runTask } = require('../pipeline/run-task');
const { createWebTask } = require('./create-web-task');

async function previewArticle({ config, topic, contentLine }) {
  const task = createWebTask({ topic, contentLine });
  const assets = await loadAssets(config.assetsDir);
  const logger = createLogger(config.logsDir);
  return runTask({ config, task, assets, logger });
}

module.exports = {
  previewArticle,
};
```

Create `/workspaces/platform/src/wechat-assistant/web/push-generated-draft.js`:

```js
const { createDraftArticle } = require('../wechat/wechat-draft-api');

async function pushGeneratedDraft({ config, draft }) {
  const pushResult = await createDraftArticle(config.wechat, {
    title: draft.recommendedTitle,
    author: config.wechat.defaultAuthor,
    digest: draft.summary,
    content: draft.bodyHtml,
    contentSourceUrl: '',
    thumbMediaId: draft.thumbMediaId,
  });

  return {
    status: 'pushed',
    pushResult,
  };
}

module.exports = {
  pushGeneratedDraft,
};
```

- [ ] **Step 4: Run the test to verify it passes**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: PASS for the `createWebTask` test.

- [ ] **Step 5: Commit**

```bash
git add src/wechat-assistant/web/create-web-task.js src/wechat-assistant/web/preview-article.js src/wechat-assistant/web/push-generated-draft.js tests/wechat-assistant/web-server.test.js
git commit -m "feat: add web article preview adapters"
```

## Task 2: Add Local HTTP API Endpoints

**Files:**
- Create: `/workspaces/platform/src/wechat-assistant/web/server.js`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Add failing API tests for preview and push**

Extend `/workspaces/platform/tests/wechat-assistant/web-server.test.js` with two tests:

```js
const { createServer } = require('../../src/wechat-assistant/web/server');

test('POST /api/articles/preview returns generated draft payload', async () => {
  const server = createServer({
    previewArticle: async () => ({
      status: 'approved',
      draft: {
        recommendedTitle: '标题',
        summary: '摘要',
        bodyMarkdown: '# 正文',
        bodyHtml: '<h1>正文</h1>',
      },
    }),
    pushGeneratedDraft: async () => {
      throw new Error('not used');
    },
  });

  const response = await server.inject({
    method: 'POST',
    url: '/api/articles/preview',
    body: { topic: '骨质疏松患者摔倒后为什么容易骨折', contentLine: 'patient-education' },
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.json().status, 'approved');
});

test('POST /api/articles/push returns mediaId on success', async () => {
  const server = createServer({
    previewArticle: async () => {
      throw new Error('not used');
    },
    pushGeneratedDraft: async () => ({
      status: 'pushed',
      pushResult: { mediaId: 'mid-123' },
    }),
  });

  const response = await server.inject({
    method: 'POST',
    url: '/api/articles/push',
    body: { draft: { recommendedTitle: '标题', summary: '摘要', bodyHtml: '<h1>正文</h1>' } },
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.json().pushResult.mediaId, 'mid-123');
});
```

If you choose not to use an injectable test helper, adapt these tests to start the server on an ephemeral port and use `fetch`, but keep the assertions the same.

- [ ] **Step 2: Run the API tests to verify they fail**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because `createServer` does not exist yet.

- [ ] **Step 3: Implement the minimal HTTP server**

Create `/workspaces/platform/src/wechat-assistant/web/server.js` with a small server factory. If you prefer no extra dependency, use Node `http` and export a request handler plus `listen()` wrapper. The implementation must support:

- `POST /api/articles/preview`
- `POST /api/articles/push`
- JSON request parsing
- JSON response writing
- consistent error shape `{ error: { message: '...' } }`

Minimal shape:

```js
const http = require('http');

function json(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function createServer({ previewArticle, pushGeneratedDraft }) {
  const server = http.createServer(async (req, res) => {
    try {
      if (req.method === 'POST' && req.url === '/api/articles/preview') {
        const body = await readJson(req);
        const result = await previewArticle(body);
        return json(res, 200, result);
      }

      if (req.method === 'POST' && req.url === '/api/articles/push') {
        const body = await readJson(req);
        const result = await pushGeneratedDraft(body);
        return json(res, 200, result);
      }

      return json(res, 404, { error: { message: 'Not Found' } });
    } catch (error) {
      return json(res, 500, { error: { message: error.message } });
    }
  });

  return server;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (error) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

module.exports = {
  createServer,
  readJson,
};
```

- [ ] **Step 4: Run the API tests to verify they pass**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: PASS for preview and push endpoint tests.

- [ ] **Step 5: Commit**

```bash
git add src/wechat-assistant/web/server.js tests/wechat-assistant/web-server.test.js
git commit -m "feat: add web article api server"
```

## Task 3: Scaffold The Frontend SPA

**Files:**
- Modify: `/workspaces/platform/package.json`
- Create: `/workspaces/platform/web/index.html`
- Create: `/workspaces/platform/web/src/main.jsx`
- Create: `/workspaces/platform/web/src/App.jsx`
- Create: `/workspaces/platform/web/src/styles.css`
- Create: `/workspaces/platform/web/vite.config.js`
- Create: `/workspaces/platform/web/postcss.config.js`
- Create: `/workspaces/platform/web/tailwind.config.js`

- [ ] **Step 1: Add a failing smoke test for frontend file presence**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
const fs = require('fs');

test('web frontend entry files exist for the article MVP', () => {
  assert.equal(fs.existsSync('/workspaces/platform/web/index.html'), true);
  assert.equal(fs.existsSync('/workspaces/platform/web/src/App.jsx'), true);
  assert.equal(fs.existsSync('/workspaces/platform/web/src/main.jsx'), true);
});
```

- [ ] **Step 2: Run the smoke test to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the `web/` frontend files do not exist yet.

- [ ] **Step 3: Add the frontend scaffolding and package scripts**

Update `/workspaces/platform/package.json` to include scripts and dependencies similar to:

```json
{
  "scripts": {
    "test": "node --test tests/wechat-assistant/*.test.js tests/wechat-assistant/web-server.test.js",
    "wechat:task": "node src/wechat-assistant/index.js",
    "web:dev": "vite --config web/vite.config.js",
    "web:build": "vite build --config web/vite.config.js"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "vite": "^5.4.8",
    "tailwindcss": "^3.4.13",
    "postcss": "^8.4.47",
    "autoprefixer": "^10.4.20"
  }
}
```

Create `/workspaces/platform/web/index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>微信文章助手</title>
    <script type="module" src="/src/main.jsx"></script>
  </head>
  <body class="bg-stone-50 text-slate-900">
    <div id="root"></div>
  </body>
  </html>
```

Create `/workspaces/platform/web/src/main.jsx`:

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

Create `/workspaces/platform/web/src/styles.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  font-family: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
}
```

Create `/workspaces/platform/web/vite.config.js`:

```js
import { defineConfig } from 'vite';
import path from 'node:path';

export default defineConfig({
  root: path.resolve(__dirname),
  server: {
    port: 4173,
    proxy: {
      '/api': 'http://localhost:3008',
    },
  },
  build: {
    outDir: path.resolve(__dirname, '../dist/web'),
    emptyOutDir: true,
  },
});
```

Create `/workspaces/platform/web/postcss.config.js`:

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

Create `/workspaces/platform/web/tailwind.config.js`:

```js
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

Create `/workspaces/platform/web/src/App.jsx` with a temporary smoke UI:

```jsx
export default function App() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900">微信文章助手</h1>
      <p className="mt-4 text-lg text-slate-600">输入主题，生成预览，确认后推送到草稿箱。</p>
    </main>
  );
}
```

- [ ] **Step 4: Run the smoke test and frontend build check**

Run:

```bash
npm install && node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS for the file-existence test and successful Vite build output.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json web/index.html web/src/main.jsx web/src/App.jsx web/src/styles.css web/vite.config.js web/postcss.config.js web/tailwind.config.js tests/wechat-assistant/web-server.test.js
git commit -m "feat: scaffold article web frontend"
```

## Task 4: Build The Preview And Push UI

**Files:**
- Modify: `/workspaces/platform/web/src/App.jsx`
- Test: `/workspaces/platform/tests/wechat-assistant/web-server.test.js`

- [ ] **Step 1: Add a failing UI contract test for expected text markers**

Add a minimal file-content contract test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('App.jsx contains the MVP controls and labels', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /生成预览/);
  assert.match(source, /推送到草稿箱/);
  assert.match(source, /文章主题/);
  assert.match(source, /内容线/);
});
```

- [ ] **Step 2: Run the contract test to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the temporary App does not yet contain those controls.

- [ ] **Step 3: Implement the MVP page behavior**

Replace `/workspaces/platform/web/src/App.jsx` with a working single-page component that:

- stores `topic`, `contentLine`, `previewResult`, `status`, `error`, `isGenerating`, `isPushing`
- posts to `/api/articles/preview`
- posts to `/api/articles/push`
- disables push until preview exists
- renders `recommendedTitle`, `summary`, and `bodyHtml`

Minimum acceptable implementation shape:

```jsx
import { useMemo, useState } from 'react';

const DEFAULT_CONTENT_LINE = 'patient-education';

export default function App() {
  const [topic, setTopic] = useState('');
  const [contentLine, setContentLine] = useState(DEFAULT_CONTENT_LINE);
  const [previewResult, setPreviewResult] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPushing, setIsPushing] = useState(false);

  const canPush = useMemo(() => Boolean(previewResult?.draft), [previewResult]);

  async function handlePreview() {
    setError('');
    setStatus('正在生成预览...');
    setIsGenerating(true);
    setPreviewResult(null);

    try {
      const response = await fetch('/api/articles/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, contentLine }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error?.message || '生成失败');
      setPreviewResult(payload);
      setStatus('预览生成成功');
    } catch (err) {
      setError(err.message);
      setStatus('生成失败');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handlePush() {
    if (!previewResult?.draft) return;
    setError('');
    setStatus('正在推送到草稿箱...');
    setIsPushing(true);

    try {
      const response = await fetch('/api/articles/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft: previewResult.draft }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error?.message || '推送失败');
      setStatus(`推送成功，mediaId：${payload.pushResult.mediaId}`);
    } catch (err) {
      setError(err.message);
      setStatus('推送失败');
    } finally {
      setIsPushing(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <section className="grid gap-8 lg:grid-cols-[360px,1fr]">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h1 className="text-3xl font-bold text-slate-900">微信文章助手</h1>
          <label className="mt-6 block text-sm font-medium text-slate-700">文章主题</label>
          <textarea value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-2 min-h-32 w-full rounded-2xl border border-slate-300 px-4 py-3" />
          <label className="mt-5 block text-sm font-medium text-slate-700">内容线</label>
          <select value={contentLine} onChange={(e) => setContentLine(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3">
            <option value="patient-education">patient-education</option>
            <option value="doctor-brand">doctor-brand</option>
          </select>
          <button onClick={handlePreview} disabled={!topic.trim() || isGenerating} className="mt-6 w-full rounded-2xl bg-slate-900 px-4 py-3 text-white disabled:bg-slate-400">{isGenerating ? '生成中...' : '生成预览'}</button>
          <button onClick={handlePush} disabled={!canPush || isPushing} className="mt-3 w-full rounded-2xl bg-emerald-600 px-4 py-3 text-white disabled:bg-emerald-300">{isPushing ? '推送中...' : '推送到草稿箱'}</button>
          <p className="mt-4 text-sm text-slate-500">{status}</p>
          {error ? <p className="mt-2 text-sm text-rose-600">{error}</p> : null}
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          {previewResult?.draft ? (
            <>
              <h2 className="text-2xl font-semibold text-slate-900">{previewResult.draft.recommendedTitle}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">{previewResult.draft.summary}</p>
              <article className="prose prose-slate mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: previewResult.draft.bodyHtml }} />
            </>
          ) : (
            <div className="flex min-h-[480px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-500">生成后这里会显示文章预览</div>
          )}
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Run the tests and build to verify the UI contract and app build pass**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS and successful build.

- [ ] **Step 5: Commit**

```bash
git add web/src/App.jsx tests/wechat-assistant/web-server.test.js
git commit -m "feat: add article web mvp interface"
```

## Task 5: Wire Real Runtime Startup And Manual Verification

**Files:**
- Modify: `/workspaces/platform/package.json`
- Modify: `/workspaces/platform/src/wechat-assistant/web/server.js`

- [ ] **Step 1: Add a failing startup script expectation**

Add this test to `/workspaces/platform/tests/wechat-assistant/web-server.test.js`:

```js
test('package.json includes a web api startup script', () => {
  const pkg = JSON.parse(require('fs').readFileSync('/workspaces/platform/package.json', 'utf8'));
  assert.equal(typeof pkg.scripts['web:api'], 'string');
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js
```

Expected: FAIL because the startup script is not added yet.

- [ ] **Step 3: Add the startup script and production server bootstrap**

Update `/workspaces/platform/package.json` scripts:

```json
{
  "scripts": {
    "web:api": "node src/wechat-assistant/web/server.js",
    "web:dev": "vite --config web/vite.config.js",
    "web:build": "vite build --config web/vite.config.js"
  }
}
```

Update `/workspaces/platform/src/wechat-assistant/web/server.js` so running it directly starts a real server on port `3008` using `loadConfig()`, `previewArticle`, and `pushGeneratedDraft`:

```js
const { loadConfig } = require('../config');
const { previewArticle } = require('./preview-article');
const { pushGeneratedDraft } = require('./push-generated-draft');

if (require.main === module) {
  const config = loadConfig();
  const server = createServer({
    previewArticle: (body) => previewArticle({ config, ...body }),
    pushGeneratedDraft: (body) => pushGeneratedDraft({ config, ...body }),
  });

  server.listen(3008, () => {
    console.log('Web API listening on http://localhost:3008');
  });
}
```

- [ ] **Step 4: Run the tests and manual startup verification**

Run:

```bash
node --test tests/wechat-assistant/web-server.test.js && npm run web:build
```

Expected: PASS.

Then verify startup manually in two terminals:

```bash
cd /workspaces/platform && DOTENV_CONFIG_PATH="/workspaces/platform/.env" npm run web:api
```

Expected output:

```text
Web API listening on http://localhost:3008
```

And separately:

```bash
cd /workspaces/platform && npm run web:dev
```

Expected output includes a local Vite URL, typically:

```text
Local:   http://localhost:4173/
```

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/wechat-assistant/web/server.js tests/wechat-assistant/web-server.test.js
git commit -m "feat: wire local web article runtime"
```

## Self-Review Notes

- Spec coverage:
  - local single-page UI: Task 3 + Task 4
  - preview endpoint: Task 2
  - manual push endpoint: Task 2 + Task 5
  - backend reuse: Task 1
  - clear error handling: Task 2 + Task 4
  - local-only runtime and no secret exposure: Task 5
- Placeholder scan: no `TODO` or vague “handle appropriately” steps remain
- Type consistency: endpoint names, request field names, and script names are consistent across tasks (`topic`, `contentLine`, `/api/articles/preview`, `/api/articles/push`, `web:api`, `web:dev`, `web:build`)
