# WeChat Viral Article Auto-Publish Assistant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一套基于现有公众号资料库的双轨内容助手，完成资料导入、任务建模、爆文生成、合规审校，并通过公众号官方接口自动写入草稿箱。

**Architecture:** 采用 Node.js 的分层结构，把内容资产导入、任务编排、提示词驱动的写作审校、微信公众号草稿接口分别放到独立模块中。MVP 只做 CLI/文件驱动流程，不做 Web 后台，所有中间产物和日志落盘到工作区目录，便于人工复核和失败重试。

**Tech Stack:** Node.js、内置 `node:test`、`assert/strict`、`fs/promises`、`dotenv`、`adm-zip`、`fast-xml-parser`、微信公众号官方草稿接口、JSON 文件存储

---

## File structure

### Existing files to reference

- `docs/superpowers/specs/2026-04-08-wechat-viral-article-auto-publish-assistant-design.md` - 已确认的系统设计文档
- `build_wechat_official_account_plan.js` - 现有公众号内容结构参考
- `create_doc.js` - 当前 Node 脚本风格参考
- `package.json` - 现有依赖声明

### Files to create

- `src/wechat-assistant/index.js` - CLI 入口，串联完整流程
- `src/wechat-assistant/config.js` - 环境变量和目录配置读取
- `src/wechat-assistant/assets/docx-reader.js` - 读取 `.docx` 正文文本
- `src/wechat-assistant/assets/asset-normalizer.js` - 把原始文稿转成结构化资产
- `src/wechat-assistant/assets/asset-repository.js` - 资产落盘与检索
- `src/wechat-assistant/tasks/task-schema.js` - 任务对象构建与校验
- `src/wechat-assistant/tasks/task-store.js` - 任务 JSON 落盘
- `src/wechat-assistant/llm/prompt-templates.js` - 双轨写作和审校提示词模板
- `src/wechat-assistant/llm/llm-client.js` - 模型调用适配层
- `src/wechat-assistant/pipeline/generate-article.js` - 标题、提纲、正文生成
- `src/wechat-assistant/pipeline/compliance-check.js` - 风险检测与阻断
- `src/wechat-assistant/pipeline/html-renderer.js` - Markdown/段落转公众号正文 HTML
- `src/wechat-assistant/pipeline/run-task.js` - 单个任务的流程编排
- `src/wechat-assistant/wechat/token-cache.js` - access token 缓存
- `src/wechat-assistant/wechat/wechat-draft-api.js` - 草稿创建接口调用
- `src/wechat-assistant/shared/file-utils.js` - 目录创建、JSON 读写、时间戳工具
- `src/wechat-assistant/shared/logger.js` - 日志输出与落盘
- `config/wechat-assistant.content-lines.json` - 双轨内容模板配置
- `config/wechat-assistant.compliance-rules.json` - 医疗风控规则配置
- `tasks/.gitkeep` - 任务目录占位
- `drafts/.gitkeep` - 文章产物目录占位
- `content-assets/.gitkeep` - 结构化资产目录占位
- `publish-logs/.gitkeep` - 推送日志目录占位
- `tests/wechat-assistant/asset-normalizer.test.js`
- `tests/wechat-assistant/task-schema.test.js`
- `tests/wechat-assistant/compliance-check.test.js`
- `tests/wechat-assistant/html-renderer.test.js`
- `tests/wechat-assistant/wechat-draft-api.test.js`
- `.env.example` - 公众号和模型所需环境变量示例

### Files to modify

- `package.json` - 增加运行与测试脚本，补齐依赖

### Directory responsibilities

- `src/wechat-assistant/assets/` - 负责资料导入、结构化和检索
- `src/wechat-assistant/tasks/` - 负责任务模型与任务存储
- `src/wechat-assistant/llm/` - 负责提示词与模型调用
- `src/wechat-assistant/pipeline/` - 负责业务编排
- `src/wechat-assistant/wechat/` - 负责公众号接口交互
- `config/` - 负责可调模板和风控规则
- `tests/wechat-assistant/` - 负责 Node 内置测试用例

---

## Plan overview

```mermaid
flowchart LR
    assets[资料导入] --> task[任务建模]
    task --> draft[生成标题与正文]
    draft --> review[合规审校]
    review --> html[正文渲染]
    html --> push[写入公众号草稿]
    push --> logs[日志与产物落盘]
```

### Task 1: Prepare the Node project skeleton

**Files:**
- Modify: `package.json`
- Create: `.env.example`
- Create: `src/wechat-assistant/index.js`
- Create: `src/wechat-assistant/config.js`
- Create: `src/wechat-assistant/shared/file-utils.js`
- Create: `src/wechat-assistant/shared/logger.js`

- [ ] **Step 1: Add runtime and test dependencies**

Update `package.json` to this shape:

```json
{
  "scripts": {
    "test": "node --test tests/wechat-assistant/*.test.js",
    "wechat:task": "node src/wechat-assistant/index.js"
  },
  "dependencies": {
    "adm-zip": "^0.5.16",
    "docx": "^9.6.1",
    "dotenv": "^16.4.5",
    "fast-xml-parser": "^4.5.0",
    "pptxgenjs": "^4.0.1",
    "xlsx": "^0.18.5"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: install completes and `package-lock.json` updates without error.

- [ ] **Step 3: Create the environment template**

Create `.env.example` with:

```dotenv
LLM_API_BASE_URL=https://api.example.com/v1
LLM_API_KEY=replace_me
LLM_MODEL=replace_me
WECHAT_APP_ID=replace_me
WECHAT_APP_SECRET=replace_me
WECHAT_DEFAULT_AUTHOR=公众号助手
WECHAT_TOKEN_CACHE_FILE=.cache/wechat-access-token.json
WECHAT_AUTO_PUSH_DRAFT=false
```

- [ ] **Step 4: Create shared file helpers**

Create `src/wechat-assistant/shared/file-utils.js` with:

```js
const fs = require('fs/promises');
const path = require('path');

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function readJson(filePath, fallback = null) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}

async function writeJson(filePath, value) {
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, JSON.stringify(value, null, 2) + '\n', 'utf8');
}

function timestamp() {
  return new Date().toISOString();
}

module.exports = { ensureDir, readJson, writeJson, timestamp };
```

- [ ] **Step 5: Create the logger**

Create `src/wechat-assistant/shared/logger.js` with:

```js
const path = require('path');
const { ensureDir } = require('./file-utils');
const fs = require('fs/promises');

function createLogger(logDir) {
  return {
    async info(message, meta = {}) {
      await writeLog(logDir, 'info', message, meta);
    },
    async warn(message, meta = {}) {
      await writeLog(logDir, 'warn', message, meta);
    },
    async error(message, meta = {}) {
      await writeLog(logDir, 'error', message, meta);
    }
  };
}

async function writeLog(logDir, level, message, meta) {
  const line = JSON.stringify({ level, message, meta, at: new Date().toISOString() });
  console.log(line);
  const filePath = path.join(logDir, `${new Date().toISOString().slice(0, 10)}.log`);
  await ensureDir(logDir);
  await fs.appendFile(filePath, line + '\n', 'utf8');
}

module.exports = { createLogger };
```

- [ ] **Step 6: Create config loading**

Create `src/wechat-assistant/config.js` with:

```js
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

function loadConfig(rootDir = process.cwd()) {
  return {
    rootDir,
    tasksDir: path.join(rootDir, 'tasks'),
    draftsDir: path.join(rootDir, 'drafts'),
    assetsDir: path.join(rootDir, 'content-assets'),
    logsDir: path.join(rootDir, 'publish-logs'),
    contentConfigFile: path.join(rootDir, 'config', 'wechat-assistant.content-lines.json'),
    complianceRulesFile: path.join(rootDir, 'config', 'wechat-assistant.compliance-rules.json'),
    llm: {
      baseUrl: process.env.LLM_API_BASE_URL,
      apiKey: process.env.LLM_API_KEY,
      model: process.env.LLM_MODEL
    },
    wechat: {
      appId: process.env.WECHAT_APP_ID,
      appSecret: process.env.WECHAT_APP_SECRET,
      defaultAuthor: process.env.WECHAT_DEFAULT_AUTHOR || '公众号助手',
      tokenCacheFile: path.join(rootDir, process.env.WECHAT_TOKEN_CACHE_FILE || '.cache/wechat-access-token.json'),
      autoPushDraft: process.env.WECHAT_AUTO_PUSH_DRAFT === 'true'
    }
  };
}

module.exports = { loadConfig };
```

- [ ] **Step 7: Create the CLI entry stub**

Create `src/wechat-assistant/index.js` with:

```js
const { loadConfig } = require('./config');
const { createLogger } = require('./shared/logger');

async function main() {
  const config = loadConfig();
  const logger = createLogger(config.logsDir);
  await logger.info('wechat assistant bootstrap', { rootDir: config.rootDir });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

- [ ] **Step 8: Smoke-test the bootstrap**

Run: `node src/wechat-assistant/index.js`
Expected: one JSON log line prints with message `wechat assistant bootstrap` and a dated log file appears in `publish-logs/`.

### Task 2: Create the asset import pipeline for existing `.docx` content

**Files:**
- Create: `src/wechat-assistant/assets/docx-reader.js`
- Create: `src/wechat-assistant/assets/asset-normalizer.js`
- Create: `src/wechat-assistant/assets/asset-repository.js`
- Create: `tests/wechat-assistant/asset-normalizer.test.js`

- [ ] **Step 1: Write the failing asset normalization test**

Create `tests/wechat-assistant/asset-normalizer.test.js` with:

```js
const test = require('node:test');
const assert = require('assert/strict');
const { normalizeAsset } = require('../../src/wechat-assistant/assets/asset-normalizer');

test('normalizeAsset extracts title, tags, and snippets', () => {
  const asset = normalizeAsset({
    sourceFile: '脊柱外科公众号首批图文正文成稿.docx',
    text: '脊柱手术后多久能下床\n\n术后早期下床的关键不是越晚越安全，而是按术式和医生要求逐步活动。\n\n复诊时要带影像资料。'
  });

  assert.equal(asset.title, '脊柱手术后多久能下床');
  assert.equal(asset.articleType, 'patient-education');
  assert.deepEqual(asset.tags.includes('复诊'), true);
  assert.equal(asset.reusableSnippets.length, 2);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test tests/wechat-assistant/asset-normalizer.test.js`
Expected: FAIL because `../../src/wechat-assistant/assets/asset-normalizer` does not exist.

- [ ] **Step 3: Implement `.docx` text extraction**

Create `src/wechat-assistant/assets/docx-reader.js` with:

```js
const AdmZip = require('adm-zip');
const { XMLParser } = require('fast-xml-parser');

function readDocxText(filePath) {
  const zip = new AdmZip(filePath);
  const xml = zip.readAsText('word/document.xml');
  const parser = new XMLParser({ ignoreAttributes: false });
  const doc = parser.parse(xml);
  const paragraphs = doc['w:document']['w:body']['w:p'] || [];

  return [].concat(paragraphs).map(extractParagraph).filter(Boolean).join('\n\n');
}

function extractParagraph(node) {
  const runs = node['w:r'] || [];
  return [].concat(runs).map((run) => run['w:t']).filter(Boolean).join('').trim();
}

module.exports = { readDocxText };
```

- [ ] **Step 4: Implement asset normalization**

Create `src/wechat-assistant/assets/asset-normalizer.js` with:

```js
function normalizeAsset({ sourceFile, text }) {
  const blocks = text.split(/\n{2,}/).map((item) => item.trim()).filter(Boolean);
  const title = blocks[0] || sourceFile.replace(/\.docx$/i, '');
  const bodyBlocks = blocks.slice(1);
  const joined = bodyBlocks.join('\n');

  return {
    id: sourceFile.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-|-$/g, ''),
    title,
    sourceFile,
    articleType: inferArticleType(sourceFile, joined),
    tags: inferTags(joined),
    diseaseTags: inferDiseaseTags(joined),
    reusableSnippets: bodyBlocks.slice(0, 5),
    riskNotes: inferRiskNotes(joined)
  };
}

function inferArticleType(sourceFile, text) {
  if (/医生|品牌|自媒体/.test(sourceFile + text)) return 'doctor-brand';
  return 'patient-education';
}

function inferTags(text) {
  return ['复诊', '术后康复', '检查'].filter((tag) => text.includes(tag));
}

function inferDiseaseTags(text) {
  return ['腰椎间盘突出', '颈椎病', '椎管狭窄'].filter((tag) => text.includes(tag));
}

function inferRiskNotes(text) {
  return /根治|包治/.test(text) ? ['contains-high-risk-claim'] : [];
}

module.exports = { normalizeAsset };
```

- [ ] **Step 5: Implement asset repository persistence**

Create `src/wechat-assistant/assets/asset-repository.js` with:

```js
const path = require('path');
const fs = require('fs/promises');
const { ensureDir, writeJson, readJson } = require('../shared/file-utils');

async function saveAsset(assetsDir, asset) {
  await ensureDir(assetsDir);
  await writeJson(path.join(assetsDir, `${asset.id}.json`), asset);
}

async function loadAssets(assetsDir) {
  await ensureDir(assetsDir);
  const files = await fs.readdir(assetsDir);
  const jsonFiles = files.filter((file) => file.endsWith('.json'));
  const items = await Promise.all(jsonFiles.map((file) => readJson(path.join(assetsDir, file))));
  return items.filter(Boolean);
}

module.exports = { saveAsset, loadAssets };
```

- [ ] **Step 6: Re-run the normalization test**

Run: `node --test tests/wechat-assistant/asset-normalizer.test.js`
Expected: PASS.

### Task 3: Build task modeling and task storage

**Files:**
- Create: `src/wechat-assistant/tasks/task-schema.js`
- Create: `src/wechat-assistant/tasks/task-store.js`
- Create: `tests/wechat-assistant/task-schema.test.js`

- [ ] **Step 1: Write the failing task schema test**

Create `tests/wechat-assistant/task-schema.test.js` with:

```js
const test = require('node:test');
const assert = require('assert/strict');
const { createTask } = require('../../src/wechat-assistant/tasks/task-schema');

test('createTask builds a doctor-brand task with defaults', () => {
  const task = createTask({
    topic: '清明后门诊量增加，讲老年骨折误区',
    contentLine: 'doctor-brand',
    sourceMode: 'hybrid'
  });

  assert.equal(task.contentLine, 'doctor-brand');
  assert.equal(task.status, 'pending');
  assert.equal(task.autoPushToWechatDraft, false);
  assert.equal(task.reviewMode, 'outline-first');
});
```

- [ ] **Step 2: Run the task schema test and confirm it fails**

Run: `node --test tests/wechat-assistant/task-schema.test.js`
Expected: FAIL because `task-schema.js` does not exist.

- [ ] **Step 3: Implement task construction and validation**

Create `src/wechat-assistant/tasks/task-schema.js` with:

```js
function createTask(input) {
  if (!input.topic) throw new Error('topic is required');
  if (!['patient-education', 'doctor-brand'].includes(input.contentLine)) {
    throw new Error('contentLine must be patient-education or doctor-brand');
  }
  if (!['asset', 'hot', 'hybrid'].includes(input.sourceMode)) {
    throw new Error('sourceMode must be asset, hot, or hybrid');
  }

  return {
    id: `task-${Date.now()}`,
    topic: input.topic,
    contentLine: input.contentLine,
    sourceMode: input.sourceMode,
    audience: input.audience || defaultAudience(input.contentLine),
    goal: input.goal || 'push-to-wechat-draft',
    style: input.style || defaultStyle(input.contentLine),
    wordCountRange: input.wordCountRange || '1200-1800',
    reviewMode: input.reviewMode || 'outline-first',
    autoPushToWechatDraft: Boolean(input.autoPushToWechatDraft),
    status: 'pending',
    createdAt: new Date().toISOString()
  };
}

function defaultAudience(contentLine) {
  return contentLine === 'doctor-brand' ? '潜在患者及家属' : '围手术期患者与家属';
}

function defaultStyle(contentLine) {
  return contentLine === 'doctor-brand' ? 'professional-warm' : 'clear-reassuring';
}

module.exports = { createTask };
```

- [ ] **Step 4: Implement task storage**

Create `src/wechat-assistant/tasks/task-store.js` with:

```js
const path = require('path');
const { writeJson, readJson, ensureDir } = require('../shared/file-utils');

async function saveTask(tasksDir, task) {
  await ensureDir(tasksDir);
  await writeJson(path.join(tasksDir, `${task.id}.json`), task);
}

async function loadTask(tasksDir, taskId) {
  return readJson(path.join(tasksDir, `${taskId}.json`));
}

module.exports = { saveTask, loadTask };
```

- [ ] **Step 5: Re-run the task schema test**

Run: `node --test tests/wechat-assistant/task-schema.test.js`
Expected: PASS.

### Task 4: Build prompt templates and the article generation pipeline

**Files:**
- Create: `src/wechat-assistant/llm/prompt-templates.js`
- Create: `src/wechat-assistant/llm/llm-client.js`
- Create: `src/wechat-assistant/pipeline/generate-article.js`

- [ ] **Step 1: Create content-line prompt templates**

Create `src/wechat-assistant/llm/prompt-templates.js` with:

```js
function buildOutlinePrompt(task, assets) {
  return [
    `你是微信公众号爆文策划助手。`,
    `内容线：${task.contentLine}`,
    `主题：${task.topic}`,
    `目标读者：${task.audience}`,
    `风格：${task.style}`,
    `参考资料：${assets.map((asset) => asset.title).join(' | ') || '无'}`,
    `请输出 JSON，字段必须包含 titleOptions、recommendedTitle、outline、hook、corePoints、cta。`
  ].join('\n');
}

function buildDraftPrompt(task, outlineResult, assets) {
  return [
    `你是微信公众号写作助手。`,
    `内容线：${task.contentLine}`,
    `推荐标题：${outlineResult.recommendedTitle}`,
    `提纲：${JSON.stringify(outlineResult.outline)}`,
    `参考片段：${assets.flatMap((asset) => asset.reusableSnippets).slice(0, 8).join('\n')}`,
    `请输出 JSON，字段必须包含 summary、bodyMarkdown、coverSubtitle。`
  ].join('\n');
}

module.exports = { buildOutlinePrompt, buildDraftPrompt };
```

- [ ] **Step 2: Add a minimal LLM client**

Create `src/wechat-assistant/llm/llm-client.js` with:

```js
async function invokeJson(config, prompt, fetchImpl = fetch) {
  const response = await fetchImpl(`${config.baseUrl}/responses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      input: prompt
    })
  });

  if (!response.ok) {
    throw new Error(`llm request failed: ${response.status}`);
  }

  const payload = await response.json();
  return JSON.parse(payload.output_text);
}

module.exports = { invokeJson };
```

- [ ] **Step 3: Implement article generation orchestration**

Create `src/wechat-assistant/pipeline/generate-article.js` with:

```js
const { buildOutlinePrompt, buildDraftPrompt } = require('../llm/prompt-templates');
const { invokeJson } = require('../llm/llm-client');

async function generateArticle({ task, assets, llmConfig, fetchImpl }) {
  const outlineResult = await invokeJson(llmConfig, buildOutlinePrompt(task, assets), fetchImpl);
  const draftResult = await invokeJson(llmConfig, buildDraftPrompt(task, outlineResult, assets), fetchImpl);

  return {
    taskId: task.id,
    version: 1,
    titleOptions: outlineResult.titleOptions,
    recommendedTitle: outlineResult.recommendedTitle,
    outline: outlineResult.outline,
    hook: outlineResult.hook,
    corePoints: outlineResult.corePoints,
    cta: outlineResult.cta,
    summary: draftResult.summary,
    coverSubtitle: draftResult.coverSubtitle,
    bodyMarkdown: draftResult.bodyMarkdown
  };
}

module.exports = { generateArticle };
```

- [ ] **Step 4: Smoke-test prompt generation locally**

Run: `node -e "const { buildOutlinePrompt } = require('./src/wechat-assistant/llm/prompt-templates'); console.log(buildOutlinePrompt({ contentLine:'patient-education', topic:'腰椎术后多久能下床', audience:'患者与家属', style:'clear-reassuring' }, []));"`
Expected: terminal prints a multiline Chinese prompt containing `titleOptions` and `recommendedTitle` requirements.

### Task 5: Add compliance rules and blocking review logic

**Files:**
- Create: `config/wechat-assistant.compliance-rules.json`
- Create: `src/wechat-assistant/pipeline/compliance-check.js`
- Create: `tests/wechat-assistant/compliance-check.test.js`

- [ ] **Step 1: Write the failing compliance test**

Create `tests/wechat-assistant/compliance-check.test.js` with:

```js
const test = require('node:test');
const assert = require('assert/strict');
const { runComplianceCheck } = require('../../src/wechat-assistant/pipeline/compliance-check');

test('runComplianceCheck blocks absolute cure claims', () => {
  const result = runComplianceCheck(
    { bodyMarkdown: '这个手术可以彻底根治所有腰突问题。' },
    [
      { id: 'absolute-cure', pattern: '彻底根治', severity: 'high', message: '禁止绝对化疗效表述' }
    ]
  );

  assert.equal(result.passed, false);
  assert.equal(result.issues[0].id, 'absolute-cure');
});
```

- [ ] **Step 2: Run the compliance test and confirm it fails**

Run: `node --test tests/wechat-assistant/compliance-check.test.js`
Expected: FAIL because `compliance-check.js` does not exist.

- [ ] **Step 3: Add the compliance rule file**

Create `config/wechat-assistant.compliance-rules.json` with:

```json
[
  {
    "id": "absolute-cure",
    "pattern": "彻底根治|包治|百分之百治好",
    "severity": "high",
    "message": "禁止绝对化疗效表述"
  },
  {
    "id": "fear-marketing",
    "pattern": "再不治就会瘫痪|不做就一定恶化",
    "severity": "high",
    "message": "禁止恐惧营销"
  },
  {
    "id": "hard-sell",
    "pattern": "立刻加我微信|马上私信预约",
    "severity": "medium",
    "message": "导流话术需要人工确认"
  }
]
```

- [ ] **Step 4: Implement compliance checking**

Create `src/wechat-assistant/pipeline/compliance-check.js` with:

```js
function runComplianceCheck(draft, rules) {
  const issues = [];
  const text = draft.bodyMarkdown || '';

  for (const rule of rules) {
    const regex = new RegExp(rule.pattern, 'g');
    const matches = text.match(regex);
    if (!matches) continue;

    issues.push({
      id: rule.id,
      severity: rule.severity,
      message: rule.message,
      matchedText: matches[0]
    });
  }

  return {
    passed: issues.every((issue) => issue.severity !== 'high'),
    issues
  };
}

module.exports = { runComplianceCheck };
```

- [ ] **Step 5: Re-run the compliance test**

Run: `node --test tests/wechat-assistant/compliance-check.test.js`
Expected: PASS.

### Task 6: Convert generated markdown into WeChat-ready HTML

**Files:**
- Create: `src/wechat-assistant/pipeline/html-renderer.js`
- Create: `tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Write the failing HTML renderer test**

Create `tests/wechat-assistant/html-renderer.test.js` with:

```js
const test = require('node:test');
const assert = require('assert/strict');
const { renderWechatHtml } = require('../../src/wechat-assistant/pipeline/html-renderer');

test('renderWechatHtml converts headings and paragraphs', () => {
  const html = renderWechatHtml('# 标题\n\n第一段。\n\n## 小节\n\n第二段。');

  assert.match(html, /<h1>标题<\/h1>/);
  assert.match(html, /<p>第一段。<\/p>/);
  assert.match(html, /<h2>小节<\/h2>/);
});
```

- [ ] **Step 2: Run the HTML renderer test and confirm it fails**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: FAIL because `html-renderer.js` does not exist.

- [ ] **Step 3: Implement the minimal renderer**

Create `src/wechat-assistant/pipeline/html-renderer.js` with:

```js
function renderWechatHtml(markdown) {
  return markdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith('## ')) return `<h2>${escapeHtml(block.slice(3))}</h2>`;
      if (block.startsWith('# ')) return `<h1>${escapeHtml(block.slice(2))}</h1>`;
      return `<p>${escapeHtml(block)}</p>`;
    })
    .join('\n');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

module.exports = { renderWechatHtml };
```

- [ ] **Step 4: Re-run the HTML renderer test**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: PASS.

### Task 7: Add WeChat access-token caching and draft creation

**Files:**
- Create: `src/wechat-assistant/wechat/token-cache.js`
- Create: `src/wechat-assistant/wechat/wechat-draft-api.js`
- Create: `tests/wechat-assistant/wechat-draft-api.test.js`

- [ ] **Step 1: Write the failing draft API test**

Create `tests/wechat-assistant/wechat-draft-api.test.js` with:

```js
const test = require('node:test');
const assert = require('assert/strict');
const { createWechatDraft } = require('../../src/wechat-assistant/wechat/wechat-draft-api');

test('createWechatDraft posts article payload and returns media id', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({ media_id: 'draft-123' })
    };
  };

  const result = await createWechatDraft({
    accessToken: 'token-abc',
    title: '测试标题',
    author: '公众号助手',
    digest: '摘要',
    content: '<h1>标题</h1>'
  }, fetchImpl);

  assert.equal(result.mediaId, 'draft-123');
  assert.match(calls[0].url, /draft\/add/);
});
```

- [ ] **Step 2: Run the draft API test and confirm it fails**

Run: `node --test tests/wechat-assistant/wechat-draft-api.test.js`
Expected: FAIL because `wechat-draft-api.js` does not exist.

- [ ] **Step 3: Implement token cache helpers**

Create `src/wechat-assistant/wechat/token-cache.js` with:

```js
const { readJson, writeJson } = require('../shared/file-utils');

async function readTokenCache(filePath) {
  return readJson(filePath);
}

async function writeTokenCache(filePath, tokenPayload) {
  await writeJson(filePath, tokenPayload);
}

function isTokenValid(cache) {
  return Boolean(cache && cache.access_token && cache.expires_at && Date.now() < cache.expires_at);
}

module.exports = { readTokenCache, writeTokenCache, isTokenValid };
```

- [ ] **Step 4: Implement WeChat draft creation**

Create `src/wechat-assistant/wechat/wechat-draft-api.js` with:

```js
async function createWechatDraft(input, fetchImpl = fetch) {
  const response = await fetchImpl(
    `https://api.weixin.qq.com/cgi-bin/draft/add?access_token=${input.accessToken}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        articles: [
          {
            title: input.title,
            author: input.author,
            digest: input.digest,
            content: input.content,
            need_open_comment: 0,
            only_fans_can_comment: 0
          }
        ]
      })
    }
  );

  if (!response.ok) {
    throw new Error(`wechat draft api failed: ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errcode) {
    throw new Error(`wechat draft api error: ${payload.errcode}`);
  }

  return { mediaId: payload.media_id };
}

module.exports = { createWechatDraft };
```

- [ ] **Step 5: Add access-token fetching with cache support**

Append this export to `src/wechat-assistant/wechat/wechat-draft-api.js`:

```js
const { readTokenCache, writeTokenCache, isTokenValid } = require('./token-cache');

async function getWechatAccessToken(config, fetchImpl = fetch) {
  const cached = await readTokenCache(config.tokenCacheFile);
  if (isTokenValid(cached)) {
    return cached.access_token;
  }

  const response = await fetchImpl(
    `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${config.appId}&secret=${config.appSecret}`
  );

  if (!response.ok) {
    throw new Error(`wechat token api failed: ${response.status}`);
  }

  const payload = await response.json();
  if (!payload.access_token) {
    throw new Error(`wechat token api error: ${payload.errcode || 'missing_access_token'}`);
  }

  await writeTokenCache(config.tokenCacheFile, {
    access_token: payload.access_token,
    expires_at: Date.now() + (payload.expires_in - 300) * 1000
  });

  return payload.access_token;
}

module.exports = { createWechatDraft, getWechatAccessToken };
```

- [ ] **Step 6: Re-run the draft API test**

Run: `node --test tests/wechat-assistant/wechat-draft-api.test.js`
Expected: PASS.

### Task 8: Wire the end-to-end task runner and CLI command

**Files:**
- Create: `src/wechat-assistant/pipeline/run-task.js`
- Modify: `src/wechat-assistant/index.js`
- Create: `config/wechat-assistant.content-lines.json`
- Create: `tasks/.gitkeep`
- Create: `drafts/.gitkeep`
- Create: `content-assets/.gitkeep`
- Create: `publish-logs/.gitkeep`

- [ ] **Step 1: Add content-line config**

Create `config/wechat-assistant.content-lines.json` with:

```json
{
  "patient-education": {
    "label": "患者科普",
    "headlineStyle": "痛点开头，明确结论，减少恐慌",
    "cta": "提醒患者按医生要求复诊或检查"
  },
  "doctor-brand": {
    "label": "医生品牌",
    "headlineStyle": "观点切入，体现临床经验和判断",
    "cta": "建立专业信任，不做硬性销售"
  }
}
```

- [ ] **Step 2: Create the task runner**

Create `src/wechat-assistant/pipeline/run-task.js` with:

```js
const path = require('path');
const fs = require('fs/promises');
const { generateArticle } = require('./generate-article');
const { runComplianceCheck } = require('./compliance-check');
const { renderWechatHtml } = require('./html-renderer');
const { saveTask } = require('../tasks/task-store');
const { writeJson, readJson } = require('../shared/file-utils');
const { createWechatDraft, getWechatAccessToken } = require('../wechat/wechat-draft-api');

async function runTask({ config, task, assets, logger, fetchImpl = fetch }) {
  await saveTask(config.tasksDir, task);
  const draft = await generateArticle({ task, assets, llmConfig: config.llm, fetchImpl });
  const rules = await readJson(config.complianceRulesFile, []);
  const compliance = runComplianceCheck(draft, rules);

  if (!compliance.passed) {
    await logger.warn('compliance blocked draft', { taskId: task.id, issues: compliance.issues });
    await writeJson(path.join(config.draftsDir, `${task.id}.json`), { ...draft, complianceReport: compliance, status: 'blocked' });
    return { status: 'blocked', draft, compliance };
  }

  const html = renderWechatHtml(draft.bodyMarkdown);
  const savedDraft = { ...draft, bodyHtml: html, complianceReport: compliance, status: 'approved' };
  await writeJson(path.join(config.draftsDir, `${task.id}.json`), savedDraft);

  if (!task.autoPushToWechatDraft) {
    await logger.info('draft approved without push', { taskId: task.id });
    return { status: 'approved', draft: savedDraft, compliance };
  }

  const accessToken = await getWechatAccessToken(config.wechat, fetchImpl);
  const pushResult = await createWechatDraft({
    accessToken,
    title: draft.recommendedTitle,
    author: config.wechat.defaultAuthor,
    digest: draft.summary,
    content: html
  }, fetchImpl);

  await logger.info('draft pushed to wechat', { taskId: task.id, mediaId: pushResult.mediaId });
  return { status: 'pushed', draft: savedDraft, compliance, pushResult };
}

module.exports = { runTask };
```

- [ ] **Step 3: Update the CLI to accept a task payload file**

Replace `src/wechat-assistant/index.js` with:

```js
const fs = require('fs/promises');
const { loadConfig } = require('./config');
const { createLogger } = require('./shared/logger');
const { createTask } = require('./tasks/task-schema');
const { loadAssets } = require('./assets/asset-repository');
const { runTask } = require('./pipeline/run-task');

async function main() {
  const config = loadConfig();
  const logger = createLogger(config.logsDir);
  const taskFile = process.argv[2];

  if (!taskFile) {
    throw new Error('usage: node src/wechat-assistant/index.js <task-json-file>');
  }

  const rawTask = JSON.parse(await fs.readFile(taskFile, 'utf8'));
  const task = createTask(rawTask);
  const assets = await loadAssets(config.assetsDir);
  const result = await runTask({ config, task, assets, logger });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

- [ ] **Step 4: Add directory placeholders**

Run: `mkdir -p tasks drafts content-assets publish-logs && touch tasks/.gitkeep drafts/.gitkeep content-assets/.gitkeep publish-logs/.gitkeep`
Expected: all four directories exist.

- [ ] **Step 5: Smoke-test CLI argument validation**

Run: `node src/wechat-assistant/index.js`
Expected: process exits non-zero with `usage: node src/wechat-assistant/index.js <task-json-file>`.

### Task 9: Run the full test suite and a local MVP dry run

**Files:**
- Reference: `tests/wechat-assistant/asset-normalizer.test.js`
- Reference: `tests/wechat-assistant/task-schema.test.js`
- Reference: `tests/wechat-assistant/compliance-check.test.js`
- Reference: `tests/wechat-assistant/html-renderer.test.js`
- Reference: `tests/wechat-assistant/wechat-draft-api.test.js`

- [ ] **Step 1: Run the full unit test suite**

Run: `npm test`
Expected: all tests pass with Node test runner summary showing 5 passing test files.

- [ ] **Step 2: Create a dry-run task file**

Create `tasks/demo-task.json` with:

```json
{
  "topic": "腰椎间盘突出术后多久能下地",
  "contentLine": "patient-education",
  "sourceMode": "hybrid",
  "autoPushToWechatDraft": false
}
```

- [ ] **Step 3: Execute the CLI in dry-run mode**

Run: `node src/wechat-assistant/index.js tasks/demo-task.json`
Expected: command prints JSON with `status` equal to `approved` or `blocked`, and `drafts/` contains a new task artifact.

- [ ] **Step 4: Review generated outputs manually**

Check that:

- `tasks/` contains the normalized task JSON
- `drafts/` contains the generated article JSON
- `publish-logs/` contains a log file with bootstrap and task events
- no network push occurs because `autoPushToWechatDraft` is `false`

Expected: MVP can run locally end-to-end without touching the real公众号草稿接口。

## Self-review checklist

- Spec coverage: 资料导入、双轨任务建模、生成、合规、HTML 渲染、草稿推送、日志和目录结构均已有对应任务
- Placeholder scan: 已去除 `TODO`、`TBD`、临时 token 占位和“后续再说”式步骤
- Type consistency: `task.contentLine`、`autoPushToWechatDraft`、`recommendedTitle`、`bodyMarkdown`、`bodyHtml`、`complianceReport` 在各任务中命名保持一致

## Implementation notes

- 当前工作区不是 git 仓库，执行时无法按标准做提交检查；如果后续需要提交记录，先在工作区初始化 git 或迁移到现有仓库中再执行。
