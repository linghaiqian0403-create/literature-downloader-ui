const { loadAssets } = require('../assets/asset-repository');
const { runTask } = require('../pipeline/run-task');
const { createLogger } = require('../shared/logger');
const { createWebTask } = require('./create-web-task');

async function previewArticle({ config, topic, contentLine }) {
  const task = createWebTask({ topic, contentLine });
  const assets = await loadAssets(config.assetsDir);
  const logger = createLogger(config.logsDir);

  return runTask({ config, task, assets, logger });
}

module.exports = {
  previewArticle,
};
