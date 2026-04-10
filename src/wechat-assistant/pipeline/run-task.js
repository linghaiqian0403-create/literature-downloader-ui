const path = require('path');

const { generateArticle } = require('./generate-article');
const { runComplianceCheck } = require('./compliance-check');
const { renderWechatHtml } = require('./html-renderer');
const { saveTask } = require('../tasks/task-store');
const { readJson, writeJson } = require('../shared/file-utils');
const {
  createWechatDraft,
  getWechatAccessToken,
} = require('../wechat/wechat-draft-api');

async function runTask({ config, task, assets, logger, fetchImpl = fetch }) {
  await saveTask(config.tasksDir, task);

  const draft = await generateArticle({
    task,
    assets,
    llmConfig: config.llm,
    fetchImpl,
  });
  const rules = await readJson(config.complianceRulesFile, []);
  const compliance = runComplianceCheck(draft, rules);

  if (!compliance.passed) {
    await logger.warn('compliance blocked draft', {
      taskId: task.id,
      issues: compliance.issues,
    });
    await writeJson(path.join(config.draftsDir, `${task.id}.json`), {
      ...draft,
      complianceReport: compliance,
      status: 'blocked',
    });

    return { status: 'blocked', draft, compliance };
  }

  const html = renderWechatHtml(draft.bodyMarkdown, {
    contentLine: task.contentLine,
  });
  const savedDraft = {
    ...draft,
    bodyHtml: html,
    complianceReport: compliance,
    status: 'approved',
  };

  await writeJson(path.join(config.draftsDir, `${task.id}.json`), savedDraft);

  if (!shouldPushToWechat(task)) {
    await logger.info('draft approved without push', { taskId: task.id });
    return { status: 'approved', draft: savedDraft, compliance };
  }

  const accessToken = await getWechatAccessToken(config.wechat, fetchImpl);
  const pushResult = await createWechatDraft(
    {
      accessToken,
      title: draft.recommendedTitle,
      author: config.wechat.defaultAuthor,
      digest: draft.summary,
      content: html,
    },
    fetchImpl
  );

  await logger.info('draft pushed to wechat', {
    taskId: task.id,
    mediaId: pushResult.mediaId,
  });

  const pushedDraft = {
    ...savedDraft,
    status: 'pushed',
    pushResult,
  };

  await writeJson(path.join(config.draftsDir, `${task.id}.json`), pushedDraft);

  return { status: 'pushed', draft: pushedDraft, compliance, pushResult };
}

function shouldPushToWechat(task) {
  return Boolean(task.autoPushToWechatDraft);
}

module.exports = {
  runTask,
};
