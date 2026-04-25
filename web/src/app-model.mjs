const FAILURE_NOTES = ['No open access PDF found', 'Publisher login required'];

export function createTask({ id, channel, title, sourceLabel }) {
  return {
    id,
    channel,
    title,
    sourceLabel,
    status: 'queued',
    progress: 0,
    total: channel === 'batch' ? 12 : 6,
    successCount: 0,
    failureCount: 0,
    updatedAt: 'just now',
  };
}

export function advanceTask(task) {
  if (task.status === 'queued') {
    return {
      ...task,
      status: 'running',
      progress: 38,
      updatedAt: 'just now',
    };
  }

  if (task.status === 'running') {
    if (task.channel === 'identifier') {
      return {
        ...task,
        status: 'partial',
        progress: 100,
        successCount: 4,
        failureCount: 2,
        updatedAt: 'moments ago',
      };
    }

    if (task.channel === 'batch') {
      return {
        ...task,
        status: 'completed',
        progress: 100,
        successCount: 10,
        failureCount: 2,
        updatedAt: 'moments ago',
      };
    }

    return {
      ...task,
      status: 'completed',
      progress: 100,
      successCount: 6,
      failureCount: 0,
      updatedAt: 'moments ago',
    };
  }

  return task;
}

export function buildMockResults(task) {
  const label = task.channel === 'keyword' ? 'PubMed Central' : task.channel === 'identifier' ? 'Crossref Resolver' : 'Import Queue';
  const identifierLabel = task.channel === 'keyword' ? 'PMID' : task.channel === 'identifier' ? 'DOI' : 'Batch';

  return [
    {
      id: `${task.id}-result-1`,
      taskId: task.id,
      articleTitle: `${task.title} / primary match`,
      source: label,
      identifier: `${identifierLabel}: ${task.id.toUpperCase()}`,
      fileType: 'PDF',
      status: 'success',
      note: 'Open access PDF downloaded',
    },
    {
      id: `${task.id}-result-2`,
      taskId: task.id,
      articleTitle: `${task.title} / alternate source`,
      source: 'PMC Mirror',
      identifier: `${identifierLabel}: ${task.id.toUpperCase()}-B`,
      fileType: 'ZIP',
      status: 'success',
      note: 'Supplementary archive prepared',
    },
    {
      id: `${task.id}-result-3`,
      taskId: task.id,
      articleTitle: `${task.title} / restricted publisher copy`,
      source: 'Publisher Site',
      identifier: `${identifierLabel}: ${task.id.toUpperCase()}-C`,
      fileType: 'N/A',
      status: 'failed',
      note: FAILURE_NOTES[task.channel === 'identifier' ? 1 : 0],
    },
  ];
}

export function summarizeTaskStats(tasks) {
  return tasks.reduce(
    (summary, task) => {
      summary.taskCount += 1;
      summary.successCount += task.successCount;
      summary.failureCount += task.failureCount;

      if (task.status === 'queued' || task.status === 'running') {
        summary.activeCount += 1;
      }

      return summary;
    },
    {
      taskCount: 0,
      activeCount: 0,
      successCount: 0,
      failureCount: 0,
    }
  );
}
