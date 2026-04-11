const { buildOutlinePrompt, buildDraftPrompt } = require('../llm/prompt-templates');
const { invokeJson } = require('../llm/llm-client');

function validateObject(stage, value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${stage} response must be an object`);
  }
}

function requireString(stage, value, fieldName) {
  if (value[fieldName] === undefined || value[fieldName] === null) {
    throw new Error(`${stage} response missing required field: ${fieldName}`);
  }

  if (typeof value[fieldName] !== 'string') {
    throw new Error(`${stage} response field ${fieldName} must be a string`);
  }
}

function requireArray(stage, value, fieldName) {
  if (value[fieldName] === undefined || value[fieldName] === null) {
    throw new Error(`${stage} response missing required field: ${fieldName}`);
  }

  if (!Array.isArray(value[fieldName])) {
    throw new Error(`${stage} response field ${fieldName} must be an array`);
  }
}

function requireStringArray(stage, value, fieldName) {
  requireArray(stage, value, fieldName);

  if (!value[fieldName].every((item) => typeof item === 'string')) {
    throw new Error(`${stage} response field ${fieldName} must be an array of strings`);
  }
}

function isStructuredOutlineSection(item) {
  return Boolean(
    item &&
    typeof item === 'object' &&
    !Array.isArray(item) &&
    typeof item.section === 'string' &&
    Array.isArray(item.points) &&
    item.points.every((point) => typeof point === 'string')
  );
}

function isStructuredCorePoint(item) {
  return Boolean(
    item &&
    typeof item === 'object' &&
    !Array.isArray(item) &&
    typeof item.point === 'string' &&
    (typeof item.detail === 'string' || typeof item.description === 'string')
  );
}

function requireOutlineArray(stage, value, fieldName) {
  requireArray(stage, value, fieldName);

  const items = value[fieldName];
  const isStringArray = items.every((item) => typeof item === 'string');
  const isStructuredArray = items.every((item) => isStructuredOutlineSection(item));

  if (!isStringArray && !isStructuredArray) {
    throw new Error(
      `${stage} response field ${fieldName} must be an array of strings or structured outline sections`
    );
  }
}

function requireCorePointsArray(stage, value, fieldName) {
  requireArray(stage, value, fieldName);

  const items = value[fieldName];
  const isStringArray = items.every((item) => typeof item === 'string');
  const isStructuredArray = items.every((item) => isStructuredCorePoint(item));

  if (!isStringArray && !isStructuredArray) {
    throw new Error(
      `${stage} response field ${fieldName} must be an array of strings or structured core points`
    );
  }
}

function validateOutlineResult(value) {
  validateObject('outline', value);
  requireStringArray('outline', value, 'titleOptions');
  requireString('outline', value, 'recommendedTitle');
  requireOutlineArray('outline', value, 'outline');
  requireString('outline', value, 'hook');
  requireCorePointsArray('outline', value, 'corePoints');
  requireString('outline', value, 'cta');

  return value;
}

function validateDraftResult(value) {
  validateObject('draft', value);
  requireString('draft', value, 'summary');
  requireString('draft', value, 'bodyMarkdown');
  requireString('draft', value, 'coverSubtitle');

  return value;
}

async function generateArticle({ task, assets, llmConfig, fetchImpl }) {
  const outlineResult = validateOutlineResult(
    await invokeJson(
      llmConfig,
      buildOutlinePrompt(task, assets),
      fetchImpl
    )
  );
  const draftResult = validateDraftResult(
    await invokeJson(
      llmConfig,
      buildDraftPrompt(task, outlineResult, assets),
      fetchImpl
    )
  );

  return {
    taskId: task.id,
    version: 1,
    titleOptions: outlineResult.titleOptions,
    recommendedTitle: outlineResult.recommendedTitle,
    outline: outlineResult.outline,
    hook: outlineResult.hook,
    corePoints: outlineResult.corePoints,
    cta: outlineResult.cta,
    summary: draftResult.summary,
    coverSubtitle: draftResult.coverSubtitle,
    bodyMarkdown: draftResult.bodyMarkdown,
  };
}

module.exports = {
  generateArticle,
};
