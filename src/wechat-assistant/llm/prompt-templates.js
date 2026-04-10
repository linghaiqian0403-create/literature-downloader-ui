function buildOutlinePrompt(task, assets) {
  const assetTitles = assets.map((asset) => asset.title).join(' | ') || '无';

  return [
    '你是微信公众号爆文策划助手。',
    `内容线：${task.contentLine}`,
    `主题：${task.topic}`,
    `目标读者：${task.audience}`,
    `风格：${task.style}`,
    `参考资料：${assetTitles}`,
    '请输出 JSON，字段必须包含 titleOptions、recommendedTitle、outline、hook、corePoints、cta。',
  ].join('\n');
}

function buildDraftPrompt(task, outlineResult, assets) {
  const snippets = assets
    .flatMap((asset) => Array.isArray(asset.reusableSnippets) ? asset.reusableSnippets : [])
    .slice(0, 8)
    .join('\n') || '无';

  return [
    '你是微信公众号写作助手。',
    `内容线：${task.contentLine}`,
    `主题：${task.topic}`,
    `目标读者：${task.audience}`,
    `风格：${task.style}`,
    `推荐标题：${outlineResult.recommendedTitle}`,
    `提纲：${JSON.stringify(outlineResult.outline)}`,
    `写作钩子：${outlineResult.hook}`,
    `核心要点：${JSON.stringify(outlineResult.corePoints)}`,
    `行动引导：${outlineResult.cta}`,
    `参考片段：${snippets}`,
    '请输出 JSON，字段必须包含 summary、bodyMarkdown、coverSubtitle。',
  ].join('\n');
}

module.exports = {
  buildDraftPrompt,
  buildOutlinePrompt,
};
