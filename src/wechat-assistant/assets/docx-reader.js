const AdmZip = require('adm-zip');
const { XMLParser } = require('fast-xml-parser');

const parser = new XMLParser({
  ignoreAttributes: false,
  preserveOrder: true,
});

function readDocxText(filePath) {
  const zip = new AdmZip(filePath);
  const xml = zip.readAsText('word/document.xml');
  const documentNode = parser.parse(xml);
  const paragraphs = findNodes(documentNode, 'w:p');

  return paragraphs.map(extractParagraph).filter(Boolean).join('\n\n');
}

function extractParagraph(node) {
  return collectParagraphText(node).trim();
}

function collectParagraphText(node) {
  if (node == null) {
    return '';
  }

  if (Array.isArray(node)) {
    return node.map(collectParagraphText).join('');
  }

  if (typeof node !== 'object') {
    return '';
  }

  let text = '';

  for (const [key, value] of Object.entries(node)) {
    if (key === 'w:t') {
      text += extractTextValue(value);
      continue;
    }

    if (key === 'w:br') {
      text += '\n';
      continue;
    }

    if (key === '#text') {
      text += typeof value === 'string' ? value : '';
      continue;
    }

    if (key === ':@' || key.startsWith('@_')) {
      continue;
    }

    text += collectParagraphText(value);
  }

  return text;
}

function extractRunText(run) {
  const textNode = run && run['w:t'];

  if (typeof textNode === 'string') {
    return textNode;
  }

  if (Array.isArray(textNode)) {
    return textNode.map(extractTextValue).join('');
  }

  return extractTextValue(textNode);
}

function extractTextValue(value) {
  if (Array.isArray(value)) {
    return value.map(extractTextValue).join('');
  }

  if (typeof value === 'string') {
    return value;
  }

  if (!value || typeof value !== 'object') {
    return '';
  }

  return typeof value['#text'] === 'string' ? value['#text'] : '';
}

function normalizeList(value) {
  if (value == null) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function findNodes(node, nodeName, matches = []) {
  if (node == null) {
    return matches;
  }

  if (Array.isArray(node)) {
    for (const item of node) {
      findNodes(item, nodeName, matches);
    }

    return matches;
  }

  if (typeof node !== 'object') {
    return matches;
  }

  for (const [key, value] of Object.entries(node)) {
    if (key === nodeName) {
      matches.push(value);
    }

    if (!key.startsWith('@_')) {
      findNodes(value, nodeName, matches);
    }
  }

  return matches;
}

module.exports = {
  readDocxText,
};
