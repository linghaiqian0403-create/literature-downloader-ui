const {
  createWechatDraft,
  getWechatAccessToken,
  uploadWechatImage,
} = require('../wechat/wechat-draft-api');

async function pushGeneratedDraft({ config, draft, fetchImpl = fetch }) {
  const accessToken = await getWechatAccessToken(config.wechat, fetchImpl);
  const thumbMediaId = await resolveThumbMediaId({ config, draft, accessToken, fetchImpl });
  const pushResult = await createWechatDraft({
    accessToken,
    title: draft.recommendedTitle,
    author: config.wechat.defaultAuthor,
    digest: draft.summary,
    content: draft.bodyHtml,
    thumbMediaId,
  }, fetchImpl);

  return {
    status: 'pushed',
    pushResult,
  };
}

async function resolveThumbMediaId({ config, draft, accessToken, fetchImpl }) {
  if (draft.thumbMediaId) {
    return draft.thumbMediaId;
  }

  const filePath = draft.coverImagePath || config.wechat.coverImagePath;
  if (!filePath) {
    throw new Error('wechat draft push requires thumbMediaId or coverImagePath');
  }

  const uploadResult = await uploadWechatImage(
    {
      accessToken,
      filePath,
      type: 'image',
    },
    fetchImpl
  );

  return uploadResult.mediaId;
}

module.exports = {
  pushGeneratedDraft,
};
