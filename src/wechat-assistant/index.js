const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const REQUIRED_ENV_KEYS = [
  'LLM_API_BASE_URL',
  'LLM_API_KEY',
  'LLM_MODEL',
  'WECHAT_APP_ID',
  'WECHAT_APP_SECRET',
];

const PLACEHOLDER_VALUES = new Map([
  ['LLM_API_BASE_URL', 'https://api.example.com/v1'],
  ['LLM_API_KEY', 'replace_me'],
  ['LLM_MODEL', 'replace_me'],
  ['WECHAT_APP_ID', 'replace_me'],
  ['WECHAT_APP_SECRET', 'replace_me'],
]);

bootstrapEnvironment(process.cwd());

const { loadConfig } = require('./config');
const { createLogger } = require('./shared/logger');
const { createTask } = require('./tasks/task-schema');
const { loadAssets } = require('./assets/asset-repository');
const { runTask } = require('./pipeline/run-task');

async function main() {
  const taskFile = process.argv[2];

  if (!taskFile) {
    throw new Error('usage: node src/wechat-assistant/index.js <task-json-file>');
  }

  const config = loadConfig();
  const rawTask = JSON.parse(await fs.promises.readFile(taskFile, 'utf8'));
  const task = createTask(rawTask);
  validateConfig(config, task);
  const logger = createLogger(config.logsDir);
  const assets = await loadAssets(config.assetsDir);
  const result = await runTask({ config, task, assets, logger });

  console.log(JSON.stringify(result, null, 2));
}

function bootstrapEnvironment(rootDir) {
  const envFile = path.join(rootDir, '.env');
  const exampleFile = path.join(rootDir, '.env.example');

  if (fs.existsSync(envFile)) {
    dotenv.config({ path: envFile });
    return;
  }

  if (fs.existsSync(exampleFile)) {
    dotenv.config({ path: exampleFile });
  }
}

function validateConfig(config, task) {
  const missingKeys = [];

  if (isMissingValue('LLM_API_BASE_URL', config.llm.baseUrl)) missingKeys.push('LLM_API_BASE_URL');
  if (isMissingValue('LLM_API_KEY', config.llm.apiKey)) missingKeys.push('LLM_API_KEY');
  if (isMissingValue('LLM_MODEL', config.llm.model)) missingKeys.push('LLM_MODEL');

  if (task && task.autoPushToWechatDraft) {
    if (isMissingValue('WECHAT_APP_ID', config.wechat.appId)) missingKeys.push('WECHAT_APP_ID');
    if (isMissingValue('WECHAT_APP_SECRET', config.wechat.appSecret)) missingKeys.push('WECHAT_APP_SECRET');
  }

  if (missingKeys.length > 0) {
    throw new Error(`Missing required environment variables: ${missingKeys.join(', ')}`);
  }
}

function isMissingValue(key, value) {
  if (!value) {
    return true;
  }

  return PLACEHOLDER_VALUES.get(key) === value;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
