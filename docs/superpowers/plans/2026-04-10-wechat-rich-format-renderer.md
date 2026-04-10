# WeChat Rich Format Renderer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a modular WeChat article renderer that turns Markdown-style article bodies into richer, WeChat-safe HTML with headings, lists, dividers, quotes, tip boxes, warning boxes, CTA boxes, and light theme variation.

**Architecture:** Keep `renderWechatHtml()` as the public entrypoint but split its internals into focused parsing and rendering modules. First parse Markdown into a small block model, then apply rule-based block classification, then render with WeChat-safe inline styles using a theme config selected from content-line context.

**Tech Stack:** Node.js, built-in `node:test`, `assert/strict`, inline HTML rendering, existing `src/wechat-assistant` pipeline modules

---

## File structure

### Existing files to reference

- `src/wechat-assistant/pipeline/html-renderer.js` - current minimal renderer entrypoint
- `src/wechat-assistant/pipeline/run-task.js` - current renderer call site
- `tests/wechat-assistant/html-renderer.test.js` - current renderer tests
- `docs/superpowers/specs/2026-04-10-wechat-rich-format-renderer-design.md` - approved design

### Files to create

- `src/wechat-assistant/pipeline/wechat-block-parser.js` - parse Markdown-like text into semantic blocks
- `src/wechat-assistant/pipeline/wechat-block-rules.js` - detect tip, warning, and CTA block upgrades
- `src/wechat-assistant/pipeline/wechat-theme.js` - theme config for patient-education and doctor-brand render styles
- `src/wechat-assistant/pipeline/wechat-block-renderer.js` - render semantic blocks to inline-styled WeChat HTML

### Files to modify

- `src/wechat-assistant/pipeline/html-renderer.js` - turn into orchestration entrypoint with theme-aware rendering
- `src/wechat-assistant/pipeline/generate-article.js` - optionally pass content line metadata through existing draft shape if needed by tests only; avoid broad changes
- `src/wechat-assistant/pipeline/run-task.js` - pass content-line context into renderer
- `tests/wechat-assistant/html-renderer.test.js` - expand renderer tests for richer blocks and themes

### Directory responsibilities

- `wechat-block-parser.js` owns syntax-to-block conversion only
- `wechat-block-rules.js` owns text-triggered block upgrades only
- `wechat-theme.js` owns inline style tokens only
- `wechat-block-renderer.js` owns block-to-HTML conversion only
- `html-renderer.js` owns orchestration and public compatibility only

---

### Task 1: Build the semantic block parser

**Files:**
- Create: `src/wechat-assistant/pipeline/wechat-block-parser.js`
- Modify: `tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Write the failing parser-driven renderer test**

Append this test to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml parses h3, unordered lists, ordered lists, quotes, and dividers', () => {
  const html = renderWechatHtml(
    '# 主标题\n\n## 二级标题\n\n### 三级标题\n\n- 第一项\n- 第二项\n\n1. 第一步\n2. 第二步\n\n> 医生提醒：先坐起再站立。\n\n---\n\n结尾段落。'
  );

  assert.match(html, /<h1[^>]*>主标题<\/h1>/);
  assert.match(html, /<h2[^>]*>二级标题<\/h2>/);
  assert.match(html, /<h3[^>]*>三级标题<\/h3>/);
  assert.match(html, /<ul[^>]*>[\s\S]*<li[^>]*>第一项<\/li>[\s\S]*<li[^>]*>第二项<\/li>[\s\S]*<\/ul>/);
  assert.match(html, /<ol[^>]*>[\s\S]*<li[^>]*>第一步<\/li>[\s\S]*<li[^>]*>第二步<\/li>[\s\S]*<\/ol>/);
  assert.match(html, /<blockquote[^>]*>医生提醒：先坐起再站立。<\/blockquote>/);
  assert.match(html, /<hr[^>]*\/>/);
  assert.match(html, /<p[^>]*>结尾段落。<\/p>/);
});
```

- [ ] **Step 2: Run the renderer test and confirm it fails**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: FAIL because the current renderer does not emit `h3`, `ul`, `ol`, `blockquote`, or `hr`.

- [ ] **Step 3: Create the block parser**

Create `src/wechat-assistant/pipeline/wechat-block-parser.js` with:

```js
function parseWechatBlocks(markdown) {
  const source = typeof markdown === 'string' ? markdown.replace(/\r\n/g, '\n') : '';
  const lines = source.split('\n');
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    if (trimmed === '---') {
      blocks.push({ type: 'divider' });
      index += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', text: trimmed.slice(4).trim() });
      index += 1;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', text: trimmed.slice(3).trim() });
      index += 1;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h1', text: trimmed.slice(2).trim() });
      index += 1;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      blocks.push({ type: 'blockquote', text: trimmed.slice(2).trim() });
      index += 1;
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s+/, ''));
        index += 1;
      }
      blocks.push({ type: 'unorderedList', items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+\.\s+/, ''));
        index += 1;
      }
      blocks.push({ type: 'orderedList', items });
      continue;
    }

    const paragraphLines = [];
    while (index < lines.length) {
      const candidate = lines[index].trimEnd();
      const candidateTrimmed = candidate.trim();
      if (
        !candidateTrimmed ||
        candidateTrimmed === '---' ||
        candidateTrimmed.startsWith('# ') ||
        candidateTrimmed.startsWith('## ') ||
        candidateTrimmed.startsWith('### ') ||
        candidateTrimmed.startsWith('> ') ||
        /^[-*]\s+/.test(candidateTrimmed) ||
        /^\d+\.\s+/.test(candidateTrimmed)
      ) {
        break;
      }
      paragraphLines.push(candidateTrimmed);
      index += 1;
    }
    blocks.push({ type: 'paragraph', text: paragraphLines.join('\n') });
  }

  return blocks;
}

module.exports = { parseWechatBlocks };
```

- [ ] **Step 4: Run the test to confirm it still fails in the expected way**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: FAIL because `html-renderer.js` does not yet use `parseWechatBlocks()`.

### Task 2: Render semantic blocks with WeChat-safe inline HTML

**Files:**
- Create: `src/wechat-assistant/pipeline/wechat-block-renderer.js`
- Modify: `src/wechat-assistant/pipeline/html-renderer.js`
- Test: `tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Create the failing styling-oriented test**

Append this test to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml applies inline styles to headings, paragraphs, lists, and divider blocks', () => {
  const html = renderWechatHtml('## 小节\n\n正文段落。\n\n- 项目一\n- 项目二\n\n---');

  assert.match(html, /<h2 style="[^"]+">小节<\/h2>/);
  assert.match(html, /<p style="[^"]+">正文段落。<\/p>/);
  assert.match(html, /<ul style="[^"]+">/);
  assert.match(html, /<li style="[^"]+">项目一<\/li>/);
  assert.match(html, /<hr style="[^"]+"\/>/);
});
```

- [ ] **Step 2: Run the renderer test and confirm it fails**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: FAIL because the current renderer does not emit inline styles for those semantic blocks.

- [ ] **Step 3: Create the block renderer**

Create `src/wechat-assistant/pipeline/wechat-block-renderer.js` with:

```js
const { escapeHtml } = require('./html-renderer');

function renderWechatBlocks(blocks, theme) {
  return blocks.map((block) => renderBlock(block, theme)).join('\n');
}

function renderBlock(block, theme) {
  switch (block.type) {
    case 'h1':
      return `<h1 style="${theme.h1}">${escapeHtml(block.text)}</h1>`;
    case 'h2':
      return `<h2 style="${theme.h2}">${escapeHtml(block.text)}</h2>`;
    case 'h3':
      return `<h3 style="${theme.h3}">${escapeHtml(block.text)}</h3>`;
    case 'paragraph':
      return `<p style="${theme.paragraph}">${escapeHtml(block.text)}</p>`;
    case 'unorderedList':
      return `<ul style="${theme.ul}">${block.items.map((item) => `<li style="${theme.li}">${escapeHtml(item)}</li>`).join('')}</ul>`;
    case 'orderedList':
      return `<ol style="${theme.ol}">${block.items.map((item) => `<li style="${theme.li}">${escapeHtml(item)}</li>`).join('')}</ol>`;
    case 'blockquote':
      return `<blockquote style="${theme.blockquote}">${escapeHtml(block.text)}</blockquote>`;
    case 'divider':
      return `<hr style="${theme.divider}"/>`;
    default:
      return `<p style="${theme.paragraph}">${escapeHtml(block.text || '')}</p>`;
  }
}

module.exports = { renderWechatBlocks };
```

- [ ] **Step 4: Refactor `html-renderer.js` into an orchestrator**

Replace `src/wechat-assistant/pipeline/html-renderer.js` with:

```js
const { parseWechatBlocks } = require('./wechat-block-parser');
const { renderWechatBlocks } = require('./wechat-block-renderer');

const DEFAULT_THEME = {
  h1: 'font-size: 26px; line-height: 1.4; font-weight: 700; color: #1f2a37; margin: 0 0 20px;',
  h2: 'font-size: 21px; line-height: 1.5; font-weight: 700; color: #1f2a37; margin: 28px 0 14px; padding-left: 10px; border-left: 4px solid #1d6fdc;',
  h3: 'font-size: 18px; line-height: 1.5; font-weight: 700; color: #1f2a37; margin: 22px 0 10px;',
  paragraph: 'font-size: 16px; line-height: 1.85; color: #2b2b2b; margin: 0 0 16px;',
  ul: 'margin: 0 0 16px 0; padding-left: 1.4em;',
  ol: 'margin: 0 0 16px 0; padding-left: 1.4em;',
  li: 'font-size: 16px; line-height: 1.85; color: #2b2b2b; margin: 0 0 8px;',
  blockquote: 'margin: 0 0 16px; padding: 12px 14px; background: #f5f8ff; border-left: 4px solid #7aa8f5; color: #29405c; font-size: 15px; line-height: 1.8;',
  divider: 'border: 0; border-top: 1px solid #d9e2f2; margin: 24px 0;'
};

function renderWechatHtml(markdown, options = {}) {
  const blocks = parseWechatBlocks(markdown);
  const theme = options.theme || DEFAULT_THEME;
  return renderWechatBlocks(blocks, theme);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

module.exports = {
  DEFAULT_THEME,
  escapeHtml,
  renderWechatHtml,
};
```

- [ ] **Step 5: Run the renderer tests**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: PASS for heading/list/divider/blockquote/style coverage.

### Task 3: Add rule-based tip, warning, and CTA block upgrades

**Files:**
- Create: `src/wechat-assistant/pipeline/wechat-block-rules.js`
- Modify: `src/wechat-assistant/pipeline/html-renderer.js`
- Modify: `src/wechat-assistant/pipeline/wechat-block-renderer.js`
- Test: `tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Write the failing rule-upgrade test**

Append this test to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml upgrades special paragraphs into tip, warning, and cta blocks', () => {
  const html = renderWechatHtml(
    '温馨提示：术后起身前先坐1分钟。\n\n注意：如果腿麻明显加重，要及时联系医生。\n\n正文说明。\n\n建议收藏这篇文章，复诊前再看一遍。'
  );

  assert.match(html, /data-block="tipBox"/);
  assert.match(html, /data-block="warningBox"/);
  assert.match(html, /data-block="ctaBox"/);
  assert.match(html, /正文说明。/);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: FAIL because no rule-driven block upgrades exist yet.

- [ ] **Step 3: Create the rule upgrade module**

Create `src/wechat-assistant/pipeline/wechat-block-rules.js` with:

```js
function applyWechatBlockRules(blocks) {
  return blocks.map((block, index) => upgradeBlock(block, index, blocks.length));
}

function upgradeBlock(block, index, total) {
  if (block.type !== 'paragraph' || typeof block.text !== 'string') {
    return block;
  }

  if (/^(注意：|警惕：|出现这些情况|如果有以下情况)/.test(block.text)) {
    return { type: 'warningBox', text: block.text };
  }

  if (/^(温馨提示：|提醒：|小建议：)/.test(block.text)) {
    return { type: 'tipBox', text: block.text };
  }

  const isTailBlock = index >= total - 2;
  if (isTailBlock && /(建议收藏|欢迎转发|建议提前问清|可以先收藏|把这篇文章收藏起来)/.test(block.text)) {
    return { type: 'ctaBox', text: block.text };
  }

  return block;
}

module.exports = { applyWechatBlockRules };
```

- [ ] **Step 4: Extend the block renderer for module-style blocks**

Update `src/wechat-assistant/pipeline/wechat-block-renderer.js` to add cases:

```js
    case 'tipBox':
      return `<section data-block="tipBox" style="${theme.tipBox}"><p style="${theme.tipBoxText}">${escapeHtml(block.text)}</p></section>`;
    case 'warningBox':
      return `<section data-block="warningBox" style="${theme.warningBox}"><p style="${theme.warningBoxText}">${escapeHtml(block.text)}</p></section>`;
    case 'ctaBox':
      return `<section data-block="ctaBox" style="${theme.ctaBox}"><p style="${theme.ctaBoxText}">${escapeHtml(block.text)}</p></section>`;
```

Also extend the default theme in `html-renderer.js` with:

```js
  tipBox: 'margin: 0 0 18px; padding: 14px 16px; background: #f3f8ff; border-radius: 10px; border-left: 4px solid #7aa8f5;',
  tipBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #29405c;',
  warningBox: 'margin: 0 0 18px; padding: 14px 16px; background: #fff7f0; border-radius: 10px; border-left: 4px solid #ea8a3a;',
  warningBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #6a3b12;',
  ctaBox: 'margin: 24px 0 0; padding: 16px 18px; background: #f5f7fa; border-radius: 12px; border: 1px solid #d9e2ec;',
  ctaBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #334155;'
```

- [ ] **Step 5: Apply rules before rendering**

Update `src/wechat-assistant/pipeline/html-renderer.js` to run:

```js
const { applyWechatBlockRules } = require('./wechat-block-rules');

function renderWechatHtml(markdown, options = {}) {
  const blocks = applyWechatBlockRules(parseWechatBlocks(markdown));
  const theme = options.theme || DEFAULT_THEME;
  return renderWechatBlocks(blocks, theme);
}
```

- [ ] **Step 6: Re-run renderer tests**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: PASS with tip/warning/cta block coverage.

### Task 4: Add patient-education and doctor-brand themes

**Files:**
- Create: `src/wechat-assistant/pipeline/wechat-theme.js`
- Modify: `src/wechat-assistant/pipeline/html-renderer.js`
- Modify: `src/wechat-assistant/pipeline/run-task.js`
- Test: `tests/wechat-assistant/html-renderer.test.js`
- Test: `tests/wechat-assistant/run-task.test.js`

- [ ] **Step 1: Write the failing theme-selection tests**

Append these tests:

```js
test('renderWechatHtml uses patient-education theme styles when requested', () => {
  const html = renderWechatHtml('## 章节', { contentLine: 'patient-education' });
  assert.match(html, /border-left: 4px solid #1d6fdc/);
});

test('renderWechatHtml uses doctor-brand theme styles when requested', () => {
  const html = renderWechatHtml('## 章节', { contentLine: 'doctor-brand' });
  assert.match(html, /border-left: 4px solid #0f766e/);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `node --test tests/wechat-assistant/html-renderer.test.js`
Expected: FAIL because renderer does not yet switch themes by content line.

- [ ] **Step 3: Create the theme module**

Create `src/wechat-assistant/pipeline/wechat-theme.js` with:

```js
const BASE_THEME = {
  h1: 'font-size: 26px; line-height: 1.4; font-weight: 700; color: #1f2a37; margin: 0 0 20px;',
  h3: 'font-size: 18px; line-height: 1.5; font-weight: 700; color: #1f2a37; margin: 22px 0 10px;',
  paragraph: 'font-size: 16px; line-height: 1.85; color: #2b2b2b; margin: 0 0 16px;',
  ul: 'margin: 0 0 16px 0; padding-left: 1.4em;',
  ol: 'margin: 0 0 16px 0; padding-left: 1.4em;',
  li: 'font-size: 16px; line-height: 1.85; color: #2b2b2b; margin: 0 0 8px;',
  divider: 'border: 0; border-top: 1px solid #d9e2f2; margin: 24px 0;'
};

const THEMES = {
  'patient-education': {
    ...BASE_THEME,
    h2: 'font-size: 21px; line-height: 1.5; font-weight: 700; color: #1f2a37; margin: 28px 0 14px; padding-left: 10px; border-left: 4px solid #1d6fdc;',
    blockquote: 'margin: 0 0 16px; padding: 12px 14px; background: #f5f8ff; border-left: 4px solid #7aa8f5; color: #29405c; font-size: 15px; line-height: 1.8;',
    tipBox: 'margin: 0 0 18px; padding: 14px 16px; background: #f3f8ff; border-radius: 10px; border-left: 4px solid #7aa8f5;',
    tipBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #29405c;',
    warningBox: 'margin: 0 0 18px; padding: 14px 16px; background: #fff7f0; border-radius: 10px; border-left: 4px solid #ea8a3a;',
    warningBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #6a3b12;',
    ctaBox: 'margin: 24px 0 0; padding: 16px 18px; background: #f5f7fa; border-radius: 12px; border: 1px solid #d9e2ec;',
    ctaBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #334155;'
  },
  'doctor-brand': {
    ...BASE_THEME,
    h2: 'font-size: 21px; line-height: 1.5; font-weight: 700; color: #16323f; margin: 28px 0 14px; padding-left: 10px; border-left: 4px solid #0f766e;',
    blockquote: 'margin: 0 0 16px; padding: 12px 14px; background: #f2fbf9; border-left: 4px solid #0f766e; color: #18453f; font-size: 15px; line-height: 1.8;',
    tipBox: 'margin: 0 0 18px; padding: 14px 16px; background: #f2fbf9; border-radius: 10px; border-left: 4px solid #2ea597;',
    tipBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #18453f;',
    warningBox: 'margin: 0 0 18px; padding: 14px 16px; background: #fff7f0; border-radius: 10px; border-left: 4px solid #b45309;',
    warningBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #713f12;',
    ctaBox: 'margin: 24px 0 0; padding: 16px 18px; background: #f8fafc; border-radius: 12px; border: 1px solid #cbd5e1;',
    ctaBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #334155;'
  }
};

function getWechatTheme(contentLine = 'patient-education') {
  return THEMES[contentLine] || THEMES['patient-education'];
}

module.exports = { getWechatTheme };
```

- [ ] **Step 4: Use theme selection inside the renderer**

Update `src/wechat-assistant/pipeline/html-renderer.js` to:

```js
const { getWechatTheme } = require('./wechat-theme');

function renderWechatHtml(markdown, options = {}) {
  const blocks = applyWechatBlockRules(parseWechatBlocks(markdown));
  const theme = options.theme || getWechatTheme(options.contentLine);
  return renderWechatBlocks(blocks, theme);
}
```

- [ ] **Step 5: Pass content line from the task runner**

Update `src/wechat-assistant/pipeline/run-task.js` line building HTML to:

```js
  const html = renderWechatHtml(draft.bodyMarkdown, {
    contentLine: task.contentLine,
  });
```

- [ ] **Step 6: Add a task-runner integration test**

Append this test to `tests/wechat-assistant/run-task.test.js`:

```js
test('runTask renders doctor-brand drafts with the doctor-brand theme', async () => {
  const rootDir = await makeTempDir();
  const config = await makeConfig(rootDir, { wechat: { autoPushDraft: false } });
  const logger = makeLogger();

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
      createdAt: '2026-04-10T00:00:00.000Z'
    },
    assets: [],
    logger,
    fetchImpl: makeFetchQueue([
      {
        json: {
          output_text: JSON.stringify({
            titleOptions: ['门诊故事'],
            recommendedTitle: '门诊故事',
            outline: ['一段门诊观察'],
            hook: 'hook',
            corePoints: ['point'],
            cta: 'cta'
          })
        }
      },
      {
        json: {
          output_text: JSON.stringify({
            summary: 'summary',
            coverSubtitle: 'subtitle',
            bodyMarkdown: '## 小节\n\n正文'
          })
        }
      }
    ])
  });

  assert.match(result.draft.bodyHtml, /border-left: 4px solid #0f766e/);
});
```

- [ ] **Step 7: Run the renderer and task-runner tests**

Run: `node --test tests/wechat-assistant/html-renderer.test.js tests/wechat-assistant/run-task.test.js`
Expected: PASS.

### Task 5: Add regression coverage for live-style article content and verify full suite

**Files:**
- Modify: `tests/wechat-assistant/html-renderer.test.js`

- [ ] **Step 1: Add a realistic article regression test**

Append this test to `tests/wechat-assistant/html-renderer.test.js`:

```js
test('renderWechatHtml formats a realistic article with mixed sections, lists, and callouts', () => {
  const markdown = [
    '# 腰椎间盘突出术后多久能下地？',
    '',
    '很多患者关心术后什么时候能下床活动。',
    '',
    '## 为什么不能一概而论',
    '',
    '### 常见影响因素',
    '',
    '- 手术方式',
    '- 疼痛控制',
    '- 医生评估',
    '',
    '> 医生提醒：不要盲目和别人比较恢复速度。',
    '',
    '温馨提示：第一次下地前先在床边坐1分钟。',
    '',
    '注意：如果腿麻明显加重，应暂停活动并及时联系医生。',
    '',
    '建议收藏这篇文章，复诊前再看一遍。'
  ].join('\n');

  const html = renderWechatHtml(markdown, { contentLine: 'patient-education' });

  assert.match(html, /<h1[^>]*>腰椎间盘突出术后多久能下地？<\/h1>/);
  assert.match(html, /<h3[^>]*>常见影响因素<\/h3>/);
  assert.match(html, /data-block="tipBox"/);
  assert.match(html, /data-block="warningBox"/);
  assert.match(html, /data-block="ctaBox"/);
  assert.match(html, /<ul[^>]*>[\s\S]*手术方式[\s\S]*<\/ul>/);
});
```

- [ ] **Step 2: Run the full project test suite**

Run: `npm test`
Expected: PASS for all existing tests plus the new renderer coverage.

- [ ] **Step 3: Smoke-test the live dry-run command**

Run: `node src/wechat-assistant/index.js tasks/demo-task.json`
Expected: command completes with `status` equal to `approved`, and the generated `drafts/*.json` file contains richer `bodyHtml` with inline styles and semantic blocks instead of plain paragraph-only HTML.

## Self-review checklist

- Spec coverage: parser, rules, theme selection, module rendering, theme-aware task integration, and regression coverage are all mapped to tasks
- Placeholder scan: no `TBD`, `TODO`, “similar to above”, or unspecified implementation placeholders remain
- Type consistency: block types are consistent across parser, rule upgrader, theme renderer, and task runner (`h1`, `h2`, `h3`, `paragraph`, `unorderedList`, `orderedList`, `blockquote`, `divider`, `tipBox`, `warningBox`, `ctaBox`)

## Implementation notes

- The workspace is already a git repo now, so normal commit flow is possible during implementation.
- Keep the renderer conservative: inline styles only, no external CSS, no client-side JS, no fragile HTML nesting.
- If a block cannot be confidently upgraded, downgrade to `paragraph` rather than failing rendering.
