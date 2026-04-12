const { createTask } = require('../tasks/task-schema');

function createWebTask({ topic, contentLine }) {
  return createTask({
    topic,
    contentLine: contentLine || 'patient-education',
    sourceMode: 'hybrid',
    autoPushToWechatDraft: false,
  });
}

module.exports = {
  createWebTask,
};
