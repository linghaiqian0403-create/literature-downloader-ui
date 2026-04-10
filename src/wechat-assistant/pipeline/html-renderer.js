const { parseWechatBlocks } = require('./wechat-block-parser');
const { renderWechatBlocks } = require('./wechat-block-renderer');
const { applyWechatBlockRules } = require('./wechat-block-rules');
const { getWechatTheme } = require('./wechat-theme');

const DEFAULT_THEME = getWechatTheme();

function renderWechatHtml(markdown, options = {}) {
  const blocks = applyWechatBlockRules(parseWechatBlocks(markdown));
  const theme = options.theme || getWechatTheme(options.contentLine);

  return renderWechatBlocks(blocks, theme, escapeHtml);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

module.exports = {
  DEFAULT_THEME,
  escapeHtml,
  renderWechatHtml,
};
