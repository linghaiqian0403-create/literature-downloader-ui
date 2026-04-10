const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
const entryFile = path.resolve(__dirname, '../../src/wechat-assistant/index.js');

async function makeTempDir() {
  return fs.mkdtemp(path.join(os.tmpdir(), 'wechat-assistant-task8-'));
}

test('cli prints usage and exits non-zero when task file is omitted', async () => {
  const rootDir = await makeTempDir();

  await assert.rejects(
    execFileAsync('node', [entryFile], { cwd: rootDir }),
    (error) => {
      assert.match(error.stderr, /usage: node src\/wechat-assistant\/index.js <task-json-file>/);
      return true;
    }
  );
});

test('cli allows non-push runs without wechat credentials', async () => {
  const rootDir = await makeTempDir();
  const taskFile = path.join(rootDir, 'task.json');
  const preloadFile = path.join(rootDir, 'mock-fetch.js');

  await fs.mkdir(path.join(rootDir, 'config'), { recursive: true });
  await fs.writeFile(
    path.join(rootDir, '.env'),
    [
      'LLM_API_BASE_URL=https://local-llm.invalid/v1',
      'LLM_API_KEY=dummy-local-key',
      'LLM_MODEL=dummy-local-model',
      '',
    ].join('\n'),
    'utf8'
  );
  await fs.writeFile(
    taskFile,
    JSON.stringify({
      topic: '术后多久能下地',
      contentLine: 'patient-education',
      sourceMode: 'hybrid',
      autoPushToWechatDraft: false,
    }),
    'utf8'
  );
  await fs.writeFile(
    path.join(rootDir, 'config', 'wechat-assistant.compliance-rules.json'),
    '[]\n',
    'utf8'
  );
  await fs.writeFile(
    preloadFile,
    [
      'const responses = [',
      '  { output_text: JSON.stringify({ titleOptions: ["术后多久能下地"], recommendedTitle: "术后多久能下地", outline: ["恢复目标"], hook: "先别急。", corePoints: ["听医生安排"], cta: "按时复查" }) },',
      '  { output_text: JSON.stringify({ summary: "摘要", coverSubtitle: "副标题", bodyMarkdown: "# 标题\\n\\n正文" }) }',
      '];',
      'global.fetch = async () => ({ ok: true, json: async () => responses.shift() });',
      '',
    ].join('\n'),
    'utf8'
  );

  const result = await execFileAsync('node', [entryFile, taskFile], {
    cwd: rootDir,
    env: {
      ...process.env,
      NODE_OPTIONS: `--require ${preloadFile}`,
    },
  });

  assert.match(result.stdout, /"status": "approved"/);
});
