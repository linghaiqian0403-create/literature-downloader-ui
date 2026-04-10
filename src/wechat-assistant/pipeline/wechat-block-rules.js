function applyWechatBlockRules(blocks) {
  return blocks.map((block, index) => upgradeBlock(block, index, blocks.length));
}

function upgradeBlock(block, index, total) {
  if (block.type !== 'paragraph' || typeof block.text !== 'string') {
    return block;
  }

  if (/^(注意：|警惕：|出现这些情况|如果有以下情况)/.test(block.text)) {
    return { type: 'warningBox', text: block.text };
  }

  if (/^(温馨提示：|提醒：|小建议：)/.test(block.text)) {
    return { type: 'tipBox', text: block.text };
  }

  if (
    index >= total - 2 &&
    /(建议收藏|欢迎转发|建议提前问清|可以先收藏|把这篇文章收藏起来)/.test(block.text)
  ) {
    return { type: 'ctaBox', text: block.text };
  }

  return block;
}

module.exports = {
  applyWechatBlockRules,
};
