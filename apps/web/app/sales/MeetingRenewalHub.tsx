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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('wf17')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              subTab === 'wf17'
                ? 'bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            <span>🎙️</span>
            <span>Bóc Băng Cuộc Họp → Jira &amp; Lịch</span>
            <span className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${subTab === 'wf17' ? 'bg-white/20 text-white' : 'bg-white text-slate-600'}`}>
              WF-17
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('wf18')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              subTab === 'wf18'
                ? 'bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            <span>🗓️</span>
            <span>Theo Dõi Gia Hạn Hợp Đồng</span>
            <span className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${subTab === 'wf18' ? 'bg-white/20 text-white' : 'bg-white text-slate-600'}`}>
              WF-18
            </span>
          </button>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Đồng bộ trực tiếp Jira Cloud &amp; Slack #all-duc-w</span>
        </div>
      </div>

      {/* ==================== WF-17: MEETING-TO-EXECUTION ==================== */}
      {subTab === 'wf17' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">Trợ Lý Bóc Băng Cuộc Họp AI (WF-17)</h2>
              <p className="text-sm text-slate-600">
                Tải file ghi âm cuộc họp với khách hàng (.mp3, .wav, .m4a) — AI tự bóc băng (Groq Whisper), tóm tắt, tự động tạo Issue thật trên Jira Cloud và gửi biên bản tới Slack #all-duc-w.
              </p>
            </div>

            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pickAudio(e.dataTransfer.files?.[0]);
              }}
              className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center hover:border-rose-500"
            >
              {audioFile ? (
                <>
                  <span className="text-3xl">🎵</span>
                  <p className="mt-2 text-sm font-bold text-slate-800">{audioFile.name}</p>
                  <p className="text-xs text-slate-500">{(audioFile.size / (1024 * 1024)).toFixed(2)} MB — Bấm để đổi file</p>
                </>
              ) : (
                <>
                  <span className="text-3xl">🎙️</span>
                  <p className="mt-2 text-sm font-semibold text-slate-700">Bấm để chọn hoặc kéo thả file ghi âm vào đây</p>
                  <p className="text-xs text-slate-500">Hỗ trợ MP3, WAV, M4A, OGG — tối đa 25 MB</p>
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

            {wf17Error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{wf17Error}</p>}

            <button
              type="button"
              disabled={!audioFile || wf17Loading}
              onClick={runWf17}
              className="w-full rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 px-4 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-50"
            >
              {wf17Loading ? 'AI đang bóc băng & trích xuất Action Items…' : '🎙️ Bóc Băng & Tạo Task Hành Động (WF-17)'}
            </button>
          </section>

          <section className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">Biên bản &amp; Action Items</h3>
            {!wf17Result ? (
              <p className="text-sm text-slate-500">Chưa có kết quả. Tải file ghi âm và bấm nút phân tích để xem biên bản cuộc họp.</p>
            ) : (
              <div className="space-y-4">
                {(wf17Result.n8n_dispatched || wf17Result.dispatch_error) && (
                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    {wf17Result.n8n_dispatched ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-blue-700 ring-1 ring-blue-200">
                          📌 Jira: Đã tạo {wf17Result.jira_created_count ?? 0} task
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ring-1 ${
                            wf17Result.slack_sent
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                              : 'bg-amber-50 text-amber-800 ring-amber-200'
                          }`}
                        >
                          {wf17Result.slack_sent
                            ? `✅ Slack: Đã gửi ${wf17Result.slack_channel || '#all-duc-w'}`
                            : `⚠️ Slack: ${wf17Result.slack_error || 'Chưa gửi được'}`}
                        </span>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-amber-800 ring-1 ring-amber-200">
                        ⚠️ Đã bóc băng xong nhưng chưa đồng bộ được n8n Jira/Slack: {wf17Result.dispatch_error}
                      </span>
                    )}
                  </div>
                )}

                {wf17Result.summary && (
                  <div className="rounded-xl bg-indigo-50 p-3.5 text-sm text-indigo-950 ring-1 ring-indigo-200">
                    <p className="text-xs font-black uppercase text-indigo-700 mb-1">Tóm tắt cuộc họp</p>
                    <p>{wf17Result.summary}</p>
                  </div>
                )}

                {wf17Result.jira_tasks && wf17Result.jira_tasks.length > 0 && (
                  <div className="rounded-xl bg-blue-50/70 p-3.5 text-xs ring-1 ring-blue-200 space-y-2">
                    <p className="font-black uppercase text-blue-800">
                      Ticket Jira đã tạo thành công ({wf17Result.jira_tasks.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {wf17Result.jira_tasks.map((task) => (
                        <a
                          key={task.key}
                          href={task.url || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 font-mono font-bold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100"
                        >
                          <span>↗ {task.key}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {wf17Result.action_items && wf17Result.action_items.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-black uppercase text-slate-600">
                      Danh sách Task Jira ({wf17Result.action_items.length} việc • Project {wf17Result.jira_project || 'ESFLDHJA'})
                    </p>
                    {wf17Result.action_items.map((item, idx) => {
                      const createdTicket = wf17Result.jira_tasks?.[idx];
                      return (
                        <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-extrabold text-slate-900">{item.title}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {createdTicket?.key && (
                                <a
                                  href={createdTicket.url || '#'}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="rounded-full bg-blue-100 px-2 py-0.5 font-mono font-bold text-blue-800 hover:bg-blue-200"
                                >
                                  {createdTicket.key}
                                </a>
                              )}
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                                {item.priority || 'Medium'}
                              </span>
                            </div>
                          </div>
                          {item.description && <p className="text-slate-600">{item.description}</p>}
                          <p className="text-[11px] text-slate-500">
                            Phụ trách: <strong>{item.assignee || 'Sales Team'}</strong> • Hạn: <strong>{item.due_date || 'Trong tuần'}</strong>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {wf17Result.calendar_event && (
                  <div className="rounded-xl bg-emerald-50 p-3.5 text-xs text-emerald-950 ring-1 ring-emerald-200 space-y-1">
                    <p className="font-black uppercase text-emerald-700">📅 Đề xuất lịch Google Calendar</p>
                    <p className="font-bold">{wf17Result.calendar_event.title}</p>
                    <p>Thời gian: {wf17Result.calendar_event.suggested_time}</p>
                    {wf17Result.calendar_event.notes && <p className="text-emerald-800">{wf17Result.calendar_event.notes}</p>}
                  </div>
                )}

                {wf17Result.transcript && (
                  <details className="rounded-xl bg-slate-50 p-3 text-xs">
                    <summary className="cursor-pointer font-bold text-slate-600">Xem toàn bộ nội dung bóc băng (Transcript)</summary>
                    <p className="mt-2 whitespace-pre-wrap text-slate-700 leading-relaxed">{wf17Result.transcript}</p>
                  </details>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== WF-18: CONTRACT RENEWAL TRACKING ==================== */}
      {subTab === 'wf18' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">Quản Lý Gia Hạn Hợp Đồng (WF-18)</h2>
              <p className="text-sm text-slate-600">
                Quét các hợp đồng sắp hết hạn trong PostgreSQL, đánh giá rủi ro đa yếu tố (Health Score &amp; Churn Risk) và đề xuất gói ưu đãi giữ chân khách hàng.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-600">
                Ngưỡng quét sắp hết hạn (ngày)
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={daysThreshold}
                  onChange={(e) => setDaysThreshold(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-bold text-slate-600">
                Lọc theo tên công ty (tùy chọn)
                <input
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  placeholder="Để trống để quét tất cả"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-black uppercase text-slate-500">Hợp đồng đang theo dõi trong DB ({contracts.length})</p>
              {contracts.length === 0 ? (
                <p className="text-xs text-slate-500">Chưa có hợp đồng nào có thuộc tính contract_end_date.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-auto pr-1">
                  {contracts.map((c) => (
                    <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-slate-900">
                          {c.company_name || 'Khách hàng'} ({c.contract_id || 'N/A'})
                        </span>
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 font-bold text-rose-700">
                          {c.renewal_priority || c.renewal_status || 'PENDING'}
                        </span>
                      </div>
                      <p className="text-slate-600">
                        Hết hạn: <strong>{c.contract_end_date || '—'}</strong> • Health: <strong>{c.health_score ?? '—'}</strong> • Giá trị: <strong>${Number(c.contract_value || 0).toLocaleString('en-US')}</strong>
                      </p>
                      {c.recommended_action && <p className="text-indigo-700">{c.recommended_action}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {wf18Error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{wf18Error}</p>}

            <button
              type="button"
              disabled={wf18Loading}
              onClick={runWf18}
              className="w-full rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 px-4 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-50"
            >
              {wf18Loading ? 'Đang chạy WF-18 quét hợp đồng…' : '🗓️ Quét & Kích Hoạt Nhắc Gia Hạn (WF-18)'}
            </button>
          </section>

          <section className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">Báo cáo thực thi WF-18</h3>
            {!wf18Result ? (
              <p className="text-sm text-slate-500">Bấm “Quét &amp; Kích Hoạt Nhắc Gia Hạn” để xem kết quả đánh giá rủi ro và ưu đãi gia hạn.</p>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200 text-sm font-bold text-emerald-900">
                  ✅ WF-18 đã hoàn tất quét hợp đồng sắp hết hạn và cập nhật kế hoạch gia hạn vào PostgreSQL.
                </div>
                <pre className="max-h-80 overflow-auto rounded-xl bg-slate-50 p-3 text-[11px] text-slate-700">
                  {JSON.stringify(wf18Result, null, 2)}
                </pre>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
