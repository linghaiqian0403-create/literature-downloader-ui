const path = require('path');

const { ensureDir, readJson, writeJson } = require('../shared/file-utils');

async function saveTask(tasksDir, task) {
  await ensureDir(tasksDir);
  await writeJson(path.join(tasksDir, `${task.id}.json`), task);
}

async function loadTask(tasksDir, taskId) {
  return readJson(path.join(tasksDir, `${taskId}.json`));
}

module.exports = {
  saveTask,
  loadTask,
};
