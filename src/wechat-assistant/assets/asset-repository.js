const fs = require('fs/promises');
const path = require('path');

const { ensureDir, readJson, writeJson } = require('../shared/file-utils');

async function saveAsset(assetsDir, asset) {
  await ensureDir(assetsDir);
  await writeJson(path.join(assetsDir, `${asset.id}.json`), asset);
}

async function loadAssets(assetsDir) {
  await ensureDir(assetsDir);

  const files = await fs.readdir(assetsDir);
  const jsonFiles = files.filter((file) => file.endsWith('.json')).sort();
  const items = await Promise.all(
    jsonFiles.map((file) => readJson(path.join(assetsDir, file)))
  );

  return items.filter(Boolean);
}

module.exports = {
  loadAssets,
  saveAsset,
};
