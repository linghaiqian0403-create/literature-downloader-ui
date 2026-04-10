function renderWechatHtml(markdown) {
  const source = typeof markdown === 'string' ? markdown : '';

  return source
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith('## ')) {
        return renderHeadingBlock('h2', block.slice(3));
      }

      if (block.startsWith('# ')) {
        return renderHeadingBlock('h1', block.slice(2));
      }

      return `<p>${escapeHtml(block)}</p>`;
    })
    .join('\n');
}

function renderHeadingBlock(tagName, content) {
  const [heading, ...rest] = content.split('\n');
  const parts = [`<${tagName}>${escapeHtml(heading.trim())}</${tagName}>`];
  const paragraph = rest.join('\n').trim();

  if (paragraph) {
    parts.push(`<p>${escapeHtml(paragraph)}</p>`);
  }

  return parts.join('\n');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

module.exports = {
  renderWechatHtml,
};
