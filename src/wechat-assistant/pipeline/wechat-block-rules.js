function applyWechatBlockRules(blocks, options = {}) {
  return blocks.map((block, index) => upgradeBlock(block, index, blocks.length, options));
}

function upgradeBlock(block, index, total, options) {
  if (block.type !== 'paragraph' || typeof block.text !== 'string') {
    return block;
  }

  if (options.contentLine === 'doctor-brand') {
    const upgradedDoctorBrand = upgradeDoctorBrandParagraph(block, index, total);

    if (upgradedDoctorBrand !== block) {
      return upgradedDoctorBrand;
    }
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

function upgradeDoctorBrandParagraph(block, index, total) {
  if (/^(我更关注的是|真正重要的不是|关键并不在于|从判断上看)/.test(block.text)) {
    return { type: 'professionalJudgmentBox', text: block.text };
  }

  if (/^(在门诊中|临床上常见|我经常看到|复诊时最常遇到)/.test(block.text)) {
    return { type: 'clinicalObservationBox', text: block.text };
  }

  if (/^(很多人以为|从医生角度看|门诊里最常见的|我最常被问到)/.test(block.text)) {
    return { type: 'opinionLeadBox', text: block.text };
  }

  if (
    index >= total - 2 &&
    /^(最后提醒大家|作为医生我想强调|真正需要注意的是|最后想说的是)/.test(block.text)
  ) {
    return { type: 'expertReminderBox', text: block.text };
  }

  return block;
}

module.exports = {
  applyWechatBlockRules,
};
