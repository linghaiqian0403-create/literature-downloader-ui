const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const { runComplianceCheck } = require('../../src/wechat-assistant/pipeline/compliance-check');

function loadShippedRules() {
  return JSON.parse(
    fs.readFileSync(
      path.join(__dirname, '../../config/wechat-assistant.compliance-rules.json'),
      'utf8'
    )
  );
}

test('runComplianceCheck blocks absolute cure claims', () => {
  const result = runComplianceCheck(
    { bodyMarkdown: '这个手术可以彻底根治所有腰突问题。' },
    [
      {
        id: 'absolute-cure',
        pattern: '彻底根治',
        severity: 'high',
        message: '禁止绝对化疗效表述',
      },
    ]
  );

  assert.equal(result.passed, false);
  assert.equal(result.issues[0].id, 'absolute-cure');
});

test('runComplianceCheck reports medium severity issues without blocking', () => {
  const result = runComplianceCheck(
    { bodyMarkdown: '看到这里，立刻加我微信获取康复方案。' },
    [
      {
        id: 'hard-sell',
        pattern: '立刻加我微信',
        severity: 'medium',
        message: '导流话术需要人工确认',
      },
    ]
  );

  assert.equal(result.passed, true);
  assert.deepEqual(result.issues, [
    {
      id: 'hard-sell',
      severity: 'medium',
      message: '导流话术需要人工确认',
      matchedText: '立刻加我微信',
    },
  ]);
});

test('runComplianceCheck does not crash on invalid regex patterns', () => {
  const result = runComplianceCheck(
    { bodyMarkdown: '这个手术可以彻底根治所有腰突问题。' },
    [
      {
        id: 'broken-pattern',
        pattern: '(',
        severity: 'high',
        message: '坏规则',
      },
    ]
  );

  assert.equal(result.passed, false);
  assert.deepEqual(result.issues, [
    {
      id: 'broken-pattern',
      severity: 'high',
      message: '坏规则',
      matchedText: null,
      error: 'invalid rule pattern',
    },
  ]);
});

test('runComplianceCheck applies the shipped JSON rules file', () => {
  const result = runComplianceCheck(
    {
      bodyMarkdown:
        '这个手术可以彻底根治。再不治就会瘫痪。看到这里，立刻加我微信获取方案。',
    },
    loadShippedRules()
  );

  assert.equal(result.passed, false);
  assert.deepEqual(result.issues, [
    {
      id: 'absolute-cure',
      severity: 'high',
      message: '禁止绝对化疗效表述',
      matchedText: '彻底根治',
    },
    {
      id: 'fear-marketing',
      severity: 'high',
      message: '禁止恐惧营销',
      matchedText: '再不治就会瘫痪',
    },
    {
      id: 'hard-sell',
      severity: 'medium',
      message: '导流话术需要人工确认',
      matchedText: '立刻加我微信',
    },
  ]);
});
