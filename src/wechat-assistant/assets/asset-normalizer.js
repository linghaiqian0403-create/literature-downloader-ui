function normalizeAsset({ sourceFile, text }) {
  const normalizedText = typeof text === 'string' ? text : '';
  const blocks = normalizedText
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter(Boolean);
  const title = normalizeTitle(blocks[0] || stripDocxExtension(sourceFile || 'untitled'));
  const bodyBlocks = blocks.slice(1);
  const joinedBody = bodyBlocks.join('\n');

  return {
    id: buildAssetId(sourceFile || title),
    title,
    sourceFile,
    articleType: inferArticleType(sourceFile || '', title, joinedBody),
    applicableAudience: inferApplicableAudience(sourceFile || '', title, joinedBody),
    tags: inferTags(joinedBody),
    diseaseTags: inferDiseaseTags(`${title}\n${joinedBody}`),
    reusableSnippets: bodyBlocks.slice(0, 5),
    riskNotes: inferRiskNotes(joinedBody),
  };
}

function inferArticleType(sourceFile, title, bodyText) {
  return /品牌|自媒体|院长说|医生IP/.test(`${sourceFile}\n${title}\n${bodyText}`)
    ? 'doctor-brand'
    : 'patient-education';
}

function inferApplicableAudience(sourceFile, title, bodyText) {
  return inferArticleType(sourceFile, title, bodyText) === 'doctor-brand'
    ? '潜在患者及家属'
    : '围手术期患者与家属';
}

function inferTags(text) {
  return ['复诊', '术后康复', '检查'].filter((tag) => text.includes(tag));
}

function inferDiseaseTags(text) {
  return ['腰椎间盘突出', '颈椎病', '椎管狭窄'].filter((tag) => text.includes(tag));
}

function inferRiskNotes(text) {
  return /根治|包治/.test(text) ? ['contains-high-risk-claim'] : [];
}

function normalizeTitle(value) {
  return String(value).replace(/\s*\n\s*/g, ' ').trim();
}

function buildAssetId(value) {
  return stripDocxExtension(value)
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'asset';
}

function stripDocxExtension(value) {
  return String(value).replace(/\.docx$/i, '');
}

module.exports = {
  normalizeAsset,
};
