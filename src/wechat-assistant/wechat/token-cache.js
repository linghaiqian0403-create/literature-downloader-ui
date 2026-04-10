const { readJson, writeJson } = require('../shared/file-utils');

async function readTokenCache(filePath) {
  try {
    return await readJson(filePath);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return null;
    }

    throw error;
  }
}

async function writeTokenCache(filePath, tokenPayload) {
  await writeJson(filePath, tokenPayload);
}

function isTokenValid(cache) {
  return Boolean(
    cache
      && cache.access_token
      && cache.expires_at
      && Date.now() < cache.expires_at
  );
}

module.exports = {
  readTokenCache,
  writeTokenCache,
  isTokenValid,
};
