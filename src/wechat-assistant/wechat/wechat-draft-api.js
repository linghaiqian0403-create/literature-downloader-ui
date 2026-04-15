const {
  readTokenCache,
  writeTokenCache,
  isTokenValid,
} = require('./token-cache');
const fs = require('fs/promises');
const path = require('path');

function normalizeWechatApiBaseUrl(value) {
  return (value || 'https://api.weixin.qq.com').replace(/\/+$/, '');
}

function buildWechatApiUrl(config, pathname, searchParams) {
  const baseUrl = normalizeWechatApiBaseUrl(config && config.apiBaseUrl);
  const url = new URL(`${baseUrl}${pathname}`);

  for (const [key, value] of Object.entries(searchParams)) {
    url.searchParams.set(key, value);
  }

  return url.toString();
}

async function uploadWechatImage(input, fetchImpl = fetch) {
  const buffer = await fs.readFile(input.filePath);
  const form = new FormData();
  const filename = path.basename(input.filePath) || 'cover.jpg';
  const contentType = inferImageContentType(filename);
  const blob = new Blob([buffer], { type: contentType });

  form.append('media', blob, filename);

  const type = input.type || 'image';
  const response = await fetchImpl(
    buildWechatApiUrl(input.config, '/cgi-bin/material/add_material', {
      access_token: input.accessToken,
      type,
    }),
    {
      method: 'POST',
      body: form,
    }
  );

  if (!response.ok) {
    throw new Error(`wechat media upload failed: ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errcode) {
    throw new Error(`wechat media upload error: ${payload.errcode}`);
  }

  if (!payload.media_id) {
    throw new Error('wechat media upload error: missing_media_id');
  }

  return { mediaId: payload.media_id, url: payload.url || null };
}

async function createWechatDraft(input, fetchImpl = fetch) {
  const response = await fetchImpl(
    buildWechatApiUrl(input.config, '/cgi-bin/draft/add', {
      access_token: input.accessToken,
    }),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        articles: [
          {
            title: input.title,
            author: input.author,
            digest: truncateUtf8Bytes(input.digest || '', 120),
            content: input.content,
            thumb_media_id: input.thumbMediaId,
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

function truncateUtf8Bytes(text, maxBytes) {
  if (Buffer.byteLength(text, 'utf8') <= maxBytes) {
    return text;
  }

  let result = '';
  for (const char of text) {
    const next = result + char;
    if (Buffer.byteLength(next, 'utf8') > maxBytes) {
      break;
    }
    result = next;
  }

  return result;
}

function inferImageContentType(filename) {
  const extension = path.extname(filename).toLowerCase();

  if (extension === '.png') return 'image/png';
  if (extension === '.gif') return 'image/gif';
  if (extension === '.webp') return 'image/webp';

  return 'image/jpeg';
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
    buildWechatApiUrl(config, '/cgi-bin/token', {
      grant_type: 'client_credential',
      appid: config.appId,
      secret: config.appSecret,
    })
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
  truncateUtf8Bytes,
  uploadWechatImage,
};
