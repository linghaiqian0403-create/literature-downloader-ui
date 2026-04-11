const test = require('node:test');
const assert = require('node:assert/strict');

const { renderWechatHtml } = require('../../src/wechat-assistant/pipeline/html-renderer');

test('renderWechatHtml converts headings and paragraphs', () => {
  const html = renderWechatHtml('# 标题\n\n第一段。\n\n## 小节\n\n第二段。');

  assert.match(html, /<h1[^>]*>标题<\/h1>/);
  assert.match(html, /<p[^>]*>第一段。<\/p>/);
  assert.match(html, /<h2[^>]*>小节<\/h2>/);
  assert.match(html, /<p[^>]*>第二段。<\/p>/);
});

test('renderWechatHtml escapes html in headings and paragraphs', () => {
  const html = renderWechatHtml('# <标题> & 说明\n\n正文包含 <b>标签</b> & 符号。');

  assert.match(html, /<h1[^>]*>&lt;标题&gt; &amp; 说明<\/h1>/);
  assert.match(html, /<p[^>]*>正文包含 &lt;b&gt;标签&lt;\/b&gt; &amp; 符号。<\/p>/);
});

test('renderWechatHtml renders heading line separately from following lines in the same block', () => {
  const html = renderWechatHtml('# 标题\n补充说明第一行\n补充说明第二行');

  assert.match(html, /<h1[^>]*>标题<\/h1>/);
  assert.doesNotMatch(html, /<h1[^>]*>[\s\S]*补充说明第一行[\s\S]*<\/h1>/);
  assert.match(html, /<p[^>]*>补充说明第一行\n补充说明第二行<\/p>/);
});

test('renderWechatHtml renders the task 1 semantic block sample', () => {
  const html = renderWechatHtml(
    '# 主标题\n\n## 第二节\n\n### 第三节\n\n- 要点一\n- 要点二\n\n1. 步骤一\n2. 步骤二\n\n> 引用说明\n\n---\n\n收尾段落。',
  );

  assert.match(html, /<h1[^>]*>主标题<\/h1>/);
  assert.match(html, /<h2[^>]*>第二节<\/h2>/);
  assert.match(html, /<h3[^>]*>第三节<\/h3>/);
  assert.match(html, /<ul[^>]*>[\s\S]*<li[^>]*>要点一<\/li>[\s\S]*<li[^>]*>要点二<\/li>[\s\S]*<\/ul>/);
  assert.match(html, /<ol[^>]*>[\s\S]*<li[^>]*>步骤一<\/li>[\s\S]*<li[^>]*>步骤二<\/li>[\s\S]*<\/ol>/);
  assert.match(html, /<blockquote[^>]*>引用说明<\/blockquote>/);
  assert.match(html, /<hr[^>]*\/>/);
  assert.match(html, /<p[^>]*>收尾段落。<\/p>/);
});

test('renderWechatHtml keeps a list semantic when it follows a heading without a blank line', () => {
  const html = renderWechatHtml('# 标题\n- 第一项\n- 第二项');

  assert.match(html, /<h1[^>]*>标题<\/h1>/);
  assert.match(html, /<ul[^>]*>[\s\S]*<li[^>]*>第一项<\/li>[\s\S]*<li[^>]*>第二项<\/li>[\s\S]*<\/ul>/);
  assert.doesNotMatch(html, /<p[^>]*>- 第一项[\s\S]*- 第二项<\/p>/);
});

test('renderWechatHtml groups consecutive blockquote lines into one semantic block', () => {
  const html = renderWechatHtml('> 第一行\n> 第二行');

  assert.match(html, /<blockquote[^>]*>第一行\n第二行<\/blockquote>/);
  assert.doesNotMatch(html, /<blockquote[^>]*>第一行<\/blockquote>\n<blockquote[^>]*>第二行<\/blockquote>/);
});

test('renderWechatHtml applies inline styles to headings, paragraphs, lists, and divider blocks', () => {
  const html = renderWechatHtml('## 小节\n\n正文段落。\n\n- 项目一\n- 项目二\n\n---');

  assert.match(html, /<h2 style="[^"]+">小节<\/h2>/);
  assert.match(html, /<p style="[^"]+">正文段落。<\/p>/);
  assert.match(html, /<ul style="[^"]+">/);
  assert.match(html, /<li style="[^"]+">项目一<\/li>/);
  assert.match(html, /<hr style="[^"]+"\/>/);
});

test('renderWechatHtml upgrades special paragraphs into tip, warning, and cta blocks', () => {
  const html = renderWechatHtml(
    '温馨提示：术后起身前先坐1分钟。\n\n注意：如果腿麻明显加重，要及时联系医生。\n\n正文说明。\n\n建议收藏这篇文章，复诊前再看一遍。',
  );

  assert.match(html, /data-block="tipBox"/);
  assert.match(html, /data-block="warningBox"/);
  assert.match(html, /data-block="ctaBox"/);
  assert.match(html, /正文说明。/);
});

test('renderWechatHtml uses patient-education theme styles when requested', () => {
  const html = renderWechatHtml('## 章节', { contentLine: 'patient-education' });

  assert.match(html, /border-left: 4px solid #1d6fdc/);
});

test('renderWechatHtml uses doctor-brand theme styles when requested', () => {
  const html = renderWechatHtml('## 章节', { contentLine: 'doctor-brand' });

  assert.match(html, /border-left: 4px solid #0f766e/);
});

test('renderWechatHtml upgrades opinion-led doctor-brand paragraphs into opinionLeadBox', () => {
  const html = renderWechatHtml('很多人以为恢复快就说明手术做得更成功。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="opinionLeadBox"/);
});

test('renderWechatHtml upgrades clinical observation doctor-brand paragraphs into clinicalObservationBox', () => {
  const html = renderWechatHtml('在门诊中，我更常看到的是患者过度焦虑恢复速度。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="clinicalObservationBox"/);
});

test('renderWechatHtml upgrades professional judgment doctor-brand paragraphs into professionalJudgmentBox', () => {
  const html = renderWechatHtml('我更关注的是术后神经症状是否稳定，而不是下地是不是比别人早。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="professionalJudgmentBox"/);
});

test('renderWechatHtml upgrades tail reminder doctor-brand paragraphs into expertReminderBox', () => {
  const html = renderWechatHtml('正文段落。\n\n最后提醒大家，恢复节奏应服从手术团队判断。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="expertReminderBox"/);
});

test('renderWechatHtml renders opinionLeadBox with doctor-brand styling', () => {
  const html = renderWechatHtml('很多人以为恢复快就说明手术做得更成功。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="opinionLeadBox"/);
  assert.match(html, /border-left: 4px solid #0f766e/);
});

test('renderWechatHtml renders professionalJudgmentBox with doctor-brand styling', () => {
  const html = renderWechatHtml('我更关注的是术后神经症状是否稳定。', {
    contentLine: 'doctor-brand',
  });

  assert.match(html, /data-block="professionalJudgmentBox"/);
  assert.match(html, /background: #eef6f5/);
});

test('renderWechatHtml formats a realistic article with mixed sections, lists, and callouts', () => {
  const markdown = [
    '# 腰椎间盘突出术后多久能下地？',
    '',
    '很多患者关心术后什么时候能下床活动。',
    '',
    '## 为什么不能一概而论',
    '',
    '### 常见影响因素',
    '',
    '- 手术方式',
    '- 疼痛控制',
    '- 医生评估',
    '',
    '> 医生提醒：不要盲目和别人比较恢复速度。',
    '',
    '温馨提示：第一次下地前先在床边坐1分钟。',
    '',
    '注意：如果腿麻明显加重，应暂停活动并及时联系医生。',
    '',
    '建议收藏这篇文章，复诊前再看一遍。',
  ].join('\n');

  const html = renderWechatHtml(markdown, { contentLine: 'patient-education' });

  assert.match(html, /<h1[^>]*>腰椎间盘突出术后多久能下地？<\/h1>/);
  assert.match(html, /<h3[^>]*>常见影响因素<\/h3>/);
  assert.match(html, /data-block="tipBox"/);
  assert.match(html, /data-block="warningBox"/);
  assert.match(html, /data-block="ctaBox"/);
  assert.match(html, /<ul[^>]*>[\s\S]*手术方式[\s\S]*<\/ul>/);
});

test('renderWechatHtml formats a realistic doctor-brand article with opinion, observation, judgment, and reminder modules', () => {
  const markdown = [
    '# 门诊里，我更担心的是患者过早和别人比较恢复速度',
    '',
    '很多人以为恢复快就一定代表手术做得更成功。',
    '',
    '在门诊中，我更常看到的是患者因为焦虑而不断放大正常恢复期的不适。',
    '',
    '## 真正需要关注什么',
    '',
    '我更关注的是术后神经症状是否稳定，以及活动耐受度是不是循序改善。',
    '',
    '最后提醒大家，恢复节奏应服从手术团队判断，而不是服从别人分享的恢复日记。',
  ].join('\n');

  const html = renderWechatHtml(markdown, { contentLine: 'doctor-brand' });

  assert.match(html, /data-block="opinionLeadBox"/);
  assert.match(html, /data-block="clinicalObservationBox"/);
  assert.match(html, /data-block="professionalJudgmentBox"/);
  assert.match(html, /data-block="expertReminderBox"/);
  assert.match(html, /border-left: 4px solid #0f766e/);
});

test('renderWechatHtml converts markdown bold markers into strong tags inside rich html', () => {
  const html = renderWechatHtml('正文包含 **重点提醒**，列表里也有。\n\n- **第一项**\n- 普通项');

  assert.match(html, /<p[^>]*>正文包含 <strong>重点提醒<\/strong>，列表里也有。<\/p>/);
  assert.match(html, /<li[^>]*><strong>第一项<\/strong><\/li>/);
  assert.doesNotMatch(html, /\*\*重点提醒\*\*/);
  assert.doesNotMatch(html, /\*\*第一项\*\*/);
});
