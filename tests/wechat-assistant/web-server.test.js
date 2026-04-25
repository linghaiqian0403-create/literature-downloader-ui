const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');

const { createWebTask } = require('../../src/wechat-assistant/web/create-web-task');
const { pushGeneratedDraft } = require('../../src/wechat-assistant/web/push-generated-draft');
const { createServer } = require('../../src/wechat-assistant/web/server');

const repoRoot = path.resolve(__dirname, '../..');

async function requestJson(server, route, body) {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const address = server.address();
    const response = await fetch(`http://127.0.0.1:${address.port}${route}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    return {
      statusCode: response.status,
      json: await response.json(),
    };
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }
}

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

test('pushGeneratedDraft uploads the configured cover image when the draft has no thumbMediaId', async () => {
  const rootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'wechat-assistant-web-'));
  const tokenCacheFile = path.join(rootDir, 'wechat-token.json');
  const coverImagePath = path.join(rootDir, 'cover.jpg');
  const calls = [];

  await fs.writeFile(coverImagePath, 'fake image bytes');

  const result = await pushGeneratedDraft({
    config: {
      wechat: {
        appId: 'app-id',
        appSecret: 'app-secret',
        defaultAuthor: '公众号助手',
        tokenCacheFile,
        coverImagePath,
      },
    },
    draft: {
      recommendedTitle: '门诊复查前要准备什么',
      summary: '复查前准备摘要',
      bodyHtml: '<p>按预约时间携带资料复诊。</p>',
    },
    fetchImpl: async (url, options = {}) => {
      calls.push({ url, options });

      if (url.includes('/cgi-bin/token?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ access_token: 'wechat-token', expires_in: 7200 }),
        };
      }

      if (url.includes('/cgi-bin/material/add_material?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ media_id: 'uploaded-thumb-id' }),
        };
      }

      if (url.includes('/cgi-bin/draft/add?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ media_id: 'draft-media-id' }),
        };
      }

      throw new Error(`unexpected fetch call: ${url}`);
    },
  });

  assert.equal(result.status, 'pushed');
  assert.deepEqual(result.pushResult, { mediaId: 'draft-media-id' });
  assert.equal(calls.length, 3);

  const createDraftCall = calls[2];
  const payload = JSON.parse(createDraftCall.options.body);
  assert.equal(payload.articles[0].thumb_media_id, 'uploaded-thumb-id');
});

test('pushGeneratedDraft falls back to the default project cover image when no cover is provided', async () => {
  const rootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'wechat-assistant-web-default-cover-'));
  const tokenCacheFile = path.join(rootDir, 'wechat-token.json');
  const defaultCoverDir = path.join(rootDir, 'pic');
  const defaultCoverPath = path.join(defaultCoverDir, 'OK.jpg');
  const calls = [];

  await fs.mkdir(defaultCoverDir, { recursive: true });
  await fs.writeFile(defaultCoverPath, 'fake default image bytes');

  const result = await pushGeneratedDraft({
    config: {
      rootDir,
      wechat: {
        appId: 'app-id',
        appSecret: 'app-secret',
        defaultAuthor: '公众号助手',
        tokenCacheFile,
        coverImagePath: null,
      },
    },
    draft: {
      recommendedTitle: '骨质疏松患者摔倒后为什么容易骨折',
      summary: '摘要',
      bodyHtml: '<p>正文</p>',
    },
    fetchImpl: async (url, options = {}) => {
      calls.push({ url, options });

      if (url.includes('/cgi-bin/token?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ access_token: 'wechat-token', expires_in: 7200 }),
        };
      }

      if (url.includes('/cgi-bin/material/add_material?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ media_id: 'fallback-thumb-id' }),
        };
      }

      if (url.includes('/cgi-bin/draft/add?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ media_id: 'draft-media-id' }),
        };
      }

      throw new Error(`unexpected fetch call: ${url}`);
    },
  });

  assert.equal(result.status, 'pushed');
  assert.equal(calls.length, 3);
  const createDraftCall = calls[2];
  const payload = JSON.parse(createDraftCall.options.body);
  assert.equal(payload.articles[0].thumb_media_id, 'fallback-thumb-id');
});

test('pushGeneratedDraft routes token, media, and draft calls through custom wechat api base url', async () => {
  const rootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'wechat-assistant-proxy-'));
  const tokenCacheFile = path.join(rootDir, 'wechat-token.json');
  const coverImagePath = path.join(rootDir, 'cover.jpg');
  const calls = [];

  await fs.writeFile(coverImagePath, 'fake image bytes');

  await pushGeneratedDraft({
    config: {
      wechat: {
        appId: 'app-id',
        appSecret: 'app-secret',
        apiBaseUrl: 'https://wechat-proxy.example.com',
        defaultAuthor: '公众号助手',
        tokenCacheFile,
        coverImagePath,
      },
    },
    draft: {
      recommendedTitle: '标题',
      summary: '摘要',
      bodyHtml: '<p>正文</p>',
    },
    fetchImpl: async (url, options = {}) => {
      calls.push({ url, options });

      if (url.includes('/cgi-bin/token?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ access_token: 'wechat-token', expires_in: 7200 }),
        };
      }

      if (url.includes('/cgi-bin/material/add_material?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ media_id: 'uploaded-thumb-id' }),
        };
      }

      if (url.includes('/cgi-bin/draft/add?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ media_id: 'draft-media-id' }),
        };
      }

      throw new Error(`unexpected fetch call: ${url}`);
    },
  });

  assert.equal(calls[0].url.startsWith('https://wechat-proxy.example.com/cgi-bin/token?'), true);
  assert.equal(calls[1].url.startsWith('https://wechat-proxy.example.com/cgi-bin/material/add_material?'), true);
  assert.equal(calls[2].url.startsWith('https://wechat-proxy.example.com/cgi-bin/draft/add?'), true);
});

test('pushGeneratedDraft normalizes trailing slash in custom wechat api base url', async () => {
  const rootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'wechat-assistant-proxy-slash-'));
  const tokenCacheFile = path.join(rootDir, 'wechat-token.json');
  const coverImagePath = path.join(rootDir, 'cover.jpg');
  const calls = [];

  await fs.writeFile(coverImagePath, 'fake image bytes');

  await pushGeneratedDraft({
    config: {
      wechat: {
        appId: 'app-id',
        appSecret: 'app-secret',
        apiBaseUrl: 'https://wechat-proxy.example.com/',
        defaultAuthor: '公众号助手',
        tokenCacheFile,
        coverImagePath,
      },
    },
    draft: {
      recommendedTitle: '标题',
      summary: '摘要',
      bodyHtml: '<p>正文</p>',
    },
    fetchImpl: async (url, options = {}) => {
      calls.push({ url, options });

      if (url.includes('/cgi-bin/token?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ access_token: 'wechat-token', expires_in: 7200 }),
        };
      }

      if (url.includes('/cgi-bin/material/add_material?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ media_id: 'uploaded-thumb-id' }),
        };
      }

      if (url.includes('/cgi-bin/draft/add?')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ media_id: 'draft-media-id' }),
        };
      }

      throw new Error(`unexpected fetch call: ${url}`);
    },
  });

  assert.equal(calls.some((entry) => entry.url.includes('.com//cgi-bin/')), false);
});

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

  const response = await requestJson(server, '/api/articles/preview', {
    topic: '骨质疏松患者摔倒后为什么容易骨折',
    contentLine: 'patient-education',
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.json.status, 'approved');
  assert.equal(response.json.draft.recommendedTitle, '标题');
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

  const response = await requestJson(server, '/api/articles/push', {
    draft: {
      recommendedTitle: '标题',
      summary: '摘要',
      bodyHtml: '<h1>正文</h1>',
    },
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.json.pushResult.mediaId, 'mid-123');
});

test('web frontend entry files exist for the article MVP', () => {
  const fsSync = require('fs');

  assert.equal(fsSync.existsSync('/workspaces/platform/web/index.html'), true);
  assert.equal(fsSync.existsSync('/workspaces/platform/web/src/App.jsx'), true);
  assert.equal(fsSync.existsSync('/workspaces/platform/web/src/main.jsx'), true);
});

test('App.jsx contains the MVP controls and labels', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /import\s+React(?:\s*,\s*\{[^}]+\})?\s+from\s+'react'/);
  assert.match(source, /文献自动下载统一控制台/);
  assert.match(source, /关键词检索下载/);
  assert.match(source, /DOI \/ PMID \/ 链接下载/);
  assert.match(source, /批量导入下载/);
});

test('package.json includes a web api startup script', () => {
  const pkg = JSON.parse(require('fs').readFileSync('/workspaces/platform/package.json', 'utf8'));
  assert.equal(typeof pkg.scripts['web:api'], 'string');
});

test('.env.example documents the optional wechat api proxy base url', () => {
  const source = require('fs').readFileSync(path.join(repoRoot, '.env.example'), 'utf8');

  assert.match(source, /^# Optional: set for a WeChat API proxy base URL$/m);
  assert.match(source, /^WECHAT_API_BASE_URL=$/m);
});

test('wechat troubleshooting doc covers 40164 and direct-vs-proxy guidance', () => {
  const source = require('fs').readFileSync(path.join(repoRoot, 'docs/wechat-assistant-troubleshooting.md'), 'utf8');

  assert.match(source, /40164/);
  assert.match(source, /WECHAT_API_BASE_URL/);
  assert.match(source, /IPv4/);
  assert.match(source, /直连模式/);
  assert.match(source, /代理模式/);
  assert.match(source, /If it still fails/i);
  assert.match(source, /longer-term/i);
});

test('App.jsx contains the literature console hero and queue sections', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /Research Workflow Console/);
  assert.match(source, /任务队列/);
  assert.match(source, /下载结果/);
  assert.match(source, /Simulation Mode/);
  assert.match(source, /状态流由前端本地驱动/);
});

test('App.jsx contains explicit task and failure presentation markers', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /FAILURE_HINTS/);
  assert.match(source, /Publisher login required/);
  assert.match(source, /No open access PDF found/);
  assert.match(source, /successCount/);
});

test('App.jsx contains the three launch actions for the literature console', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /开始检索下载/);
  assert.match(source, /加入下载队列/);
  assert.match(source, /模拟导入并下载/);
});

test('App.jsx contains the search intake fields and source toggles', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /检索主题/);
  assert.match(source, /检索来源/);
  assert.match(source, /年份范围/);
  assert.match(source, /最大数量/);
  assert.match(source, /仅开放获取/);
  assert.match(source, /PubMed/);
  assert.match(source, /Semantic Scholar/);
});

test('App.jsx contains the identifier and batch import helper copy', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /自动识别 DOI \/ PMID \/ URL/);
  assert.match(source, /一行一个输入项/);
  assert.match(source, /拖拽 CSV \/ TXT \/ Excel 到这里/);
  assert.match(source, /当前版本仅模拟解析流程/);
  assert.match(source, /已解析 \{batchForm\.parsedCount\} 条/);
});

test('App.jsx contains the shared queue and result summary labels', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /当前任务/);
  assert.match(source, /active items/);
  assert.match(source, /records/);
  assert.match(source, /成功 \{task\.successCount\}/);
  assert.match(source, /失败 \{task\.failureCount\}/);
});

test('App.jsx contains the local state flow handlers for new tasks', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /function handleLaunchTask\(channel, title, sourceLabel\)/);
  assert.match(source, /setTasks\(\(current\) => \[task, \.\.\.current\]\)/);
  assert.match(source, /setResults\(\(current\) => \[\.\.\.buildMockResults\(task\), \.\.\.current\]\)/);
  assert.match(source, /function handleSearchLaunch\(\)/);
  assert.match(source, /function handleIdentifierLaunch\(\)/);
  assert.match(source, /function handleBatchLaunch\(\)/);
});

test('App.jsx contains queue progression effects for queued and running tasks', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /const queuedTasks = tasks\.filter\(\(task\) => task\.status === 'queued'\)/);
  assert.match(source, /const runningTasks = tasks\.filter\(\(task\) => task\.status === 'running'\)/);
  assert.match(source, /window\.setTimeout/);
  assert.match(source, /advanceTask\(item\)/);
});

test('App.jsx uses the extracted app model helpers for task simulation', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /import \{ advanceTask, buildMockResults, createTask, summarizeTaskStats \} from '\.\/app-model\.mjs'/);
  assert.match(source, /const stats = useMemo\(\(\) => summarizeTaskStats\(tasks\), \[tasks\]\)/);
  assert.match(source, /const INITIAL_RESULTS = \[/);
  assert.match(source, /buildMockResults\(completedKeywordTask\)/);
});
