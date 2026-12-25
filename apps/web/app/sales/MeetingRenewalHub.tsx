'use client';

// WF-17 (Meeting-to-Execution Agent) & WF-18 (Renewal Management Agent)
import { useCallback, useEffect, useRef, useState } from 'react';

type ActionItem = {
  title: string;
  assignee?: string;
  priority?: string;
  due_date?: string;
  description?: string;
};

type JiraCreatedTask = {
  key: string;
  id?: string | null;
  url?: string;
  title?: string;
};

type MeetingResult = {
  file_name?: string;
  transcript?: string;
  summary?: string;
  action_items?: ActionItem[];
  calendar_event?: {
    title?: string;
    suggested_time?: string;
    notes?: string;
  } | null;
  jira_project?: string;
  n8n_dispatched?: boolean;
  jira_created_count?: number;
  jira_tasks?: JiraCreatedTask[];
  slack_sent?: boolean;
  slack_channel?: string;
  dispatch_error?: string;
  slack_error?: string | null;
};

type RenewalContract = {
  id: string;
  lifecycle_stage?: string;
  health_score?: number;
  churn_risk?: number;
  contract_id?: string;
  company_name?: string;
  contact_email?: string;
  contract_value?: number;
  contract_end_date?: string;
  renewal_status?: string;
  renewal_priority?: string;
  recommended_action?: string;
  last_renewal_reminder_at?: string;
};

export default function MeetingRenewalHub() {
  const [subTab, setSubTab] = useState<'wf17' | 'wf18'>('wf17');

  // WF-17 state
  const inputRef = useRef<HTMLInputElement>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [wf17Loading, setWf17Loading] = useState(false);
  const [wf17Result, setWf17Result] = useState<MeetingResult | null>(null);
  const [wf17Error, setWf17Error] = useState('');

  // WF-18 state
  const [contracts, setContracts] = useState<RenewalContract[]>([]);
  const [daysThreshold, setDaysThreshold] = useState(30);
  const [companyFilter, setCompanyFilter] = useState('');
  const [wf18Loading, setWf18Loading] = useState(false);
  const [wf18Result, setWf18Result] = useState<Record<string, unknown> | null>(null);
  const [wf18Error, setWf18Error] = useState('');

  const loadContracts = useCallback(async () => {
    try {
      const res = await fetch('/api/sales/duc/renewal-tracking', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        const rows: RenewalContract[] = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
        setContracts(rows);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadContracts();
  }, [loadContracts]);

  function pickAudio(f: File | null | undefined) {
    setWf17Error('');
    setWf17Result(null);
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) {
      setAudioFile(null);
      setWf17Error('File ghi âm quá lớn (tối đa 25 MB).');
      return;
    }
    setAudioFile(f);
  }

  async function runWf17() {
    if (!audioFile) return;
    setWf17Loading(true);
    setWf17Error('');
    setWf17Result(null);
    const form = new FormData();
    form.append('file', audioFile);
    try {
      const res = await fetch('/api/sales/duc/meeting-transcription', {
        method: 'POST',
        body: form,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setWf17Error(json.error || 'Không thể bóc băng file ghi âm.');
      else setWf17Result((json.data || json) as MeetingResult);
    } catch {
      setWf17Error('Không kết nối được máy chủ phân tích cuộc họp.');
    } finally {
      setWf17Loading(false);
    }
  }

  async function runWf18() {
    setWf18Loading(true);
    setWf18Error('');
    setWf18Result(null);
    try {
      const res = await fetch('/api/sales/duc/renewal-tracking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          days_threshold: Number(daysThreshold) || 30,
          company_name: companyFilter.trim() || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setWf18Error(json.error || 'Quét gia hạn hợp đồng thất bại.');
      else {
        setWf18Result((json.data || json) as Record<string, unknown>);
        await loadContracts();
      }
    } catch {
      setWf18Error('Không kết nối được tới máy chủ.');
    } finally {
      setWf18Loading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="inline-flex flex-wrap items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setSubTab('wf17')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'wf17'
                ? 'bg-[#0369a1] text-white shadow-2xs'
                : 'text-slate-600 hover:text-[#0f172a]'
            }`}
          >
            Bóc băng cuộc họp &amp; Tạo việc
          </button>

          <button
            type="button"
            onClick={() => setSubTab('wf18')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'wf18'
                ? 'bg-[#0369a1] text-white shadow-2xs'
                : 'text-slate-600 hover:text-[#0f172a]'
            }`}
          >
            Theo dõi gia hạn hợp đồng
          </button>
        </div>

        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#f8fafc] px-3 py-1.5 text-xs font-medium text-slate-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          <span>Đồng bộ trực tiếp Jira &amp; Slack</span>
        </span>
      </div>

      {/* ==================== MEETING-TO-EXECUTION ==================== */}
      {subTab === 'wf17' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#0f172a]">Trợ lý bóc băng cuộc họp</h2>
              <p className="mt-1 text-xs text-slate-500">
                Tải file ghi âm cuộc họp với khách hàng (.mp3, .wav, .m4a) để tự động bóc băng, tóm tắt, tạo đầu việc trên Jira và gửi báo cáo tới Slack.
              </p>
            </div>

            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pickAudio(e.dataTransfer.files?.[0]);
              }}
              className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#f8fafc] p-5 text-center hover:border-[#0369a1] transition-colors"
            >
              <svg className="h-8 w-8 text-[#0369a1]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
              {audioFile ? (
                <>
                  <p className="mt-2.5 text-sm font-semibold text-[#0f172a]">{audioFile.name}</p>
                  <p className="text-xs text-slate-500">{(audioFile.size / (1024 * 1024)).toFixed(2)} MB · Bấm để đổi tệp</p>
                </>
              ) : (
                <>
                  <p className="mt-2.5 text-sm font-semibold text-[#0f172a]">Chọn hoặc kéo thả tệp ghi âm vào đây</p>
                  <p className="text-xs text-slate-500 mt-0.5">Hỗ trợ MP3, WAV, M4A, OGG — tối đa 25 MB</p>
                </>
              )}
              <input
                ref={inputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.m4a,.ogg"
                className="hidden"
                onChange={(e) => pickAudio(e.target.files?.[0])}
              />
            </div>

            {wf17Error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{wf17Error}</p>}

            <button
              type="button"
              disabled={!audioFile || wf17Loading}
              onClick={runWf17}
              className="w-full rounded-lg bg-[#0369a1] hover:bg-[#075985] px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {wf17Loading ? 'Đang bóc băng & trích xuất đầu việc...' : 'Bóc băng & Tạo đầu việc hành động'}
            </button>
          </section>

          <section className="min-w-0 rounded-xl border border-slate-300/80 bg-[#eef2f6] shadow-xs overflow-hidden">
            <div className="bg-[#0f2942] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold text-white">Biên bản &amp; Đầu việc hành động</h3>
            </div>
            <div className="p-5 space-y-4">
              {!wf17Result ? (
                <p className="text-xs text-slate-500">Tải tệp ghi âm và bấm nút phân tích để xem biên bản cuộc họp.</p>
              ) : (
                <div className="space-y-4">
                  {(wf17Result.n8n_dispatched || wf17Result.dispatch_error) && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {wf17Result.n8n_dispatched ? (
                        <>
                          <span className="rounded-md border border-sky-200 bg-[#f0f9ff] px-2.5 py-1 font-semibold text-[#0369a1]">
                            Jira: Đã tạo {wf17Result.jira_created_count ?? 0} đầu việc
                          </span>
                          <span
                            className={`rounded-md border px-2.5 py-1 font-semibold ${
                              wf17Result.slack_sent
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-amber-200 bg-amber-50 text-amber-800'
                            }`}
                          >
                            {wf17Result.slack_sent
                              ? `Slack: Đã gửi ${wf17Result.slack_channel || '#all-duc-w'}`
                              : `Slack: ${wf17Result.slack_error || 'Chưa gửi được'}`}
                          </span>
                        </>
                      ) : (
                        <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 font-medium text-amber-800">
                          Chưa đồng bộ được Jira/Slack: {wf17Result.dispatch_error}
                        </span>
                      )}
                    </div>
                  )}

                  {wf17Result.summary && (
                    <div className="rounded-lg border border-sky-200 bg-[#f0f9ff] p-3.5 text-xs text-[#0f172a]">
                      <p className="font-semibold text-[#0369a1] mb-1">Tóm tắt cuộc họp</p>
                      <p className="leading-relaxed">{wf17Result.summary}</p>
                    </div>
                  )}

                  {wf17Result.action_items && wf17Result.action_items.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-600">
                        Danh sách đầu việc Jira ({wf17Result.action_items.length} việc · Dự án {wf17Result.jira_project || 'ESFLDHJA'})
                      </p>
                      {wf17Result.action_items.map((item, idx) => {
                        const createdTicket = wf17Result.jira_tasks?.[idx];
                        return (
                          <div key={idx} className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-xs space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#0f172a]">{item.title}</span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {createdTicket?.key && (
                                  <a
                                    href={createdTicket.url || '#'}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="rounded-md border border-sky-200 bg-[#f0f9ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0369a1] hover:bg-sky-100 transition-colors"
                                  >
                                    {createdTicket.key} ↗
                                  </a>
                                )}
                                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700">
                                  {item.priority || 'Medium'}
                                </span>
                              </div>
                            </div>
                            {item.description && <p className="text-slate-600">{item.description}</p>}
                            <p className="text-[11px] text-slate-500">
                              Phụ trách: <strong>{item.assignee || 'Sales Team'}</strong> · Hạn: <strong>{item.due_date || 'Trong tuần'}</strong>
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {(wf17Result.calendar_event?.title || wf17Result.calendar_event?.suggested_time) && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950 space-y-1">
                      <p className="font-semibold text-emerald-700">Đề xuất lịch Google Calendar</p>
                      {wf17Result.calendar_event.title && <p className="font-semibold">{wf17Result.calendar_event.title}</p>}
                      {wf17Result.calendar_event.suggested_time && <p>Thời gian: {wf17Result.calendar_event.suggested_time}</p>}
                      {wf17Result.calendar_event.notes && <p className="text-emerald-800">{wf17Result.calendar_event.notes}</p>}
                    </div>
                  )}

                  {wf17Result.transcript && (
                    <details className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-xs">
                      <summary className="cursor-pointer font-semibold text-slate-600">Xem toàn bộ nội dung bóc băng</summary>
                      <p className="mt-2 whitespace-pre-wrap text-slate-700 leading-relaxed">{wf17Result.transcript}</p>
                    </details>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* ==================== CONTRACT RENEWAL TRACKING ==================== */}
      {subTab === 'wf18' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#0f172a]">Quản lý gia hạn hợp đồng</h2>
              <p className="mt-1 text-xs text-slate-500">
                Quét các hợp đồng sắp hết hạn, đánh giá mức độ rủi ro và đề xuất gói ưu đãi giữ chân khách hàng.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-700">
                Ngưỡng quét sắp hết hạn (ngày)
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={daysThreshold}
                  onChange={(e) => setDaysThreshold(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:outline-none"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Lọc theo tên công ty (tùy chọn)
                <input
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  placeholder="Để trống để quét tất cả"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:outline-none"
                />
              </label>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">Hợp đồng đang theo dõi ({contracts.length})</p>
              {contracts.length === 0 ? (
                <p className="text-xs text-slate-500">Chưa có hợp đồng nào sắp hết hạn.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-auto pr-1">
                  {contracts.map((c) => (
                    <div key={c.id} className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#0f172a]">
                          {c.company_name || 'Khách hàng'} ({c.contract_id || 'N/A'})
                        </span>
                        <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#0369a1]">
                          {c.renewal_priority || c.renewal_status || 'PENDING'}
                        </span>
                      </div>
                      <p className="text-slate-600 tabular-nums">
                        Hết hạn: <strong>{c.contract_end_date || '—'}</strong> · Health: <strong>{c.health_score ?? '—'}</strong> · Giá trị: <strong>${Number(c.contract_value || 0).toLocaleString('en-US')}</strong>
                      </p>
                      {c.recommended_action && <p className="text-[#0369a1]">{c.recommended_action}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {wf18Error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{wf18Error}</p>}

            <button
              type="button"
              disabled={wf18Loading}
              onClick={runWf18}
              className="w-full rounded-lg bg-[#0369a1] hover:bg-[#075985] px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {wf18Loading ? 'Đang quét hợp đồng...' : 'Quét & Kích hoạt nhắc gia hạn'}
            </button>
          </section>

          <section className="min-w-0 rounded-xl border border-slate-300/80 bg-[#eef2f6] shadow-xs overflow-hidden">
            <div className="bg-[#0f2942] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold text-white">Báo cáo thực thi</h3>
            </div>
            <div className="p-5 space-y-4">
              {!wf18Result ? (
                <p className="text-xs text-slate-500">Bấm “Quét &amp; Kích hoạt nhắc gia hạn” để xem kết quả đánh giá rủi ro và ưu đãi gia hạn.</p>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
                    Đã hoàn tất quét hợp đồng sắp hết hạn và cập nhật kế hoạch gia hạn vào hệ thống.
                  </div>
                  <pre className="max-h-80 overflow-auto rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-[11px] text-slate-700">
                    {JSON.stringify(wf18Result, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
