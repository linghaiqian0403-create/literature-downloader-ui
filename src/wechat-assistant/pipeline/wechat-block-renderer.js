function renderWechatBlocks(blocks, theme, escapeHtml) {
  return blocks.map((block) => renderBlock(block, theme, escapeHtml)).join('\n');
}

function renderBlock(block, theme, escapeHtml) {
  switch (block.type) {
    case 'h1':
      return `<h1 style="${theme.h1}">${escapeHtml(block.text)}</h1>`;
    case 'h2':
      return `<h2 style="${theme.h2}">${escapeHtml(block.text)}</h2>`;
    case 'h3':
      return `<h3 style="${theme.h3}">${escapeHtml(block.text)}</h3>`;
    case 'paragraph':
      return `<p style="${theme.paragraph}">${escapeHtml(block.text)}</p>`;
    case 'unorderedList':
      return `<ul style="${theme.ul}">${renderListItems(block.items, theme, escapeHtml)}</ul>`;
    case 'orderedList':
      return `<ol style="${theme.ol}">${renderListItems(block.items, theme, escapeHtml)}</ol>`;
    case 'blockquote':
      return `<blockquote style="${theme.blockquote}">${escapeHtml(block.text)}</blockquote>`;
    case 'divider':
      return `<hr style="${theme.divider}"/>`;
    case 'tipBox':
      return `<section data-block="tipBox" style="${theme.tipBox}"><p style="${theme.tipBoxText}">${escapeHtml(block.text)}</p></section>`;
    case 'warningBox':
      return `<section data-block="warningBox" style="${theme.warningBox}"><p style="${theme.warningBoxText}">${escapeHtml(block.text)}</p></section>`;
    case 'ctaBox':
      return `<section data-block="ctaBox" style="${theme.ctaBox}"><p style="${theme.ctaBoxText}">${escapeHtml(block.text)}</p></section>`;
    default:
      return `<p style="${theme.paragraph}">${escapeHtml(block.text || '')}</p>`;
  }
}

function renderListItems(items, theme, escapeHtml) {
  return items.map((item) => `<li style="${theme.li}">${escapeHtml(item)}</li>`).join('');
}

module.exports = {
  renderWechatBlocks,
};
