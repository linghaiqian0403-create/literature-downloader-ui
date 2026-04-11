const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildDraftPrompt,
  buildOutlinePrompt,
} = require('../../src/wechat-assistant/llm/prompt-templates');
const { invokeJson } = require('../../src/wechat-assistant/llm/llm-client');
const { generateArticle } = require('../../src/wechat-assistant/pipeline/generate-article');

test('buildOutlinePrompt includes task context and JSON field requirements', () => {
  const prompt = buildOutlinePrompt(
    {
      contentLine: 'patient-education',
      topic: '腰椎术后多久能下床',
      audience: '患者与家属',
      style: 'clear-reassuring',
    },
    []
  );

  assert.match(prompt, /内容线：patient-education/);
  assert.match(prompt, /主题：腰椎术后多久能下床/);
  assert.match(prompt, /参考资料：无/);
  assert.match(prompt, /titleOptions/);
  assert.match(prompt, /recommendedTitle/);
});

test('invokeJson posts prompt to llm endpoint and parses JSON output', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });

    return {
      ok: true,
      async json() {
        return {
          output_text: JSON.stringify({ recommendedTitle: '术后下床时间表' }),
        };
      },
    };
  };

  const result = await invokeJson(
    { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
    'prompt body',
    fetchImpl
  );

  assert.deepEqual(result, { recommendedTitle: '术后下床时间表' });
  assert.equal(calls[0].url, 'https://llm.example/v1/responses');
  assert.equal(calls[0].options.method, 'POST');
  assert.equal(calls[0].options.headers.Authorization, 'Bearer test-key');
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    model: 'test-model',
    input: 'prompt body',
  });
});

test('invokeJson fails with a clear error when output_text is missing', async () => {
  const fetchImpl = async () => ({
    ok: true,
    async json() {
      return {};
    },
  });

  await assert.rejects(
    invokeJson(
      { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
      'prompt body',
      fetchImpl
    ),
    /llm response missing output_text/
  );
});

test('invokeJson fails with a clear error when output_text is invalid JSON', async () => {
  const fetchImpl = async () => ({
    ok: true,
    async json() {
      return { output_text: 'not-json' };
    },
  });

  await assert.rejects(
    invokeJson(
      { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
      'prompt body',
      fetchImpl
    ),
    /llm response output_text is not valid JSON/
  );
});

test('invokeJson parses JSON wrapped in fenced code blocks', async () => {
  const fetchImpl = async () => ({
    ok: true,
    async json() {
      return {
        output_text: '```json\n{"recommendedTitle":"术后下床时间表"}\n```',
      };
    },
  });

  const result = await invokeJson(
    { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
    'prompt body',
    fetchImpl
  );

  assert.deepEqual(result, { recommendedTitle: '术后下床时间表' });
});

test('invokeJson parses standard responses API output blocks', async () => {
  const fetchImpl = async () => ({
    ok: true,
    async json() {
      return {
        output: [
          {
            type: 'message',
            role: 'assistant',
            content: [
              {
                type: 'output_text',
                text: JSON.stringify({ recommendedTitle: '标准 responses 输出' }),
              },
            ],
          },
        ],
      };
    },
  });

  const result = await invokeJson(
    { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
    'prompt body',
    fetchImpl
  );

  assert.deepEqual(result, { recommendedTitle: '标准 responses 输出' });
});

test('generateArticle runs outline then draft generation and merges the result', async () => {
  const prompts = [];
  const fetchImpl = async (_url, options) => {
    const body = JSON.parse(options.body);
    prompts.push(body.input);

    const payload = prompts.length === 1
      ? {
          titleOptions: ['腰椎术后多久能下床', '术后活动别着急'],
          recommendedTitle: '腰椎术后多久能下床',
          outline: ['先看麻醉恢复', '再看医生评估'],
          hook: '很多患者第一天就会问能不能下床。',
          corePoints: ['先稳住疼痛', '遵循康复节奏'],
          cta: '收藏这份术后活动提醒。',
        }
      : {
          summary: '一篇解释术后下床时机与注意事项的患者教育文章。',
          coverSubtitle: '术后活动安排',
          bodyMarkdown: '# 腰椎术后多久能下床\n\n遵医嘱逐步活动。',
        };

    return {
      ok: true,
      async json() {
        return { output_text: JSON.stringify(payload) };
      },
    };
  };

  const result = await generateArticle({
    task: {
      id: 'task-123',
      contentLine: 'patient-education',
      topic: '腰椎术后多久能下床',
      audience: '患者与家属',
      style: 'clear-reassuring',
    },
    assets: [
      {
        title: '腰椎术后康复宣教',
        reusableSnippets: ['术后活动需要循序渐进。'],
      },
    ],
    llmConfig: { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
    fetchImpl,
  });

  assert.equal(prompts.length, 2);
  assert.match(prompts[0], /爆文策划助手/);
  assert.match(prompts[1], /微信公众号写作助手/);
  assert.deepEqual(result, {
    taskId: 'task-123',
    version: 1,
    titleOptions: ['腰椎术后多久能下床', '术后活动别着急'],
    recommendedTitle: '腰椎术后多久能下床',
    outline: ['先看麻醉恢复', '再看医生评估'],
    hook: '很多患者第一天就会问能不能下床。',
    corePoints: ['先稳住疼痛', '遵循康复节奏'],
    cta: '收藏这份术后活动提醒。',
    summary: '一篇解释术后下床时机与注意事项的患者教育文章。',
    coverSubtitle: '术后活动安排',
    bodyMarkdown: '# 腰椎术后多久能下床\n\n遵医嘱逐步活动。',
  });
});

test('generateArticle accepts structured outline sections from the live responses API', async () => {
  let callCount = 0;
  const fetchImpl = async () => {
    callCount += 1;

    return {
      ok: true,
      async json() {
        return callCount === 1
          ? {
              output: [
                {
                  type: 'message',
                  role: 'assistant',
                  content: [
                    {
                      type: 'output_text',
                      text: JSON.stringify({
                        titleOptions: ['腰椎术后多久能下床'],
                        recommendedTitle: '腰椎术后多久能下床',
                        outline: [
                          {
                            section: '一、先说结论',
                            points: ['多数患者不需要长期卧床', '要根据术式评估下地时间'],
                          },
                        ],
                        hook: 'hook',
                        corePoints: [
                          {
                            point: '多数患者不需要长期卧床',
                            detail: '通常要结合术式和医生评估来安排下地时间。',
                          },
                        ],
                        cta: 'cta',
                      }),
                    },
                  ],
                },
              ],
            }
          : {
              output_text: JSON.stringify({
                summary: 'summary',
                coverSubtitle: 'subtitle',
                bodyMarkdown: '# 标题\n\n正文',
              }),
            };
      },
    };
  };

  const result = await generateArticle({
    task: {
      id: 'task-structured-outline',
      contentLine: 'patient-education',
      topic: '腰椎术后多久能下床',
      audience: '患者与家属',
      style: 'clear-reassuring',
    },
    assets: [],
    llmConfig: { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
    fetchImpl,
  });

  assert.deepEqual(result.outline, [
    {
      section: '一、先说结论',
      points: ['多数患者不需要长期卧床', '要根据术式评估下地时间'],
    },
  ]);
  assert.deepEqual(result.corePoints, [
    {
      point: '多数患者不需要长期卧床',
      detail: '通常要结合术式和医生评估来安排下地时间。',
    },
  ]);
});

test('generateArticle accepts structured core points that use description from the live responses API', async () => {
  let callCount = 0;
  const fetchImpl = async () => {
    callCount += 1;

    return {
      ok: true,
      async json() {
        return callCount === 1
          ? {
              output: [
                {
                  type: 'message',
                  role: 'assistant',
                  content: [
                    {
                      type: 'output_text',
                      text: JSON.stringify({
                        titleOptions: ['骨质疏松患者摔倒后为什么容易骨折'],
                        recommendedTitle: '骨质疏松患者摔倒后为什么容易骨折',
                        outline: ['先解释骨骼为什么会变脆'],
                        hook: 'hook',
                        corePoints: [
                          {
                            point: '骨密度下降后骨小梁支撑会变差',
                            description: '骨头外表看起来没有变化，但内部支撑结构会变得更脆弱，所以轻微外力也更容易造成骨折。',
                          },
                        ],
                        cta: 'cta',
                      }),
                    },
                  ],
                },
              ],
            }
          : {
              output_text: JSON.stringify({
                summary: 'summary',
                coverSubtitle: 'subtitle',
                bodyMarkdown: '# 标题\n\n正文',
              }),
            };
      },
    };
  };

  const result = await generateArticle({
    task: {
      id: 'task-structured-core-point-description',
      contentLine: 'patient-education',
      topic: '骨质疏松患者摔倒后为什么容易骨折',
      audience: '患者与家属',
      style: 'clear-reassuring',
    },
    assets: [],
    llmConfig: { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
    fetchImpl,
  });

  assert.deepEqual(result.corePoints, [
    {
      point: '骨密度下降后骨小梁支撑会变差',
      description: '骨头外表看起来没有变化，但内部支撑结构会变得更脆弱，所以轻微外力也更容易造成骨折。',
    },
  ]);
});

test('generateArticle fails fast when outline response misses required fields', async () => {
  const fetchImpl = async () => ({
    ok: true,
    async json() {
      return {
        output_text: JSON.stringify({
          recommendedTitle: '腰椎术后多久能下床',
          outline: ['先看麻醉恢复'],
          hook: 'hook',
          corePoints: ['point'],
        }),
      };
    },
  });

  await assert.rejects(
    generateArticle({
      task: {
        id: 'task-123',
        contentLine: 'patient-education',
        topic: '腰椎术后多久能下床',
        audience: '患者与家属',
        style: 'clear-reassuring',
      },
      assets: [],
      llmConfig: { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
      fetchImpl,
    }),
    /outline response missing required field: titleOptions/
  );
});

test('generateArticle fails fast when draft response misses required fields', async () => {
  let callCount = 0;
  const fetchImpl = async () => {
    callCount += 1;

    return {
      ok: true,
      async json() {
        return callCount === 1
          ? {
              output_text: JSON.stringify({
                titleOptions: ['腰椎术后多久能下床'],
                recommendedTitle: '腰椎术后多久能下床',
                outline: ['先看麻醉恢复'],
                hook: 'hook',
                corePoints: ['point'],
                cta: 'cta',
              }),
            }
          : {
              output_text: JSON.stringify({
                summary: 'summary only',
                coverSubtitle: 'subtitle',
              }),
            };
      },
    };
  };

  await assert.rejects(
    generateArticle({
      task: {
        id: 'task-123',
        contentLine: 'patient-education',
        topic: '腰椎术后多久能下床',
        audience: '患者与家属',
        style: 'clear-reassuring',
      },
      assets: [],
      llmConfig: { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
      fetchImpl,
    }),
    /draft response missing required field: bodyMarkdown/
  );
});

test('generateArticle fails fast when outline response has wrong field types', async () => {
  const fetchImpl = async () => ({
    ok: true,
    async json() {
      return {
        output_text: JSON.stringify({
          titleOptions: 'not-an-array',
          recommendedTitle: '腰椎术后多久能下床',
          outline: ['先看麻醉恢复'],
          hook: 'hook',
          corePoints: ['point'],
          cta: 'cta',
        }),
      };
    },
  });

  await assert.rejects(
    generateArticle({
      task: {
        id: 'task-123',
        contentLine: 'patient-education',
        topic: '腰椎术后多久能下床',
        audience: '患者与家属',
        style: 'clear-reassuring',
      },
      assets: [],
      llmConfig: { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
      fetchImpl,
    }),
    /outline response field titleOptions must be an array/
  );
});

test('generateArticle fails fast when draft response has wrong field types', async () => {
  let callCount = 0;
  const fetchImpl = async () => {
    callCount += 1;

    return {
      ok: true,
      async json() {
        return callCount === 1
          ? {
              output_text: JSON.stringify({
                titleOptions: ['腰椎术后多久能下床'],
                recommendedTitle: '腰椎术后多久能下床',
                outline: ['先看麻醉恢复'],
                hook: 'hook',
                corePoints: ['point'],
                cta: 'cta',
              }),
            }
          : {
              output_text: JSON.stringify({
                summary: 'summary',
                coverSubtitle: ['subtitle'],
                bodyMarkdown: '# body',
              }),
            };
      },
    };
  };

  await assert.rejects(
    generateArticle({
      task: {
        id: 'task-123',
        contentLine: 'patient-education',
        topic: '腰椎术后多久能下床',
        audience: '患者与家属',
        style: 'clear-reassuring',
      },
      assets: [],
      llmConfig: { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
      fetchImpl,
    }),
    /draft response field coverSubtitle must be a string/
  );
});

test('generateArticle fails fast when outline array fields contain non-string elements', async () => {
  const fetchImpl = async () => ({
    ok: true,
    async json() {
      return {
        output_text: JSON.stringify({
          titleOptions: ['腰椎术后多久能下床', 123],
          recommendedTitle: '腰椎术后多久能下床',
          outline: ['先看麻醉恢复'],
          hook: 'hook',
          corePoints: ['point'],
          cta: 'cta',
        }),
      };
    },
  });

  await assert.rejects(
    generateArticle({
      task: {
        id: 'task-123',
        contentLine: 'patient-education',
        topic: '腰椎术后多久能下床',
        audience: '患者与家属',
        style: 'clear-reassuring',
      },
      assets: [],
      llmConfig: { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
      fetchImpl,
    }),
    /outline response field titleOptions must be an array of strings/
  );
});

test('generateArticle fails fast when draft-valid outline arrays contain non-string elements', async () => {
  const fetchImpl = async () => ({
    ok: true,
    async json() {
      return {
        output_text: JSON.stringify({
          titleOptions: ['腰椎术后多久能下床'],
          recommendedTitle: '腰椎术后多久能下床',
          outline: ['先看麻醉恢复', { step: '再看医生评估' }],
          hook: 'hook',
          corePoints: ['point'],
          cta: 'cta',
        }),
      };
    },
  });

  await assert.rejects(
    generateArticle({
      task: {
        id: 'task-123',
        contentLine: 'patient-education',
        topic: '腰椎术后多久能下床',
        audience: '患者与家属',
        style: 'clear-reassuring',
      },
      assets: [],
      llmConfig: { baseUrl: 'https://llm.example/v1', apiKey: 'test-key', model: 'test-model' },
      fetchImpl,
    }),
    /outline response field outline must be an array of strings/
  );
});

test('buildDraftPrompt includes task context, planning outputs, and reusable snippets', () => {
  const prompt = buildDraftPrompt(
    {
      contentLine: 'patient-education',
      topic: '腰椎术后多久能下床',
      audience: '患者与家属',
      style: 'clear-reassuring',
    },
    {
      recommendedTitle: '腰椎术后多久能下床',
      outline: ['术后第一天', '康复练习'],
      hook: '很多患者第一天就会问能不能下床。',
      corePoints: ['先稳住疼痛', '遵循康复节奏'],
      cta: '收藏这份术后活动提醒。',
    },
    [
      {
        reusableSnippets: ['先从床边坐起开始。', '出现头晕要及时休息。'],
      },
    ]
  );

  assert.match(prompt, /主题：腰椎术后多久能下床/);
  assert.match(prompt, /目标读者：患者与家属/);
  assert.match(prompt, /风格：clear-reassuring/);
  assert.match(prompt, /推荐标题：腰椎术后多久能下床/);
  assert.match(prompt, /术后第一天/);
  assert.match(prompt, /写作钩子：很多患者第一天就会问能不能下床/);
  assert.match(prompt, /核心要点：\["先稳住疼痛","遵循康复节奏"\]/);
  assert.match(prompt, /行动引导：收藏这份术后活动提醒/);
  assert.match(prompt, /先从床边坐起开始/);
  assert.match(prompt, /bodyMarkdown/);
});
