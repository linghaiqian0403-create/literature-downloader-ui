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
  assert.match(source, /生成预览/);
  assert.match(source, /推送到草稿箱/);
  assert.match(source, /文章主题/);
  assert.match(source, /内容线/);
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

test('App.jsx contains the medical-professional workbench sections', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /微信文章助手/);
  assert.match(source, /生成预览并确认后推送到草稿箱/);
  assert.match(source, /第一步：填写主题/);
  assert.match(source, /第二步：生成预览/);
  assert.match(source, /第三步：确认推送/);
  assert.match(source, /当前草稿预览/);
});

test('App.jsx contains explicit success and error presentation markers', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /预览生成成功/);
  assert.match(source, /推送成功/);
  assert.match(source, /mediaId/);
  assert.match(source, /error/);
});

test('App.jsx contains a dedicated draft preview section and mediaId success card copy', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /当前草稿预览/);
  assert.match(source, /摘要/);
  assert.match(source, /推送结果/);
  assert.match(source, /已成功推送到微信公众号草稿箱/);
});

test('App.jsx contains the editorial preview structure markers', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /稿件预览/);
  assert.match(source, /当前草稿预览/);
  assert.match(source, /导语摘要/);
  assert.match(source, /正文内容/);
});

test('App.jsx contains the approved preview hierarchy markers', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /稿件预览/);
  assert.match(source, /当前草稿预览/);
  assert.match(source, /文章标题/);
  assert.match(source, /导语摘要/);
});

test('App.jsx contains a professional empty state prompt for preview generation', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /生成预览后，这里会显示标题、导语摘要和正文内容/);
});

test('App.jsx contains the operations console heading and three numbered workflow steps', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /内容生成流程/);
  assert.match(source, /从主题到草稿箱的三步流程/);
  assert.match(source, /1\s*填写主题/);
  assert.match(source, /2\s*生成预览/);
  assert.match(source, /3\s*确认推送/);
});

test('App.jsx contains helper guidance and a stronger primary preview CTA label', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /建议直接输入患者会搜索的问题/);
  assert.match(source, /生成标题、摘要与正文预览/);
  assert.match(source, /确认右侧内容无误后再推送/);
  assert.match(source, /请先输入主题并点击生成预览/);
});

test('App.jsx explains the intended use of patient-education and doctor-brand', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /patient-education 适合患者科普/);
  assert.match(source, /doctor-brand 适合医生个人品牌内容/);
});

test('App.jsx contains editorial review guidance copy before push', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /请在推送前检查标题、摘要和正文排版/);
  assert.match(source, /稿件已生成，可按刊物视角检查版式层级与阅读节奏/);
});

test('App.jsx contains the refined lead-review guidance copy', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /先看标题层级，再检查导语与正文的阅读节奏/);
  assert.match(source, /适合按刊物首屏的阅读顺序完成最后确认/);
});

test('App.jsx uses the editorial article class for the preview body', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /medical-article--editorial/);
});

test('App.jsx uses the editorial lead class for the preview summary block', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /editorial-lead/);
});

test('App.jsx contains the editorial empty-state prompt', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /生成预览后，这里会显示标题、导语摘要和正文内容，便于你检查导语与正文的阅读节奏。/);
});

test('App.jsx contains the final editorial reading transition wording', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /导语与正文的阅读节奏/);
});

test('App.jsx contains the refined system feedback labels', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /系统状态/);
  assert.match(source, /执行结果/);
  assert.match(source, /下一步建议/);
});

test('App.jsx keeps the neutral and success next-step suggestions consistent', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /下一步建议：输入主题后点击生成预览。/);
  assert.match(source, /下一步建议：请检查右侧内容后再决定是否推送。/);
});

test('App.jsx distinguishes preview success guidance from push success guidance', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /status === '预览生成成功'/);
  assert.match(source, /status === '推送成功'/);
  assert.match(source, /下一步建议：请在公众号后台继续排版或安排发布。/);
});

test('App.jsx contains the refined CTA helper-state wording', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /生成完成后将自动刷新右侧稿件预览/);
  assert.match(source, /预览确认后再执行推送操作/);
});

test('App.jsx uses the unified card system for 系统状态 and 执行结果', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /系统状态/);
  assert.match(source, /执行结果/);
  assert.match(source, /system-card/);
  assert.match(source, /下一步建议：请检查右侧内容后再决定是否推送。/);
});

test('App.jsx clears stale push results before a new push attempt starts', () => {
  const source = require('fs').readFileSync('/workspaces/platform/web/src/App.jsx', 'utf8');

  assert.match(source, /async function handlePush\(\)[\s\S]*setError\(''\);[\s\S]*setPushResult\(null\);[\s\S]*setStatus\('正在推送到草稿箱\.\.\.'\);/);
});
