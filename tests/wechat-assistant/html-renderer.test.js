const test = require('node:test');
const assert = require('node:assert/strict');

const { renderWechatHtml } = require('../../src/wechat-assistant/pipeline/html-renderer');

test('renderWechatHtml converts headings and paragraphs', () => {
  const html = renderWechatHtml('# 标题\n\n第一段。\n\n## 小节\n\n第二段。');

  assert.match(html, /<h1>标题<\/h1>/);
  assert.match(html, /<p>第一段。<\/p>/);
  assert.match(html, /<h2>小节<\/h2>/);
  assert.match(html, /<p>第二段。<\/p>/);
});

test('renderWechatHtml escapes html in headings and paragraphs', () => {
  const html = renderWechatHtml('# <标题> & 说明\n\n正文包含 <b>标签</b> & 符号。');

  assert.match(html, /<h1>&lt;标题&gt; &amp; 说明<\/h1>/);
  assert.match(html, /<p>正文包含 &lt;b&gt;标签&lt;\/b&gt; &amp; 符号。<\/p>/);
});

test('renderWechatHtml renders heading line separately from following lines in the same block', () => {
  const html = renderWechatHtml('# 标题\n补充说明第一行\n补充说明第二行');

  assert.match(html, /<h1>标题<\/h1>/);
  assert.doesNotMatch(html, /<h1>[\s\S]*补充说明第一行[\s\S]*<\/h1>/);
  assert.match(html, /<p>补充说明第一行\n补充说明第二行<\/p>/);
});
