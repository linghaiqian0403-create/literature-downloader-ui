const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');

const {
  createWechatDraft,
  getWechatAccessToken,
  uploadWechatImage,
} = require('../../src/wechat-assistant/wechat/wechat-draft-api');

async function makeTempDir() {
  return fs.mkdtemp(path.join(os.tmpdir(), 'wechat-draft-api-'));
}

test('createWechatDraft posts article payload and returns media id', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({ media_id: 'draft-123' }),
    };
  };

  const result = await createWechatDraft(
    {
      accessToken: 'token-abc',
      title: '测试标题',
      author: '公众号助手',
      digest: '摘要',
      content: '<h1>标题</h1>',
      thumbMediaId: 'thumb-123',
    },
    fetchImpl
  );

  assert.equal(result.mediaId, 'draft-123');
  assert.match(calls[0].url, /draft\/add/);
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    articles: [
      {
        title: '测试标题',
        author: '公众号助手',
        digest: '摘要',
        content: '<h1>标题</h1>',
        thumb_media_id: 'thumb-123',
        need_open_comment: 0,
        only_fans_can_comment: 0,
      },
    ],
  });
});

test('getWechatAccessToken returns cached token when cache is still valid', async () => {
  const rootDir = await makeTempDir();
  const tokenCacheFile = path.join(rootDir, '.cache', 'wechat-access-token.json');

  await fs.mkdir(path.dirname(tokenCacheFile), { recursive: true });
  await fs.writeFile(
    tokenCacheFile,
    `${JSON.stringify({
      access_token: 'cached-token',
      expires_at: Date.now() + 60_000,
    })}\n`,
    'utf8'
  );

  let fetchCalls = 0;
  const fetchImpl = async () => {
    fetchCalls += 1;
    throw new Error('fetch should not be called when token cache is valid');
  };

  const result = await getWechatAccessToken(
    {
      appId: 'app-id',
      appSecret: 'app-secret',
      tokenCacheFile,
    },
    fetchImpl
  );

  assert.equal(result, 'cached-token');
  assert.equal(fetchCalls, 0);
});

test('getWechatAccessToken fetches a token and writes cache when cache is missing', async () => {
  const rootDir = await makeTempDir();
  const tokenCacheFile = path.join(rootDir, '.cache', 'wechat-access-token.json');
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(url);
    return {
      ok: true,
      json: async () => ({ access_token: 'fresh-token', expires_in: 7200 }),
    };
  };

  const result = await getWechatAccessToken(
    {
      appId: 'app-id',
      appSecret: 'app-secret',
      tokenCacheFile,
    },
    fetchImpl
  );

  assert.equal(result, 'fresh-token');
  assert.match(calls[0], /cgi-bin\/token/);

  const cachePayload = JSON.parse(await fs.readFile(tokenCacheFile, 'utf8'));
  assert.equal(cachePayload.access_token, 'fresh-token');
  assert.ok(cachePayload.expires_at > Date.now());
});

test('getWechatAccessToken falls back to fresh fetch when cache file is corrupted', async () => {
  const rootDir = await makeTempDir();
  const tokenCacheFile = path.join(rootDir, '.cache', 'wechat-access-token.json');

  await fs.mkdir(path.dirname(tokenCacheFile), { recursive: true });
  await fs.writeFile(tokenCacheFile, '{not valid json\n', 'utf8');

  let fetchCalls = 0;
  const fetchImpl = async () => {
    fetchCalls += 1;
    return {
      ok: true,
      json: async () => ({ access_token: 'recovered-token', expires_in: 7200 }),
    };
  };

  const result = await getWechatAccessToken(
    {
      appId: 'app-id',
      appSecret: 'app-secret',
      tokenCacheFile,
    },
    fetchImpl
  );

  assert.equal(result, 'recovered-token');
  assert.equal(fetchCalls, 1);
});

test('createWechatDraft rejects ok responses that do not include media id', async () => {
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({}),
  });

  await assert.rejects(
    createWechatDraft(
      {
        accessToken: 'token-abc',
        title: '测试标题',
        author: '公众号助手',
        digest: '摘要',
        content: '<h1>标题</h1>',
      },
      fetchImpl
    ),
    /wechat draft api error: missing_media_id/
  );
});

test('getWechatAccessToken clamps very small expires_in values to a future cache expiry', async () => {
  const rootDir = await makeTempDir();
  const tokenCacheFile = path.join(rootDir, '.cache', 'wechat-access-token.json');
  const before = Date.now();

  const result = await getWechatAccessToken(
    {
      appId: 'app-id',
      appSecret: 'app-secret',
      tokenCacheFile,
    },
    async () => ({
      ok: true,
      json: async () => ({ access_token: 'short-lived-token', expires_in: 120 }),
    })
  );

  const after = Date.now();
  const cachePayload = JSON.parse(await fs.readFile(tokenCacheFile, 'utf8'));

  assert.equal(result, 'short-lived-token');
  assert.ok(cachePayload.expires_at >= before);
  assert.ok(cachePayload.expires_at >= after);
});

test('uploadWechatImage uploads image file and returns media id', async () => {
  const rootDir = await makeTempDir();
  const imagePath = path.join(rootDir, 'cover.jpg');
  await fs.writeFile(imagePath, Buffer.from([1, 2, 3, 4]));

  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({ media_id: 'thumb-456' }),
    };
  };

  const result = await uploadWechatImage(
    {
      accessToken: 'token-abc',
      filePath: imagePath,
      type: 'image',
    },
    fetchImpl
  );

  assert.equal(result.mediaId, 'thumb-456');
  assert.match(calls[0].url, /media\/uploadimg|material\/add_material|media\/upload/);
  assert.equal(typeof calls[0].options.body.get, 'function');
  assert.ok(calls[0].options.body.get('media'));
});

test('createWechatDraft truncates long digest to wechat-safe byte length', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({ media_id: 'draft-456' }),
    };
  };

  await createWechatDraft(
    {
      accessToken: 'token-abc',
      title: '测试标题',
      author: '公众号助手',
      digest: '这是一段很长的摘要'.repeat(30),
      content: '<h1>标题</h1>',
      thumbMediaId: 'thumb-123',
    },
    fetchImpl
  );

  const payload = JSON.parse(calls[0].options.body);
  assert.ok(Buffer.byteLength(payload.articles[0].digest, 'utf8') <= 120);
});
