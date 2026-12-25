'use client';

import { useState } from 'react';

export default function AIInsights() {
  const [insights, setInsights] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function analyze() {
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/dashboard/insights', {
        method: 'POST',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.error === 'string'
            ? result.error
            : 'Không thể phân tích dữ liệu qua AI'
        );
      }

      const content = result.data?.insights ?? result.insights;

      if (typeof content !== 'string' || !content.trim()) {
        throw new Error('AI không trả về nội dung phân tích');
      }

      setInsights(content);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Có lỗi xảy ra trong quá trình AI phân tích'
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyInsights() {
    if (!insights) return;
    try {
      await navigator.clipboard.writeText(insights);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  function formatAIOutput(text: string) {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-2" />;

      if (trimmed.startsWith('### ') || trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
        const title = trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, '');
        return (
          <h4
            key={idx}
            className="mt-5 mb-2.5 text-xs font-extrabold uppercase tracking-wider text-indigo-950 flex items-center gap-2 bg-[#f0f9ff]/70 px-3 py-1.5 rounded-lg border border-indigo-100"
          >
            <span className="h-2 w-2 rounded-full bg-[#0369a1] inline-block" />
            <span>{title}</span>
          </h4>
        );
      }

      if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\.\s/.test(trimmed)) {
        const item = trimmed.replace(/^([-*]|\d+\.)\s*/, '').replace(/\*\*/g, '');
        return (
          <div key={idx} className="flex items-start gap-2.5 my-2 text-xs sm:text-sm text-slate-700 pl-1">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0369a1] shrink-0" />
            <span className="leading-relaxed">{item}</span>
          </div>
        );
      }

      return (
        <p key={idx} className="my-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
          {trimmed.replace(/\*\*/g, '')}
        </p>
      );
    });
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h3 className="text-base font-bold tracking-tight text-[#0f172a]">
            Phân tích hiệu suất &amp; Đề xuất hành động bằng AI
          </h3>
          <p className="text-xs sm:text-sm text-slate-500">
            Quét toàn bộ dữ liệu phễu bán hàng, phát hiện điểm nghẽn và gợi ý các khách hàng cần ưu tiên chăm sóc.
          </p>
        </div>

        <button
          type="button"
          onClick={analyze}
          disabled={loading}
          className="inline-flex shrink-0 whitespace-nowrap items-center justify-center gap-2 rounded-lg bg-[#0369a1] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#075985] transition-colors disabled:opacity-60 cursor-pointer"
        >
          {loading ? 'Đang phân tích dữ liệu...' : insights ? 'Phân tích lại' : 'Tạo báo cáo phân tích AI'}
        </button>
      </div>

      {loading && (
        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-2.5 animate-pulse">
          <div className="h-3.5 w-56 rounded bg-slate-200" />
          <div className="h-3 w-full rounded bg-slate-200" />
          <div className="h-3 w-5/6 rounded bg-slate-200" />
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {insights && !loading && (
        <div className="mt-5 rounded-lg border border-slate-200 bg-[#f8fafc] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 mb-4">
            <h4 className="text-sm font-semibold text-[#0f172a]">
              Khuyến nghị hành động ưu tiên
            </h4>
            <button
              type="button"
              onClick={copyInsights}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {copied ? 'Đã sao chép' : 'Sao chép'}
            </button>
          </div>
          <div className="max-w-none">{formatAIOutput(insights)}</div>
        </div>
      )}
    </section>
  );
}
