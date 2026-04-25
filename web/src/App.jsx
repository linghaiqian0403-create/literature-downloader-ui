import React, { useEffect, useMemo, useState } from 'react';
import { advanceTask, buildMockResults, createTask, summarizeTaskStats } from './app-model.mjs';

const DATABASE_OPTIONS = ['PubMed', 'PMC', 'Crossref', 'Semantic Scholar'];

const STATUS_LABELS = {
  queued: '等待中',
  running: '下载中',
  completed: '已完成',
  partial: '部分成功',
  failed: '失败',
};

const FAILURE_HINTS = {
  'Publisher login required': '建议切换开放获取筛选，或改用 PMID / 文章链接重试。',
  'No open access PDF found': '建议缩小年份范围，或保留摘要后续人工补齐。',
};

function makeId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }

  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const completedKeywordTask = advanceTask(
  advanceTask(
    createTask({
      id: 'task-keyword-demo',
      channel: 'keyword',
      title: 'osteoporosis exercise therapy older adults',
      sourceLabel: '关键词检索',
    })
  )
);

const runningIdentifierTask = advanceTask(
  createTask({
    id: 'task-identifier-demo',
    channel: 'identifier',
    title: '10.1001/jama.2024.12345',
    sourceLabel: 'DOI / PMID / 链接',
  })
);

const queuedBatchTask = createTask({
  id: 'task-batch-demo',
  channel: 'batch',
  title: 'osteoporosis_seed_list_2026.csv',
  sourceLabel: '批量导入',
});

const INITIAL_TASKS = [queuedBatchTask, runningIdentifierTask, completedKeywordTask];
const INITIAL_RESULTS = [
  ...buildMockResults(completedKeywordTask),
  ...buildMockResults(runningIdentifierTask),
  ...buildMockResults(queuedBatchTask),
];

function HeroMetrics({ stats }) {
  return (
    <div className="hero-metrics">
      <article className="metric-card">
        <span className="metric-card__label">总任务数</span>
        <strong className="metric-card__value">{stats.taskCount}</strong>
        <span className="metric-card__note">三种入口共享同一条下载工作流</span>
      </article>
      <article className="metric-card">
        <span className="metric-card__label">进行中的任务</span>
        <strong className="metric-card__value">{stats.activeCount}</strong>
        <span className="metric-card__note">模拟状态流会自动推进任务队列</span>
      </article>
      <article className="metric-card metric-card--compact">
        <span className="metric-card__label">已成功抓取</span>
        <strong className="metric-card__value">{stats.successCount}</strong>
      </article>
      <article className="metric-card metric-card--compact metric-card--warning">
        <span className="metric-card__label">待人工处理</span>
        <strong className="metric-card__value">{stats.failureCount}</strong>
      </article>
    </div>
  );
}

function SourceToggleGroup({ selectedSources, onToggle }) {
  return (
    <div className="toggle-grid">
      {DATABASE_OPTIONS.map((source) => {
        const active = selectedSources.includes(source);

        return (
          <button
            key={source}
            type="button"
            className={`toggle-chip ${active ? 'is-active' : ''}`}
            onClick={() => onToggle(source)}
          >
            {source}
          </button>
        );
      })}
    </div>
  );
}

function QueuePanel({ tasks, selectedTaskId, onSelect }) {
  return (
    <section className="panel queue-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Queue</p>
          <h2>任务队列</h2>
        </div>
        <p className="panel-heading__meta">{tasks.length} active items</p>
      </div>

      <div className="task-list">
        {tasks.map((task) => (
          <button
            key={task.id}
            type="button"
            className={`task-row ${selectedTaskId === task.id ? 'is-active' : ''}`}
            onClick={() => onSelect(task.id)}
          >
            <div className="task-row__topline">
              <span className="task-row__source">{task.sourceLabel}</span>
              <span className={`status-pill status-pill--${task.status}`}>{STATUS_LABELS[task.status]}</span>
            </div>

            <h3 className="task-row__title">{task.title}</h3>

            <div className="task-row__progress">
              <div className="task-row__progress-track">
                <div className="task-row__progress-bar" style={{ width: `${task.progress}%` }} />
              </div>
              <span>{task.progress}%</span>
            </div>

            <div className="task-row__footer">
              <span>成功 {task.successCount}</span>
              <span>失败 {task.failureCount}</span>
              <span>{task.updatedAt}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

function ResultPanel({ task, results }) {
  return (
    <section className="panel result-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Results</p>
          <h2>下载结果</h2>
        </div>
        <p className="panel-heading__meta">{results.length} records</p>
      </div>

      {task ? (
        <div className="result-summary">
          <div>
            <span className="result-summary__label">当前任务</span>
            <h3>{task.title}</h3>
          </div>
          <div className="result-summary__chips">
            <span className="summary-chip">{task.sourceLabel}</span>
            <span className={`summary-chip summary-chip--${task.status}`}>{STATUS_LABELS[task.status]}</span>
          </div>
        </div>
      ) : null}

      <div className="result-list">
        {results.map((item) => (
          <article key={item.id} className="result-card">
            <div className="result-card__header">
              <div>
                <p className="result-card__title">{item.articleTitle}</p>
                <p className="result-card__meta">{item.source} · {item.identifier} · {item.fileType}</p>
              </div>
              <span className={`status-pill status-pill--${item.status}`}>{item.status === 'success' ? '成功' : '失败'}</span>
            </div>

            <p className="result-card__note">{item.note}</p>
            {item.status === 'failed' ? (
              <p className="result-card__hint">{FAILURE_HINTS[item.note] || '建议稍后重试，或改用其他入口补抓。'}</p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [searchForm, setSearchForm] = useState({
    query: '',
    sources: ['PubMed', 'PMC'],
    yearRange: '2020-2026',
    limit: 20,
    openAccessOnly: true,
  });
  const [identifierForm, setIdentifierForm] = useState({ rawInput: '' });
  const [batchForm, setBatchForm] = useState({
    fileName: 'osteoporosis_seed_list_2026.csv',
    parsedCount: 32,
    previewItems: ['10.1001/jama.2024.12345', 'PMID:39812345', 'https://example.org/paper/42'],
  });
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [results, setResults] = useState(INITIAL_RESULTS);
  const [selectedTaskId, setSelectedTaskId] = useState(INITIAL_TASKS[0].id);

  const stats = useMemo(() => summarizeTaskStats(tasks), [tasks]);
  const selectedTask = useMemo(() => tasks.find((task) => task.id === selectedTaskId) || null, [tasks, selectedTaskId]);
  const selectedResults = useMemo(
    () => results.filter((item) => item.taskId === selectedTaskId),
    [results, selectedTaskId]
  );

  useEffect(() => {
    const queuedTasks = tasks.filter((task) => task.status === 'queued');
    if (!queuedTasks.length) {
      return undefined;
    }

    const timers = queuedTasks.map((task) =>
      window.setTimeout(() => {
        setTasks((current) => current.map((item) => (item.id === task.id ? advanceTask(item) : item)));
      }, 700)
    );

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [tasks]);

  useEffect(() => {
    const runningTasks = tasks.filter((task) => task.status === 'running');
    if (!runningTasks.length) {
      return undefined;
    }

    const timers = runningTasks.map((task) =>
      window.setTimeout(() => {
        setTasks((current) => current.map((item) => (item.id === task.id ? advanceTask(item) : item)));
      }, 1800)
    );

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [tasks]);

  function toggleSource(source) {
    setSearchForm((current) => {
      const hasSource = current.sources.includes(source);
      const nextSources = hasSource ? current.sources.filter((item) => item !== source) : [...current.sources, source];

      return {
        ...current,
        sources: nextSources.length ? nextSources : [source],
      };
    });
  }

  function handleLaunchTask(channel, title, sourceLabel) {
    if (!title.trim()) {
      return;
    }

    const task = createTask({
      id: makeId('task'),
      channel,
      title: title.trim(),
      sourceLabel,
    });

    setTasks((current) => [task, ...current]);
    setResults((current) => [...buildMockResults(task), ...current]);
    setSelectedTaskId(task.id);
  }

  function handleSearchLaunch() {
    const sourceLabel = searchForm.sources.join(', ');
    handleLaunchTask('keyword', `${searchForm.query} · ${sourceLabel}`, '关键词检索');
  }

  function handleIdentifierLaunch() {
    const lines = identifierForm.rawInput
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);

    handleLaunchTask('identifier', lines[0] || '', 'DOI / PMID / 链接');
  }

  function handleBatchLaunch() {
    setBatchForm({
      fileName: 'bone-health-import-list.xlsx',
      parsedCount: 48,
      previewItems: ['10.1016/j.bone.2024.09.100', 'PMID:40192833', 'https://example.org/fulltext/777'],
    });

    handleLaunchTask('batch', 'bone-health-import-list.xlsx', '批量导入');
  }

  return (
    <main className="literature-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="hero-eyebrow">Research Workflow Console</p>
          <h1>文献自动下载统一控制台</h1>
          <p className="hero-description">
            一个界面同时处理关键词检索、DOI / PMID / 链接直下与批量导入。当前版本为高保真前端原型，重点验证任务流、结果展示与失败反馈。
          </p>

          <div className="system-strip">
            <span>Simulation Mode</span>
            <span>未连接真实下载服务</span>
            <span>状态流由前端本地驱动</span>
          </div>
        </div>

        <HeroMetrics stats={stats} />
      </section>

      <section className="workspace-grid">
        <section className="launcher-column">
          <article className="launcher-card">
            <div className="launcher-card__header">
              <p className="section-kicker">Search Intake</p>
              <h2>关键词检索下载</h2>
              <p>从数据库侧发起检索与筛选，更适合新课题起始阶段的大盘抓取。</p>
            </div>

            <label className="field-label" htmlFor="query-input">检索主题</label>
            <textarea
              id="query-input"
              className="surface-input surface-input--tall"
              value={searchForm.query}
              onChange={(event) => setSearchForm((current) => ({ ...current, query: event.target.value }))}
              placeholder="例如：osteoporosis exercise therapy older adults"
            />

            <label className="field-label">检索来源</label>
            <SourceToggleGroup selectedSources={searchForm.sources} onToggle={toggleSource} />

            <div className="field-row">
              <div>
                <label className="field-label" htmlFor="year-range">年份范围</label>
                <input
                  id="year-range"
                  className="surface-input"
                  value={searchForm.yearRange}
                  onChange={(event) => setSearchForm((current) => ({ ...current, yearRange: event.target.value }))}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="limit-input">最大数量</label>
                <input
                  id="limit-input"
                  className="surface-input"
                  type="number"
                  min="1"
                  max="200"
                  value={searchForm.limit}
                  onChange={(event) => setSearchForm((current) => ({ ...current, limit: Number(event.target.value) || 1 }))}
                />
              </div>
            </div>

            <label className="switch-row">
              <input
                type="checkbox"
                checked={searchForm.openAccessOnly}
                onChange={(event) => setSearchForm((current) => ({ ...current, openAccessOnly: event.target.checked }))}
              />
              <span>仅开放获取</span>
            </label>

            <button type="button" className="action-button" onClick={handleSearchLaunch}>
              开始检索下载
            </button>
          </article>

          <article className="launcher-card launcher-card--accent">
            <div className="launcher-card__header">
              <p className="section-kicker">Direct Grab</p>
              <h2>DOI / PMID / 链接下载</h2>
              <p>直接粘贴标识符或链接，快速创建单篇或小批量补抓任务。</p>
            </div>

            <label className="field-label" htmlFor="identifier-input">标识符列表</label>
            <textarea
              id="identifier-input"
              className="surface-input surface-input--tall"
              value={identifierForm.rawInput}
              onChange={(event) => setIdentifierForm({ rawInput: event.target.value })}
              placeholder={'10.1001/jama.2024.12345\nPMID:39812345\nhttps://example.org/fulltext/42'}
            />

            <div className="inline-note-grid">
              <span className="inline-note">自动识别 DOI / PMID / URL</span>
              <span className="inline-note">一行一个输入项</span>
            </div>

            <button type="button" className="action-button action-button--dark" onClick={handleIdentifierLaunch}>
              加入下载队列
            </button>
          </article>

          <article className="launcher-card launcher-card--soft">
            <div className="launcher-card__header">
              <p className="section-kicker">Batch Loader</p>
              <h2>批量导入下载</h2>
              <p>适合把整理好的 Excel、CSV、TXT 列表一次性装入统一任务池。</p>
            </div>

            <div className="dropzone">
              <p className="dropzone__title">拖拽 CSV / TXT / Excel 到这里</p>
              <p className="dropzone__body">当前版本仅模拟解析流程，会展示拟真的预览条目与任务状态。</p>
            </div>

            <div className="import-preview">
              <div className="import-preview__summary">
                <span>{batchForm.fileName}</span>
                <strong>已解析 {batchForm.parsedCount} 条</strong>
              </div>
              <ul>
                {batchForm.previewItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <button type="button" className="action-button action-button--soft" onClick={handleBatchLaunch}>
              模拟导入并下载
            </button>
          </article>
        </section>

        <section className="results-column">
          <QueuePanel tasks={tasks} selectedTaskId={selectedTaskId} onSelect={setSelectedTaskId} />
          <ResultPanel task={selectedTask} results={selectedResults} />
        </section>
      </section>
    </main>
  );
}
