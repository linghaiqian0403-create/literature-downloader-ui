const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');

const { createTask } = require('../../src/wechat-assistant/tasks/task-schema');
const { loadTask, saveTask } = require('../../src/wechat-assistant/tasks/task-store');

async function makeTempDir() {
  return fs.mkdtemp(path.join(os.tmpdir(), 'wechat-assistant-task3-'));
}

test('createTask builds a doctor-brand task with defaults', () => {
  const task = createTask({
    topic: '清明后门诊量增加，讲老年骨折误区',
    contentLine: 'doctor-brand',
    sourceMode: 'hybrid',
  });

  assert.match(task.id, /^task-\d+-[0-9a-f-]+$/);
  assert.equal(task.topic, '清明后门诊量增加，讲老年骨折误区');
  assert.equal(task.contentLine, 'doctor-brand');
  assert.equal(task.sourceMode, 'hybrid');
  assert.equal(task.audience, '潜在患者及家属');
  assert.equal(task.goal, 'push-to-wechat-draft');
  assert.equal(task.style, 'professional-warm');
  assert.equal(task.wordCountRange, '1200-1800');
  assert.equal(task.reviewMode, 'outline-first');
  assert.equal(task.autoPushToWechatDraft, false);
  assert.equal(task.status, 'pending');
  assert.match(task.createdAt, /^\d{4}-\d{2}-\d{2}T/);
});

test('createTask rejects unsupported content lines', () => {
  assert.throws(
    () => createTask({ topic: '术后康复提醒', contentLine: 'brand', sourceMode: 'asset' }),
    /contentLine must be patient-education or doctor-brand/
  );
});

test('createTask preserves optional wechat cover fields', () => {
  const task = createTask({
    topic: '腰椎术后多久能下床',
    contentLine: 'patient-education',
    sourceMode: 'hybrid',
    thumbMediaId: 'thumb-123',
    coverImagePath: '/tmp/cover.jpg',
  });

  assert.equal(task.thumbMediaId, 'thumb-123');
  assert.equal(task.coverImagePath, '/tmp/cover.jpg');
});

test('saveTask and loadTask persist a task JSON file', async () => {
  const rootDir = await makeTempDir();
  const tasksDir = path.join(rootDir, 'tasks');
  const task = createTask({
    topic: '术后第一周怎么活动',
    contentLine: 'patient-education',
    sourceMode: 'asset',
    autoPushToWechatDraft: true,
  });

  await saveTask(tasksDir, task);

  const loadedTask = await loadTask(tasksDir, task.id);
  const filePath = path.join(tasksDir, `${task.id}.json`);
  const raw = JSON.parse(await fs.readFile(filePath, 'utf8'));

  assert.deepEqual(loadedTask, task);
  assert.deepEqual(raw, task);
});

test('createTask generates unique ids and prevents same-millisecond overwrites', async () => {
  const rootDir = await makeTempDir();
  const tasksDir = path.join(rootDir, 'tasks');
  const originalNow = Date.now;

  Date.now = () => 1712700000000;

  try {
    const firstTask = createTask({
      topic: '第一次任务',
      contentLine: 'patient-education',
      sourceMode: 'asset',
    });
    const secondTask = createTask({
      topic: '第二次任务',
      contentLine: 'patient-education',
      sourceMode: 'asset',
    });

    assert.notEqual(firstTask.id, secondTask.id);

    await saveTask(tasksDir, firstTask);
    await saveTask(tasksDir, secondTask);

    const taskFiles = await fs.readdir(tasksDir);

    assert.equal(taskFiles.length, 2);
    assert.deepEqual(await loadTask(tasksDir, firstTask.id), firstTask);
    assert.deepEqual(await loadTask(tasksDir, secondTask.id), secondTask);
  } finally {
    Date.now = originalNow;
  }
});
