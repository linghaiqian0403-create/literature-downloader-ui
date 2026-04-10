const { randomUUID } = require('crypto');

function createTask(input) {
  if (!input || !input.topic) {
    throw new Error('topic is required');
  }

  if (!['patient-education', 'doctor-brand'].includes(input.contentLine)) {
    throw new Error('contentLine must be patient-education or doctor-brand');
  }

  if (!['asset', 'hot', 'hybrid'].includes(input.sourceMode)) {
    throw new Error('sourceMode must be asset, hot, or hybrid');
  }

  return {
    id: `task-${Date.now()}-${randomUUID()}`,
    topic: input.topic,
    contentLine: input.contentLine,
    sourceMode: input.sourceMode,
    audience: input.audience || defaultAudience(input.contentLine),
    goal: input.goal || 'push-to-wechat-draft',
    style: input.style || defaultStyle(input.contentLine),
    wordCountRange: input.wordCountRange || '1200-1800',
    reviewMode: input.reviewMode || 'outline-first',
    autoPushToWechatDraft: Boolean(input.autoPushToWechatDraft),
    thumbMediaId: input.thumbMediaId || null,
    coverImagePath: input.coverImagePath || null,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
}

function defaultAudience(contentLine) {
  return contentLine === 'doctor-brand' ? '潜在患者及家属' : '围手术期患者与家属';
}

function defaultStyle(contentLine) {
  return contentLine === 'doctor-brand' ? 'professional-warm' : 'clear-reassuring';
}

module.exports = {
  createTask,
};
