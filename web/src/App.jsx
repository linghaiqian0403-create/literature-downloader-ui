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

export default function App() {
  const [topic, setTopic] = useState('');
  const [contentLine, setContentLine] = useState(DEFAULT_CONTENT_LINE);
  const [previewResult, setPreviewResult] = useState(null);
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
    setStatus('正在推送到草稿箱...');
    setIsPushing(true);

    try {
      const payload = await postJson('/api/articles/push', {
        draft: previewResult.draft,
      });

      setStatus(`推送成功，mediaId：${payload.pushResult.mediaId}`);
    } catch (caughtError) {
      setError(caughtError.message);
      setStatus('推送失败');
    } finally {
      setIsPushing(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <section className="grid gap-8 lg:grid-cols-[360px,1fr]">
        <div className="rounded-3xl bg-white/90 p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.3em] text-rose-600">Local article draft studio</p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900">微信文章助手</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">输入文章主题，先生成预览，再手动推送到草稿箱。</p>

          <label className="mt-6 block text-sm font-medium text-slate-700" htmlFor="topic-input">
            文章主题
          </label>
          <textarea
            id="topic-input"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            className="mt-2 min-h-32 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-500"
            placeholder="例如：骨质疏松患者摔倒后为什么容易骨折"
          />

          <label className="mt-5 block text-sm font-medium text-slate-700" htmlFor="content-line-select">
            内容线
          </label>
          <select
            id="content-line-select"
            value={contentLine}
            onChange={(event) => setContentLine(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-500"
          >
            <option value="patient-education">patient-education</option>
            <option value="doctor-brand">doctor-brand</option>
          </select>

          <button
            type="button"
            onClick={handlePreview}
            disabled={!topic.trim() || isGenerating}
            className="mt-6 w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isGenerating ? '生成中...' : '生成预览'}
          </button>

          <button
            type="button"
            onClick={handlePush}
            disabled={!canPush || isPushing}
            className="mt-3 w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            {isPushing ? '推送中...' : '推送到草稿箱'}
          </button>

          <p className="mt-4 min-h-6 text-sm text-slate-500">{status}</p>
          {error ? <p className="mt-2 text-sm text-rose-600">{error}</p> : null}
        </div>

        <div className="rounded-3xl bg-white/90 p-6 shadow-sm ring-1 ring-slate-200">
          {previewResult?.draft ? (
            <>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Preview</p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-900">{previewResult.draft.recommendedTitle}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">{previewResult.draft.summary}</p>
              <article
                className="prose prose-slate mt-8 max-w-none"
                dangerouslySetInnerHTML={{ __html: previewResult.draft.bodyHtml }}
              />
            </>
          ) : (
            <div className="flex min-h-[480px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 text-center text-sm leading-7 text-slate-500">
              生成后这里会显示推荐标题、摘要和正文预览。
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
