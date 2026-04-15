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
      model: process.env.LLM_MODEL,
    },
    wechat: {
      appId: process.env.WECHAT_APP_ID,
      appSecret: process.env.WECHAT_APP_SECRET,
      apiBaseUrl: process.env.WECHAT_API_BASE_URL || 'https://api.weixin.qq.com',
      defaultAuthor: process.env.WECHAT_DEFAULT_AUTHOR || '公众号助手',
      coverImagePath: process.env.WECHAT_COVER_IMAGE_PATH || null,
      tokenCacheFile: path.join(
        rootDir,
        process.env.WECHAT_TOKEN_CACHE_FILE || '.cache/wechat-access-token.json'
      ),
      autoPushDraft: process.env.WECHAT_AUTO_PUSH_DRAFT === 'true',
    },
  };
}

module.exports = { loadConfig };
