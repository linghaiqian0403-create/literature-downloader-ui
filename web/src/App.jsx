import React, { useMemo, useState } from 'react';

const DEFAULT_CONTENT_LINE = 'patient-education';

async function postJson(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error?.message || '请求失败');
  }

  return payload;
}

function StatusBanner({ status, error }) {
  if (error) {
    return (
      <div className="system-card system-card--error">
        <p className="system-card__title">系统状态</p>
        <p className="system-card__body">{error}</p>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="system-card system-card--neutral">
        <p className="system-card__title">系统状态</p>
        <p className="system-card__body">请先输入主题并点击生成预览。</p>
        <p className="system-card__next-step">下一步建议：输入主题后点击生成预览。</p>
      </div>
    );
  }

  const isPreviewSuccess = status === '预览生成成功';
  const isPushSuccess = status === '推送成功';
  const toneClass = isPreviewSuccess || isPushSuccess ? 'system-card--success' : 'system-card--neutral';
  let nextStep = '';

  if (isPreviewSuccess) {
    nextStep = '下一步建议：请检查右侧内容后再决定是否推送。';
  }

  if (isPushSuccess) {
    nextStep = '下一步建议：请在公众号后台继续排版或安排发布。';
  }

  return (
    <div className={`system-card ${toneClass}`}>
      <p className="system-card__title">系统状态</p>
      <p className="system-card__body">{status}</p>
      {nextStep ? <p className="system-card__next-step">{nextStep}</p> : null}
    </div>
  );
}

export default function App() {
  const [topic, setTopic] = useState('');
  const [contentLine, setContentLine] = useState(DEFAULT_CONTENT_LINE);
  const [previewResult, setPreviewResult] = useState(null);
  const [pushResult, setPushResult] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPushing, setIsPushing] = useState(false);

  const canPush = useMemo(() => Boolean(previewResult?.draft), [previewResult]);

  async function handlePreview() {
    if (!topic.trim()) {
      return;
    }

    setError('');
    setPushResult(null);
    setStatus('正在生成预览...');
    setPreviewResult(null);
    setIsGenerating(true);

    try {
      const payload = await postJson('/api/articles/preview', {
        topic,
        contentLine,
      });

      setPreviewResult(payload);
      setStatus('预览生成成功');
    } catch (caughtError) {
      setError(caughtError.message);
      setStatus('生成失败');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handlePush() {
    if (!previewResult?.draft) {
      return;
    }

    setError('');
    setPushResult(null);
    setStatus('正在推送到草稿箱...');
    setIsPushing(true);

    try {
      const payload = await postJson('/api/articles/push', {
        draft: previewResult.draft,
      });

      setPushResult(payload.pushResult);
      setStatus('推送成功');
    } catch (caughtError) {
      setError(caughtError.message);
      setStatus('推送失败');
    } finally {
      setIsPushing(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="mb-8 rounded-[28px] border border-sky-100 bg-white/90 px-8 py-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
        <p className="text-sm font-medium tracking-[0.24em] text-sky-700">内容工作台</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">微信文章助手</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          生成预览并确认后推送到草稿箱，适合医疗内容团队在本地快速完成文章生产。
        </p>
      </header>

      <div className="editorial-workbench-grid grid gap-6 xl:grid-cols-[380px,minmax(0,1fr)] xl:items-start">
        <aside className="operations-console rounded-[28px] border border-slate-200 bg-white/95 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.06)] lg:p-6">
          <div className="space-y-5">
            <section className="rounded-[24px] border border-slate-200 bg-slate-50/70 p-5">
              <p className="text-xs font-semibold tracking-[0.28em] text-sky-700">操作面板</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">内容生成流程</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">从主题到草稿箱的三步流程</p>
            </section>

            <section className="workflow-step rounded-[24px] border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-4">
                <div className="workflow-step__number">1</div>
                <div className="min-w-0 flex-1">
                  <span className="sr-only">第一步：填写主题</span>
                  <p className="text-sm font-semibold text-slate-900">1 填写主题</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">建议直接输入患者会搜索的问题，方便生成更像真实问答场景的选题。</p>
                </div>
              </div>
              <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor="topic-input">
                文章主题
              </label>
              <textarea
                id="topic-input"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                className="mt-2 min-h-32 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                placeholder="例如：骨质疏松患者摔倒后为什么容易骨折"
              />
              <p className="mt-2 text-xs leading-6 text-slate-500">建议直接输入患者会搜索的问题。</p>
            </section>

            <section className="workflow-step rounded-[24px] border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-4">
                <div className="workflow-step__number">2</div>
                <div className="min-w-0 flex-1">
                  <span className="sr-only">第二步：生成预览</span>
                  <p className="text-sm font-semibold text-slate-900">2 生成预览</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">选择内容线后生成预览，先完成右侧内容校对，再决定是否进入推送。</p>
                </div>
              </div>
              <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor="content-line-select">
                内容线
              </label>
              <select
                id="content-line-select"
                value={contentLine}
                onChange={(event) => setContentLine(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              >
                <option value="patient-education">patient-education</option>
                <option value="doctor-brand">doctor-brand</option>
              </select>
              <p className="mt-2 text-xs leading-6 text-slate-500">
                patient-education 适合患者科普，doctor-brand 适合医生个人品牌内容。
              </p>
              <button
                type="button"
                onClick={handlePreview}
                disabled={!topic.trim() || isGenerating}
                className="action-button action-button--primary mt-4 w-full"
              >
                {isGenerating ? '生成中...' : '生成预览'}
              </button>
              <p className="mt-3 text-sm font-medium text-sky-900">生成标题、摘要与正文预览</p>
              <p className="mt-2 text-xs leading-6 text-slate-500">生成完成后将自动刷新右侧稿件预览。</p>
            </section>

            <section className="workflow-step rounded-[24px] border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-4">
                <div className="workflow-step__number workflow-step__number--emerald">3</div>
                <div className="min-w-0 flex-1">
                  <span className="sr-only">第三步：确认推送</span>
                  <p className="text-sm font-semibold text-slate-900">3 确认推送</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">确认右侧内容无误后再推送</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handlePush}
                disabled={!canPush || isPushing}
                className="action-button action-button--secondary mt-4 w-full"
              >
                {isPushing ? '推送中...' : '推送到草稿箱'}
              </button>
              <p className="mt-3 text-sm text-slate-500">完成校对后再执行草稿箱推送</p>
              <p className="mt-2 text-xs leading-6 text-slate-500">预览确认后再执行推送操作。</p>
            </section>

            <StatusBanner status={status} error={error} />
          </div>
        </aside>

        <section className="editorial-preview-shell space-y-5">
          {pushResult ? (
            <div className="system-card system-card--success">
              <p className="system-card__title">执行结果</p>
              <span className="sr-only">推送结果</span>
              <p className="system-card__body">已成功推送到微信公众号草稿箱</p>
              <p className="system-card__meta">mediaId：{pushResult.mediaId}</p>
              <p className="system-card__next-step">下一步建议：请在公众号后台继续排版或安排发布。</p>
            </div>
          ) : null}

          <div className="editorial-preview-card rounded-[32px] border border-slate-200 bg-white/95 p-7 shadow-[0_24px_80px_rgba(15,23,42,0.08)] lg:p-10">
            <div className="editorial-header flex flex-col gap-6 border-b border-slate-100 pb-7 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
              <div className="max-w-3xl">
                <p className="text-[11px] font-medium tracking-[0.28em] text-slate-400">稿件预览</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 lg:text-[2.5rem]">当前草稿预览</h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
                  稿件已生成，可按刊物视角检查版式层级与阅读节奏
                </p>
              </div>
              <div className="max-w-sm rounded-[24px] border border-sky-100 bg-sky-50/90 px-5 py-4 text-sm text-sky-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
                <p className="text-xs font-semibold tracking-[0.18em] text-sky-700">校对顺序</p>
                <p className="mt-3 font-medium leading-7">请在推送前检查标题、摘要和正文排版</p>
                <p className="mt-2 leading-7 text-sky-800">先看标题层级，再检查导语与正文的阅读节奏</p>
                <p className="mt-3 text-xs leading-6 text-sky-700/90">适合按刊物首屏的阅读顺序完成最后确认</p>
              </div>
            </div>

            {previewResult?.draft ? (
              <div className="mt-10 space-y-10 lg:space-y-12">
                <header className="max-w-3xl space-y-4 lg:space-y-5">
                  <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">文章标题</p>
                  <h3 className="text-4xl font-semibold leading-[1.15] tracking-tight text-slate-900 lg:text-[2.75rem]">
                    {previewResult.draft.recommendedTitle}
                  </h3>
                </header>

                <section className="editorial-lead max-w-3xl rounded-[28px] border border-slate-200 bg-slate-50/80 p-6 lg:p-8">
                  <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">导语摘要</p>
                  <p className="mt-4 text-base leading-8 text-slate-700">{previewResult.draft.summary}</p>
                </section>

                <section className="editorial-divider pt-4 lg:pt-6">
                  <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">正文内容</p>
                  <article
                    className="medical-article medical-article--editorial prose prose-slate mt-6 max-w-none lg:mt-8"
                    dangerouslySetInnerHTML={{ __html: previewResult.draft.bodyHtml }}
                  />
                </section>
              </div>
            ) : (
                  <div className="editorial-preview-empty-state mt-8 flex min-h-[560px] items-center justify-center rounded-[28px] border border-dashed border-slate-300 bg-slate-50/80 px-8 text-center text-sm leading-8 text-slate-500 lg:px-14">
                    生成预览后，这里会显示标题、导语摘要和正文内容，便于你检查导语与正文的阅读节奏。
                  </div>
                )}
          </div>
        </section>
      </div>
    </main>
  );
}
