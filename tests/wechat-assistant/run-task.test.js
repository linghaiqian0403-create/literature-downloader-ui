const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');

const { readJson, writeJson } = require('../../src/wechat-assistant/shared/file-utils');
const { runTask } = require('../../src/wechat-assistant/pipeline/run-task');

async function makeTempDir() {
  return fs.mkdtemp(path.join(os.tmpdir(), 'wechat-assistant-run-task-'));
}

async function makeConfig(rootDir, overrides = {}) {
  const config = {
    rootDir,
    tasksDir: path.join(rootDir, 'tasks'),
    draftsDir: path.join(rootDir, 'drafts'),
    assetsDir: path.join(rootDir, 'content-assets'),
    logsDir: path.join(rootDir, 'publish-logs'),
    complianceRulesFile: path.join(rootDir, 'config', 'wechat-assistant.compliance-rules.json'),
    llm: {
      baseUrl: 'https://llm.invalid/v1',
      apiKey: 'dummy-key',
      model: 'dummy-model',
    },
    wechat: {
      appId: 'app-id',
      appSecret: 'app-secret',
      defaultAuthor: '公众号助手',
      tokenCacheFile: path.join(rootDir, '.cache', 'wechat-access-token.json'),
      autoPushDraft: true,
    },
  };

  await writeJson(config.complianceRulesFile, []);

  return {
    ...config,
    ...overrides,
    llm: { ...config.llm, ...(overrides.llm || {}) },
    wechat: { ...config.wechat, ...(overrides.wechat || {}) },
  };
}

function makeLogger() {
  const entries = [];

  return {
    entries,
    async info(message, meta = {}) {
      entries.push({ level: 'info', message, meta });
    },
    async warn(message, meta = {}) {
      entries.push({ level: 'warn', message, meta });
    },
    async error(message, meta = {}) {
      entries.push({ level: 'error', message, meta });
    },
  };
}

function makeFetchQueue(responses, calls) {
  return async (url, options = {}) => {
    calls.push({ url, options });
    const next = responses.shift();
    assert.ok(next, `unexpected fetch call for ${url}`);

    return {
      ok: next.ok !== false,
      status: next.status || 200,
      json: async () => next.json,
    };
  };
}

test('loadConfig exposes default and custom wechat api base url values', async () => {
  const { loadConfig } = require('../../src/wechat-assistant/config');

  const previous = process.env.WECHAT_API_BASE_URL;

  try {
    delete process.env.WECHAT_API_BASE_URL;
    const defaultConfig = loadConfig('/tmp/project');
    assert.equal(defaultConfig.wechat.apiBaseUrl, 'https://api.weixin.qq.com');

    process.env.WECHAT_API_BASE_URL = 'https://proxy.example.com';
    const customConfig = loadConfig('/tmp/project');
    assert.equal(customConfig.wechat.apiBaseUrl, 'https://proxy.example.com');
  } finally {
    if (previous === undefined) {
      delete process.env.WECHAT_API_BASE_URL;
    } else {
      process.env.WECHAT_API_BASE_URL = previous;
    }
  }
});

test('runTask blocks risky drafts and saves blocked output without pushing to wechat', async () => {
  const rootDir = await makeTempDir();
  const config = await makeConfig(rootDir);
  const logger = makeLogger();
  const calls = [];
  const task = {
    id: 'task-blocked',
    topic: '术后恢复',
    contentLine: 'patient-education',
    sourceMode: 'hybrid',
    audience: '患者',
    goal: 'push-to-wechat-draft',
    style: 'clear-reassuring',
    wordCountRange: '1200-1800',
    reviewMode: 'outline-first',
    autoPushToWechatDraft: true,
    thumbMediaId: 'thumb-123',
    status: 'pending',
    createdAt: '2026-04-08T00:00:00.000Z',
  };

  await writeJson(config.complianceRulesFile, [
    {
      id: 'absolute-cure',
      pattern: '彻底根治',
      severity: 'high',
      message: '禁止绝对化疗效表述',
    },
  ]);

  const result = await runTask({
    config,
    task,
    assets: [{ title: '腰椎术后宣教', reusableSnippets: ['遵医嘱复查'] }],
    logger,
    fetchImpl: makeFetchQueue(
      [
        {
          json: {
            output_text: JSON.stringify({
              titleOptions: ['术后恢复怎么做'],
              recommendedTitle: '术后恢复怎么做',
              outline: ['恢复节奏', '复查节点'],
              hook: '很多患者都关心恢复时间。',
              corePoints: ['规律活动', '及时复查'],
              cta: '按医生要求复诊',
            }),
          },
        },
        {
          json: {
            output_text: JSON.stringify({
              summary: '术后恢复摘要',
              coverSubtitle: '恢复节奏说明',
              bodyMarkdown: '这个手术可以彻底根治所有问题。',
            }),
          },
        },
      ],
      calls
    ),
  });

  assert.equal(result.status, 'blocked');
  assert.equal(result.compliance.passed, false);
  assert.equal(calls.length, 2);
  assert.equal(logger.entries[0].level, 'warn');

  const savedTask = await readJson(path.join(config.tasksDir, 'task-blocked.json'));
  const savedDraft = await readJson(path.join(config.draftsDir, 'task-blocked.json'));

  assert.equal(savedTask.id, 'task-blocked');
  assert.equal(savedDraft.status, 'blocked');
  assert.equal(savedDraft.complianceReport.passed, false);
});

test('runTask pushes approved drafts when task autoPushToWechatDraft is true even if global auto-push is disabled', async () => {
  const rootDir = await makeTempDir();
  const config = await makeConfig(rootDir, {
    wechat: { autoPushDraft: false },
  });
  const logger = makeLogger();
  const calls = [];
  const task = {
    id: 'task-approved',
    topic: '术后多久下地',
    contentLine: 'patient-education',
    sourceMode: 'hybrid',
    audience: '患者',
    goal: 'push-to-wechat-draft',
    style: 'clear-reassuring',
    wordCountRange: '1200-1800',
    reviewMode: 'outline-first',
    autoPushToWechatDraft: true,
    thumbMediaId: 'thumb-123',
    status: 'pending',
    createdAt: '2026-04-08T00:00:00.000Z',
  };

  const result = await runTask({
    config,
    task,
    assets: [{ title: '康复资料', reusableSnippets: ['循序渐进活动'] }],
    logger,
    fetchImpl: makeFetchQueue(
      [
        {
          json: {
            output_text: JSON.stringify({
              titleOptions: ['术后多久能下地'],
              recommendedTitle: '术后多久能下地',
              outline: ['先看恢复目标', '再看活动安排'],
              hook: '别急着和别人比恢复速度。',
              corePoints: ['看手术方式', '看医生评估'],
              cta: '按医生安排复查',
            }),
          },
        },
        {
          json: {
            output_text: JSON.stringify({
              summary: '术后活动摘要',
              coverSubtitle: '恢复节奏参考',
              bodyMarkdown: '# 术后多久能下地\n\n先听医生安排，再逐步活动。',
            }),
          },
        },
        {
          json: {
            access_token: 'wechat-token',
            expires_in: 7200,
          },
        },
        {
          json: {
            media_id: 'media-123',
          },
        },
      ],
      calls
    ),
  });

  assert.equal(result.status, 'pushed');
  assert.match(result.draft.bodyHtml, /<h1 style="[^"]+">术后多久能下地<\/h1>/);
  assert.match(result.draft.bodyHtml, /<p style="[^"]+">先听医生安排，再逐步活动。<\/p>/);
  assert.equal(calls.length, 4);
  assert.deepEqual(result.pushResult, { mediaId: 'media-123' });
  assert.equal(logger.entries[0].message, 'draft pushed to wechat');

  const savedDraft = await readJson(path.join(config.draftsDir, 'task-approved.json'));
  assert.equal(savedDraft.status, 'pushed');
  assert.deepEqual(savedDraft.pushResult, { mediaId: 'media-123' });
  assert.equal(savedDraft.bodyHtml, result.draft.bodyHtml);
});

test('runTask routes pipeline wechat push calls through custom api base url', async () => {
  const rootDir = await makeTempDir();
  const coverImagePath = path.join(rootDir, 'cover.jpg');
  await fs.writeFile(coverImagePath, 'fake image bytes');

  const config = await makeConfig(rootDir, {
    wechat: {
      autoPushDraft: false,
      apiBaseUrl: 'https://wechat-proxy.example.com/',
      coverImagePath,
    },
  });
  const logger = makeLogger();
  const calls = [];
  const task = {
    id: 'task-proxy-push',
    topic: '术后多久下地',
    contentLine: 'patient-education',
    sourceMode: 'hybrid',
    audience: '患者',
    goal: 'push-to-wechat-draft',
    style: 'clear-reassuring',
    wordCountRange: '1200-1800',
    reviewMode: 'outline-first',
    autoPushToWechatDraft: true,
    status: 'pending',
    createdAt: '2026-04-08T00:00:00.000Z',
  };

  const result = await runTask({
    config,
    task,
    assets: [{ title: '康复资料', reusableSnippets: ['循序渐进活动'] }],
    logger,
    fetchImpl: makeFetchQueue(
      [
        {
          json: {
            output_text: JSON.stringify({
              titleOptions: ['术后多久能下地'],
              recommendedTitle: '术后多久能下地',
              outline: ['先看恢复目标', '再看活动安排'],
              hook: '别急着和别人比恢复速度。',
              corePoints: ['看手术方式', '看医生评估'],
              cta: '按医生安排复查',
            }),
          },
        },
        {
          json: {
            output_text: JSON.stringify({
              summary: '术后活动摘要',
              coverSubtitle: '恢复节奏参考',
              bodyMarkdown: '# 术后多久能下地\n\n先听医生安排，再逐步活动。',
            }),
          },
        },
        {
          json: {
            access_token: 'wechat-token',
            expires_in: 7200,
          },
        },
        {
          json: {
            media_id: 'uploaded-thumb-id',
          },
        },
        {
          json: {
            media_id: 'draft-media-id',
          },
        },
      ],
      calls
    ),
  });

  assert.equal(result.status, 'pushed');
  assert.equal(calls[2].url.startsWith('https://wechat-proxy.example.com/cgi-bin/token?'), true);
  assert.equal(
    calls[3].url.startsWith('https://wechat-proxy.example.com/cgi-bin/material/add_material?'),
    true
  );
  assert.equal(calls[4].url.startsWith('https://wechat-proxy.example.com/cgi-bin/draft/add?'), true);
  assert.equal(calls.some((entry) => entry.url.includes('.com//cgi-bin/')), false);
});

test('runTask uses direct wechat endpoints by default when api base url is unset', async () => {
  const rootDir = await makeTempDir();
  const coverImagePath = path.join(rootDir, 'cover.jpg');
  await fs.writeFile(coverImagePath, 'fake image bytes');

  const config = await makeConfig(rootDir, {
    wechat: {
      autoPushDraft: false,
      coverImagePath,
    },
  });
  const logger = makeLogger();
  const calls = [];
  const task = {
    id: 'task-direct-push',
    topic: '术后多久下地',
    contentLine: 'patient-education',
    sourceMode: 'hybrid',
    audience: '患者',
    goal: 'push-to-wechat-draft',
    style: 'clear-reassuring',
    wordCountRange: '1200-1800',
    reviewMode: 'outline-first',
    autoPushToWechatDraft: true,
    status: 'pending',
    createdAt: '2026-04-08T00:00:00.000Z',
  };

  const result = await runTask({
    config,
    task,
    assets: [{ title: '康复资料', reusableSnippets: ['循序渐进活动'] }],
    logger,
    fetchImpl: makeFetchQueue(
      [
        {
          json: {
            output_text: JSON.stringify({
              titleOptions: ['术后多久能下地'],
              recommendedTitle: '术后多久能下地',
              outline: ['先看恢复目标', '再看活动安排'],
              hook: '别急着和别人比恢复速度。',
              corePoints: ['看手术方式', '看医生评估'],
              cta: '按医生安排复查',
            }),
          },
        },
        {
          json: {
            output_text: JSON.stringify({
              summary: '术后活动摘要',
              coverSubtitle: '恢复节奏参考',
              bodyMarkdown: '# 术后多久能下地\n\n先听医生安排，再逐步活动。',
            }),
          },
        },
        {
          json: {
            access_token: 'wechat-token',
            expires_in: 7200,
          },
        },
        {
          json: {
            media_id: 'uploaded-thumb-id',
          },
        },
        {
          json: {
            media_id: 'draft-media-id',
          },
        },
      ],
      calls
    ),
  });

  assert.equal(result.status, 'pushed');
  assert.equal(calls[2].url.startsWith('https://api.weixin.qq.com/cgi-bin/token?'), true);
  assert.equal(
    calls[3].url.startsWith('https://api.weixin.qq.com/cgi-bin/material/add_material?'),
    true
  );
  assert.equal(calls[4].url.startsWith('https://api.weixin.qq.com/cgi-bin/draft/add?'), true);
  assert.equal(calls.some((entry) => entry.url.includes('.com//cgi-bin/')), false);
});

test('runTask approves drafts without push when task autoPushToWechatDraft is false', async () => {
  const rootDir = await makeTempDir();
  const config = await makeConfig(rootDir, {
    wechat: { autoPushDraft: true },
  });
  const logger = makeLogger();
  const calls = [];
  const task = {
    id: 'task-no-push',
    topic: '术后多久下地',
    contentLine: 'patient-education',
    sourceMode: 'hybrid',
    audience: '患者',
    goal: 'push-to-wechat-draft',
    style: 'clear-reassuring',
    wordCountRange: '1200-1800',
    reviewMode: 'outline-first',
    autoPushToWechatDraft: false,
    status: 'pending',
    createdAt: '2026-04-08T00:00:00.000Z',
  };

  const result = await runTask({
    config,
    task,
    assets: [{ title: '康复资料', reusableSnippets: ['循序渐进活动'] }],
    logger,
    fetchImpl: makeFetchQueue(
      [
        {
          json: {
            output_text: JSON.stringify({
              titleOptions: ['术后多久能下地'],
              recommendedTitle: '术后多久能下地',
              outline: ['先看恢复目标', '再看活动安排'],
              hook: '别急着和别人比恢复速度。',
              corePoints: ['看手术方式', '看医生评估'],
              cta: '按医生安排复查',
            }),
          },
        },
        {
          json: {
            output_text: JSON.stringify({
              summary: '术后活动摘要',
              coverSubtitle: '恢复节奏参考',
              bodyMarkdown: '# 术后多久能下地\n\n先听医生安排，再逐步活动。',
            }),
          },
        },
      ],
      calls
    ),
  });

  assert.equal(result.status, 'approved');
  assert.equal(calls.length, 2);
  assert.equal(logger.entries[0].message, 'draft approved without push');
});

test('runTask renders doctor-brand drafts with the doctor-brand theme', async () => {
  const rootDir = await makeTempDir();
  const config = await makeConfig(rootDir, {
    wechat: { autoPushDraft: false },
  });
  const logger = makeLogger();
  const calls = [];

  const result = await runTask({
    config,
    task: {
      id: 'task-doctor-theme',
      topic: '门诊故事',
      contentLine: 'doctor-brand',
      sourceMode: 'hybrid',
      audience: '患者',
      goal: 'push-to-wechat-draft',
      style: 'professional-warm',
      wordCountRange: '1200-1800',
      reviewMode: 'outline-first',
      autoPushToWechatDraft: false,
      status: 'pending',
      createdAt: '2026-04-10T00:00:00.000Z',
    },
    assets: [],
    logger,
    fetchImpl: makeFetchQueue(
      [
        {
          json: {
            output_text: JSON.stringify({
              titleOptions: ['门诊故事'],
              recommendedTitle: '门诊故事',
              outline: ['一段门诊观察'],
              hook: 'hook',
              corePoints: ['point'],
              cta: 'cta',
            }),
          },
        },
        {
          json: {
            output_text: JSON.stringify({
              summary: 'summary',
              coverSubtitle: 'subtitle',
              bodyMarkdown: '## 小节\n\n正文',
            }),
          },
        },
      ],
      calls
    ),
  });

  assert.match(result.draft.bodyHtml, /border-left: 4px solid #0f766e/);
});

test('runTask renders doctor-brand-specific modules in the final html output', async () => {
  const rootDir = await makeTempDir();
  const config = await makeConfig(rootDir, {
    wechat: { autoPushDraft: false },
  });
  const logger = makeLogger();
  const calls = [];

  const result = await runTask({
    config,
    task: {
      id: 'task-doctor-brand-modules',
      topic: '门诊故事',
      contentLine: 'doctor-brand',
      sourceMode: 'hybrid',
      audience: '患者',
      goal: 'push-to-wechat-draft',
      style: 'professional-warm',
      wordCountRange: '1200-1800',
      reviewMode: 'outline-first',
      autoPushToWechatDraft: false,
      status: 'pending',
      createdAt: '2026-04-10T00:00:00.000Z',
    },
    assets: [],
    logger,
    fetchImpl: makeFetchQueue(
      [
        {
          json: {
            output_text: JSON.stringify({
              titleOptions: ['门诊故事'],
              recommendedTitle: '门诊故事',
              outline: ['一段门诊观察'],
              hook: 'hook',
              corePoints: ['point'],
              cta: 'cta',
            }),
          },
        },
        {
          json: {
            output_text: JSON.stringify({
              summary: 'summary',
              coverSubtitle: 'subtitle',
              bodyMarkdown:
                '很多人以为恢复快就说明手术做得更成功。\n\n在门诊中，我更常看到的是患者过度焦虑恢复速度。\n\n我更关注的是术后神经症状是否稳定。\n\n最后提醒大家，恢复节奏应服从手术团队判断。',
            }),
          },
        },
      ],
      calls
    ),
  });

  assert.match(result.draft.bodyHtml, /data-block="opinionLeadBox"/);
  assert.match(result.draft.bodyHtml, /data-block="clinicalObservationBox"/);
  assert.match(result.draft.bodyHtml, /data-block="professionalJudgmentBox"/);
  assert.match(result.draft.bodyHtml, /data-block="expertReminderBox"/);
});
