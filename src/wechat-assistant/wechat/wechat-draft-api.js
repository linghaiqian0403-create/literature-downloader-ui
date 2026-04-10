const {
  readTokenCache,
  writeTokenCache,
  isTokenValid,
} = require('./token-cache');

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
            only_fans_can_comment: 0,
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`wechat draft api failed: ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errcode) {
    throw new Error(`wechat draft api error: ${payload.errcode}`);
  }

  if (!payload.media_id) {
    throw new Error('wechat draft api error: missing_media_id');
  }

  return { mediaId: payload.media_id };
}

function buildTokenExpiry(expiresInSeconds) {
  const numericExpiresIn = Number(expiresInSeconds);
  const ttlSeconds = Number.isFinite(numericExpiresIn) ? numericExpiresIn : 0;
  const safeTtlSeconds = Math.max(ttlSeconds - 300, 0);
  const minimumCacheMs = 1000;

  return Date.now() + Math.max(safeTtlSeconds * 1000, minimumCacheMs);
}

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
    expires_at: buildTokenExpiry(payload.expires_in),
  });

  return payload.access_token;
}

module.exports = {
  createWechatDraft,
  getWechatAccessToken,
};
