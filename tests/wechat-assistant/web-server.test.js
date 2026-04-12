const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');

const { createWebTask } = require('../../src/wechat-assistant/web/create-web-task');
const { pushGeneratedDraft } = require('../../src/wechat-assistant/web/push-generated-draft');
const { createServer } = require('../../src/wechat-assistant/web/server');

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
