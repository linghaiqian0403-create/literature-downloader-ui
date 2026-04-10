const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');

const AdmZip = require('adm-zip');

const { normalizeAsset } = require('../../src/wechat-assistant/assets/asset-normalizer');
const { readDocxText } = require('../../src/wechat-assistant/assets/docx-reader');
const { loadAssets, saveAsset } = require('../../src/wechat-assistant/assets/asset-repository');

async function makeTempDir() {
  return fs.mkdtemp(path.join(os.tmpdir(), 'wechat-assistant-task2-'));
}

test('normalizeAsset extracts title, tags, and snippets', () => {
  const asset = normalizeAsset({
    sourceFile: '脊柱外科公众号首批图文正文成稿.docx',
    text: [
      '脊柱手术后多久能下床',
      '',
      '术后早期下床的关键不是越晚越安全，而是按术式和医生要求逐步活动。',
      '',
      '复诊时要带影像资料。',
    ].join('\n'),
  });

  assert.equal(asset.title, '脊柱手术后多久能下床');
  assert.equal(asset.articleType, 'patient-education');
  assert.equal(asset.applicableAudience, '围手术期患者与家属');
  assert.equal(asset.tags.includes('复诊'), true);
  assert.equal(asset.reusableSnippets.length, 2);
});

test('readDocxText reads paragraph text from a docx file', async () => {
  const rootDir = await makeTempDir();
  const filePath = path.join(rootDir, 'asset.docx');
  const zip = new AdmZip();

  zip.addFile(
    'word/document.xml',
    Buffer.from(
      [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
        '  <w:body>',
        '    <w:p><w:r><w:t>第一段</w:t></w:r></w:p>',
        '    <w:p><w:r><w:t>第二段</w:t></w:r></w:p>',
        '  </w:body>',
        '</w:document>',
      ].join('')
    )
  );
  zip.writeZip(filePath);

  const text = readDocxText(filePath);

  assert.equal(text, '第一段\n\n第二段');
});

test('readDocxText collects text inside nested paragraph containers like hyperlinks', async () => {
  const rootDir = await makeTempDir();
  const filePath = path.join(rootDir, 'nested-asset.docx');
  const zip = new AdmZip();

  zip.addFile(
    'word/document.xml',
    Buffer.from(
      [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
        '  <w:body>',
        '    <w:p>',
        '      <w:r><w:t>点击</w:t></w:r>',
        '      <w:hyperlink>',
        '        <w:r><w:t>医生主页</w:t></w:r>',
        '      </w:hyperlink>',
        '      <w:r><w:t>了解更多</w:t></w:r>',
        '    </w:p>',
        '  </w:body>',
        '</w:document>',
      ].join('')
    )
  );
  zip.writeZip(filePath);

  const text = readDocxText(filePath);

  assert.equal(text, '点击医生主页了解更多');
});

test('readDocxText preserves explicit line breaks inside a paragraph', async () => {
  const rootDir = await makeTempDir();
  const filePath = path.join(rootDir, 'line-breaks.docx');
  const zip = new AdmZip();

  zip.addFile(
    'word/document.xml',
    Buffer.from(
      [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
        '  <w:body>',
        '    <w:p>',
        '      <w:r><w:t>术后第一天</w:t></w:r>',
        '      <w:r><w:br/></w:r>',
        '      <w:r><w:t>按医生要求活动</w:t></w:r>',
        '    </w:p>',
        '  </w:body>',
        '</w:document>',
      ].join('')
    )
  );
  zip.writeZip(filePath);

  const text = readDocxText(filePath);

  assert.equal(text, '术后第一天\n按医生要求活动');
});

test('normalizeAsset recognizes doctor-brand signals in body text', () => {
  const asset = normalizeAsset({
    sourceFile: '门诊观察.docx',
    text: [
      '门诊观察：清明后骨科咨询明显增多',
      '',
      '这篇自媒体复盘主要分享医生IP如何把真实门诊判断讲清楚。',
    ].join('\n'),
  });

  assert.equal(asset.articleType, 'doctor-brand');
  assert.equal(asset.applicableAudience, '潜在患者及家属');
});

test('normalizeAsset flattens single line breaks in the title block into one clean title line', () => {
  const asset = normalizeAsset({
    sourceFile: '术后指导.docx',
    text: [
      '脊柱手术后多久能下床',
      '这5点先记住',
      '',
      '术后第一天',
      '按医生要求活动',
    ].join('\n'),
  });

  assert.equal(asset.title, '脊柱手术后多久能下床 这5点先记住');
  assert.equal(asset.reusableSnippets[0], '术后第一天\n按医生要求活动');
});

test('saveAsset and loadAssets persist normalized assets', async () => {
  const rootDir = await makeTempDir();
  const assetsDir = path.join(rootDir, 'content-assets');
  const asset = normalizeAsset({
    sourceFile: '康复指南.docx',
    text: '术后康复怎么安排\n\n按计划复诊，按要求锻炼。',
  });

  await saveAsset(assetsDir, asset);
  const items = await loadAssets(assetsDir);

  assert.equal(items.length, 1);
  assert.deepEqual(items[0], asset);
});
