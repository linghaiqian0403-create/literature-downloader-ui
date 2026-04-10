function renderWechatBlocks(blocks, theme, escapeHtml) {
  return blocks.map((block) => renderBlock(block, theme, escapeHtml)).join('\n');
}

function renderBlock(block, theme, escapeHtml) {
  switch (block.type) {
    case 'h1':
      return `<h1 style="${theme.h1}">${renderInlineMarkdown(block.text, escapeHtml)}</h1>`;
    case 'h2':
      return `<h2 style="${theme.h2}">${renderInlineMarkdown(block.text, escapeHtml)}</h2>`;
    case 'h3':
      return `<h3 style="${theme.h3}">${renderInlineMarkdown(block.text, escapeHtml)}</h3>`;
    case 'paragraph':
      return `<p style="${theme.paragraph}">${renderInlineMarkdown(block.text, escapeHtml)}</p>`;
    case 'unorderedList':
      return `<ul style="${theme.ul}">${renderListItems(block.items, theme, escapeHtml)}</ul>`;
    case 'orderedList':
      return `<ol style="${theme.ol}">${renderListItems(block.items, theme, escapeHtml)}</ol>`;
    case 'blockquote':
      return `<blockquote style="${theme.blockquote}">${renderInlineMarkdown(block.text, escapeHtml)}</blockquote>`;
    case 'divider':
      return `<hr style="${theme.divider}"/>`;
    case 'tipBox':
      return `<section data-block="tipBox" style="${theme.tipBox}"><p style="${theme.tipBoxText}">${renderInlineMarkdown(block.text, escapeHtml)}</p></section>`;
    case 'warningBox':
      return `<section data-block="warningBox" style="${theme.warningBox}"><p style="${theme.warningBoxText}">${renderInlineMarkdown(block.text, escapeHtml)}</p></section>`;
    case 'ctaBox':
      return `<section data-block="ctaBox" style="${theme.ctaBox}"><p style="${theme.ctaBoxText}">${renderInlineMarkdown(block.text, escapeHtml)}</p></section>`;
    default:
      return `<p style="${theme.paragraph}">${renderInlineMarkdown(block.text || '', escapeHtml)}</p>`;
  }
}

function renderListItems(items, theme, escapeHtml) {
  return items.map((item) => `<li style="${theme.li}">${renderInlineMarkdown(item, escapeHtml)}</li>`).join('');
}

function renderInlineMarkdown(text, escapeHtml) {
  const escaped = escapeHtml(text || '');
  return escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

module.exports = {
  renderWechatBlocks,
};
