import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createTask,
  advanceTask,
  buildMockResults,
  summarizeTaskStats,
} from './app-model.mjs';

test('createTask builds a queued task with readable defaults', () => {
  const task = createTask({
    id: 'task-101',
    channel: 'identifier',
    title: '10.1001/jama.2024.12345',
    sourceLabel: 'DOI / PMID / 链接',
  });

  assert.equal(task.status, 'queued');
  assert.equal(task.progress, 0);
  assert.equal(task.total, 6);
  assert.equal(task.failureCount, 0);
  assert.equal(task.updatedAt, 'just now');
});

test('advanceTask moves queued tasks to running and then completion states', () => {
  const queuedTask = createTask({
    id: 'task-202',
    channel: 'keyword',
    title: 'osteoporosis exercise therapy',
    sourceLabel: '关键词检索',
  });

  const runningTask = advanceTask(queuedTask);
  const completedTask = advanceTask(runningTask);

  assert.equal(runningTask.status, 'running');
  assert.equal(runningTask.progress, 38);
  assert.equal(completedTask.status, 'completed');
  assert.equal(completedTask.progress, 100);
  assert.equal(completedTask.successCount, 6);
});

test('advanceTask gives identifier tasks a partial completion outcome', () => {
  const queuedTask = createTask({
    id: 'task-303',
    channel: 'identifier',
    title: 'PMID:39812345',
    sourceLabel: 'DOI / PMID / 链接',
  });

  const partialTask = advanceTask(advanceTask(queuedTask));

  assert.equal(partialTask.status, 'partial');
  assert.equal(partialTask.failureCount, 2);
  assert.equal(partialTask.successCount, 4);
});

test('buildMockResults returns a mix of success and failure rows per task', () => {
  const task = createTask({
    id: 'task-404',
    channel: 'batch',
    title: 'Imported 32 identifiers',
    sourceLabel: '批量导入',
  });

  const results = buildMockResults(task);

  assert.equal(results.length, 3);
  assert.equal(results[0].taskId, 'task-404');
  assert.equal(results[0].status, 'success');
  assert.equal(results[2].status, 'failed');
  assert.match(results[2].note, /No open access PDF found|Publisher login required/);
});

test('summarizeTaskStats totals queued success and failure counts', () => {
  const tasks = [
    {
      id: 'task-1',
      status: 'completed',
      successCount: 12,
      failureCount: 1,
    },
    {
      id: 'task-2',
      status: 'running',
      successCount: 4,
      failureCount: 0,
    },
    {
      id: 'task-3',
      status: 'partial',
      successCount: 7,
      failureCount: 2,
    },
  ];

  assert.deepEqual(summarizeTaskStats(tasks), {
    taskCount: 3,
    activeCount: 1,
    successCount: 23,
    failureCount: 3,
  });
});
