'use client';

// WF-13 (AI Lead Scoring), WF-14 (Quote & Proposal PDF), WF-15 (CRM & OAuth Sync), WF-16 (Approval & Event Dispatcher)
import { useCallback, useEffect, useState } from 'react';

type LeadRow = {
  id: string;
  first_name?: string;
  last_name?: string;
  company_name?: string;
  email?: string;
  phone?: string;
  status?: string;
  score?: number | string | null;
  external_source?: string | null;
  metadata?: Record<string, unknown>;
};

type QuotationItem = {
  product: string;
  quantity: number;
  unit_price: number;
};

type QuotationRow = {
  id: string;
  customer_name: string;
  customer_email: string;
  company_name?: string;
  items?: QuotationItem[];
  subtotal: number;
  discount_percent: number;
  total_amount: number;
  pdf_status?: string;
  pdf_file_path?: string | null;
  approval_status?: string;
  created_at?: string;
};

type SubPanel = 'wf13' | 'wf14' | 'wf16' | 'wf15';

const vnd = (n?: number | null) =>
  typeof n === 'number' && !Number.isNaN(n) ? `${Math.round(n).toLocaleString('vi-VN')} đ` : '—';

export default function RevenueOpsStudio() {
  const [panel, setPanel] = useState<SubPanel>('wf13');

  // Shared lists from PostgreSQL
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [quotations, setQuotations] = useState<QuotationRow[]>([]);
  const [loadingLists, setLoadingLists] = useState(false);

  // WF-13 state
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [budgetOverride, setBudgetOverride] = useState('50000000');
  const [interactionNotes, setInteractionNotes] = useState(
    'Khách hàng là Giám đốc Kinh doanh, cần triển khai AI Sales Agent trong tháng này, ngân sách đã duyệt.',
  );
  const [wf13Loading, setWf13Loading] = useState(false);
  const [wf13Result, setWf13Result] = useState<Record<string, unknown> | null>(null);
  const [wf13Error, setWf13Error] = useState('');

  // WF-14 state
  const [selectedQuoteId, setSelectedQuoteId] = useState('');
  const [wf14Loading, setWf14Loading] = useState(false);
  const [wf14Result, setWf14Result] = useState<Record<string, unknown> | null>(null);
  const [wf14Error, setWf14Error] = useState('');
  const [showNewQuote, setShowNewQuote] = useState(false);
  const [newQuoteForm, setNewQuoteForm] = useState({
    customer_name: 'Lê Minh Tuấn',
    customer_email: 'tuan.le@vku-enterprise.vn',
    company_name: 'Công ty CP Công Nghệ VKU',
    product: 'Gói AI Sales Agent Enterprise (12 tháng)',
    quantity: 1,
    unit_price: 45000000,
    discount_percent: 10,
  });

  // WF-16 state
  const [approvalQuoteId, setApprovalQuoteId] = useState('');
  const [approvalNote, setApprovalNote] = useState('Đồng ý mức chiết khấu theo chính sách khách hàng doanh nghiệp.');
  const [wf16Loading, setWf16Loading] = useState(false);
  const [wf16Result, setWf16Result] = useState<Record<string, unknown> | null>(null);
  const [wf16Error, setWf16Error] = useState('');

  // WF-15 state
  const [crmForm, setCrmForm] = useState({
    external_source: 'hubspot',
    crm_id: 'HS-2026-8891',
    full_name: 'Phạm Quốc Huy',
    company_name: 'Đà Nẵng Cloud Solutions',
    email: 'huy.pham@danangcloud.vn',
    phone: '+84905123456',
    status: 'qualified',
  });
  const [wf15Loading, setWf15Loading] = useState(false);
  const [wf15Result, setWf15Result] = useState<Record<string, unknown> | null>(null);
  const [wf15Error, setWf15Error] = useState('');

  const loadData = useCallback(async () => {
    setLoadingLists(true);
    try {
      const [leadsRes, quotesRes] = await Promise.all([
        fetch('/api/sales/leads', { cache: 'no-store' }),
        fetch('/api/sales/quotations', { cache: 'no-store' }),
      ]);
      if (leadsRes.ok) {
        const lj = await leadsRes.json();
        const rows: LeadRow[] = Array.isArray(lj?.data) ? lj.data : Array.isArray(lj) ? lj : [];
        setLeads(rows);
        if (rows.length > 0 && !selectedLeadId) {
          setSelectedLeadId(rows[0].id);
        }
      }
      if (quotesRes.ok) {
        const qj = await quotesRes.json();
        const rows: QuotationRow[] = Array.isArray(qj?.data) ? qj.data : Array.isArray(qj) ? qj : [];
        setQuotations(rows);
        if (rows.length > 0) {
          if (!selectedQuoteId) setSelectedQuoteId(rows[0].id);
          if (!approvalQuoteId) setApprovalQuoteId(rows[0].id);
        }
      }
    } catch {
      // ignore initial load network error
    } finally {
      setLoadingLists(false);
    }
  }, [selectedLeadId, selectedQuoteId, approvalQuoteId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function runWf13() {
    if (!selectedLeadId) return;
    setWf13Loading(true);
    setWf13Error('');
    setWf13Result(null);
    try {
      const res = await fetch('/api/sales/duc/lead-scoring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead_id: selectedLeadId,
          budget: Number(budgetOverride) || undefined,
          interaction_notes: interactionNotes,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setWf13Error(json.error || 'Chấm điểm thất bại.');
      else {
        setWf13Result((json.data || json) as Record<string, unknown>);
        await loadData();
      }
    } catch {
      setWf13Error('Không thể kết nối tới máy chủ.');
    } finally {
      setWf13Loading(false);
    }
  }

  async function createNewQuotation() {
    setWf14Error('');
    try {
      const res = await fetch('/api/sales/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: newQuoteForm.customer_name,
          customer_email: newQuoteForm.customer_email,
          company_name: newQuoteForm.company_name,
          discount_percent: Number(newQuoteForm.discount_percent) || 0,
          items: [
            {
              product: newQuoteForm.product,
              quantity: Number(newQuoteForm.quantity) || 1,
              unit_price: Number(newQuoteForm.unit_price) || 0,
            },
          ],
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setWf14Error(json.message || json.error || 'Không tạo được báo giá mới.');
        return;
      }
      const created: QuotationRow = json.data || json;
      setShowNewQuote(false);
      await loadData();
      if (created?.id) {
        setSelectedQuoteId(created.id);
        setApprovalQuoteId(created.id);
      }
    } catch {
      setWf14Error('Lỗi kết nối khi tạo báo giá.');
    }
  }

  async function runWf14() {
    if (!selectedQuoteId) return;
    setWf14Loading(true);
    setWf14Error('');
    setWf14Result(null);
    try {
      const res = await fetch('/api/sales/duc/generate-quotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quote_id: selectedQuoteId, requested_by: 'sales_web_ui' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setWf14Error(json.error || 'Sinh báo giá PDF thất bại.');
      else {
        setWf14Result((json.data || json) as Record<string, unknown>);
        await loadData();
      }
    } catch {
      setWf14Error('Không thể kết nối tới máy chủ.');
    } finally {
      setWf14Loading(false);
    }
  }

  async function runWf16(action: 'APPROVED' | 'REJECTED') {
    if (!approvalQuoteId) return;
    setWf16Loading(true);
    setWf16Error('');
    setWf16Result(null);
    try {
      const res = await fetch('/api/sales/duc/quotation-approval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quote_id: approvalQuoteId,
          action,
          note: approvalNote,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setWf16Error(json.error || 'Xử lý phê duyệt thất bại.');
      else {
        setWf16Result((json.data || json) as Record<string, unknown>);
        await loadData();
      }
    } catch {
      setWf16Error('Không thể kết nối tới máy chủ.');
    } finally {
      setWf16Loading(false);
    }
  }

  async function runWf15() {
    setWf15Loading(true);
    setWf15Error('');
    setWf15Result(null);
    try {
      const res = await fetch('/api/sales/duc/crm-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(crmForm),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setWf15Error(json.error || 'Đồng bộ CRM thất bại.');
      else {
        setWf15Result((json.data || json) as Record<string, unknown>);
        await loadData();
      }
    } catch {
      setWf15Error('Không thể kết nối tới máy chủ.');
    } finally {
      setWf15Loading(false);
    }
  }

  const subTabs: { id: SubPanel; code: string; label: string; icon: string }[] = [
    { id: 'wf13', code: 'WF-13', label: 'Chấm Điểm Lead AI', icon: '🎯' },
    { id: 'wf14', code: 'WF-14', label: 'Sinh Báo Giá PDF', icon: '📄' },
    { id: 'wf16', code: 'WF-16', label: 'Phê Duyệt & Sự Kiện', icon: '✅' },
    { id: 'wf15', code: 'WF-15', label: 'Đồng Bộ CRM OAuth', icon: '🔄' },
  ];

  const selectedQuote = quotations.find((q) => q.id === selectedQuoteId);
  const approvalQuote = quotations.find((q) => q.id === approvalQuoteId);

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
        <div className="flex flex-wrap items-center gap-2">
          {subTabs.map((t) => {
            const active = panel === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setPanel(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  active
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                  }`}
                >
                  {t.code}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loadingLists}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
        >
          {loadingLists ? 'Đang tải…' : `↻ Làm mới (${leads.length} leads • ${quotations.length} báo giá)`}
        </button>
      </div>

      {/* ==================== WF-13: AI LEAD SCORING ==================== */}
      {panel === 'wf13' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">Chấm điểm &amp; Phân loại Lead AI (WF-13)</h2>
              <p className="text-sm text-slate-600">
                Phân tích tiêu chí BANT, chấm điểm tiềm năng (0–100), gắn tag ưu tiên và lưu trực tiếp vào PostgreSQL.
              </p>
            </div>

            <label className="block text-xs font-bold text-slate-600">
              Chọn khách hàng tiềm năng (PostgreSQL)
              <select
                value={selectedLeadId}
                onChange={(e) => setSelectedLeadId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900"
              >
                {leads.length === 0 && <option value="">Chưa có lead nào trong DB</option>}
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {[l.first_name, l.last_name].filter(Boolean).join(' ') || l.email || l.id} — {l.company_name || 'N/A'} (Điểm: {l.score ?? 'chưa chấm'})
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-bold text-slate-600">
              Ngân sách dự kiến (VNĐ — tùy chọn)
              <input
                type="number"
                value={budgetOverride}
                onChange={(e) => setBudgetOverride(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                placeholder="50000000"
              />
            </label>

            <label className="block text-xs font-bold text-slate-600">
              Ghi chú tương tác / Bối cảnh BANT
              <textarea
                rows={3}
                value={interactionNotes}
                onChange={(e) => setInteractionNotes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            {wf13Error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{wf13Error}</p>}

            <button
              type="button"
              disabled={!selectedLeadId || wf13Loading}
              onClick={runWf13}
              className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-50"
            >
              {wf13Loading ? 'Đang chạy WF-13 trên n8n…' : '🎯 Chấm Điểm Lead Bằng AI (WF-13)'}
            </button>
          </section>

          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">Kết quả chấm điểm &amp; Phân hạng</h3>
            {!wf13Result ? (
              <p className="text-sm text-slate-500">Chọn 1 khách hàng và bấm “Chấm Điểm Lead Bằng AI” để xem điểm BANT &amp; phân hạng.</p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 p-4 ring-1 ring-amber-200">
                  <div>
                    <p className="text-xs font-bold uppercase text-amber-700">Điểm Tiềm Năng (AI Score)</p>
                    <p className="text-3xl font-black text-slate-900">
                      {String(wf13Result.final_score ?? wf13Result.score ?? '—')}
                      <span className="text-base font-bold text-slate-500"> / 100</span>
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-600 px-3.5 py-1.5 text-xs font-black uppercase text-white">
                    {String(wf13Result.tier ?? wf13Result.segment ?? 'SCORED')}
                  </span>
                </div>

                {Array.isArray(wf13Result.tags) && wf13Result.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {(wf13Result.tags as string[]).map((tag) => (
                      <span key={tag} className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {Boolean(wf13Result.recommended_action) && (
                  <div className="rounded-xl bg-emerald-50 p-3.5 text-sm text-emerald-900 ring-1 ring-emerald-200">
                    <p className="text-xs font-black uppercase text-emerald-700 mb-1">Hành động đề xuất</p>
                    <p>{String(wf13Result.recommended_action)}</p>
                  </div>
                )}

                <details className="rounded-xl bg-slate-50 p-3 text-xs">
                  <summary className="cursor-pointer font-bold text-slate-600">Xem JSON phản hồi từ n8n WF-13</summary>
                  <pre className="mt-2 max-h-60 overflow-auto text-[11px] text-slate-700">
                    {JSON.stringify(wf13Result, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== WF-14: PERSONALIZED PDF QUOTATION ==================== */}
      {panel === 'wf14' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-black text-slate-900">Sinh Báo Giá Cá Nhân Hóa PDF (WF-14)</h2>
                <p className="text-sm text-slate-600">
                  Tính toán chiết khấu, dựng mẫu báo giá chuyên nghiệp, cập nhật DB và gửi thông báo Slack.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewQuote((v) => !v)}
                className="shrink-0 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100"
              >
                {showNewQuote ? 'Đóng form' : '+ Tạo báo giá mới'}
              </button>
            </div>

            {showNewQuote && (
              <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 space-y-3">
                <p className="text-xs font-black uppercase text-slate-600">Tạo bản ghi báo giá mới vào PostgreSQL</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    value={newQuoteForm.customer_name}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, customer_name: e.target.value })}
                    placeholder="Tên khách hàng"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={newQuoteForm.customer_email}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, customer_email: e.target.value })}
                    placeholder="Email khách hàng"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={newQuoteForm.company_name}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, company_name: e.target.value })}
                    placeholder="Công ty"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={newQuoteForm.product}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, product: e.target.value })}
                    placeholder="Tên gói sản phẩm / dịch vụ"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    value={newQuoteForm.unit_price}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, unit_price: Number(e.target.value) })}
                    placeholder="Đơn giá (VNĐ)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    value={newQuoteForm.discount_percent}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, discount_percent: Number(e.target.value) })}
                    placeholder="Chiết khấu (%)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={createNewQuotation}
                  className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-indigo-700"
                >
                  Lưu Báo Giá Vào DB
                </button>
              </div>
            )}

            <label className="block text-xs font-bold text-slate-600">
              Chọn báo giá từ PostgreSQL
              <select
                value={selectedQuoteId}
                onChange={(e) => setSelectedQuoteId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900"
              >
                {quotations.length === 0 && <option value="">Chưa có báo giá nào</option>}
                {quotations.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.customer_name} — {q.company_name} ({vnd(q.total_amount)}) [{q.pdf_status || 'PENDING'}]
                  </option>
                ))}
              </select>
            </label>

            {selectedQuote && (
              <div className="rounded-xl bg-slate-50 p-3.5 text-xs space-y-1.5 ring-1 ring-slate-200">
                <div className="flex justify-between">
                  <span className="text-slate-500">Khách hàng:</span>
                  <span className="font-bold text-slate-900">{selectedQuote.customer_name} ({selectedQuote.customer_email})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Công ty:</span>
                  <span className="font-bold text-slate-900">{selectedQuote.company_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Chiết khấu / Tổng thanh toán:</span>
                  <span className="font-black text-indigo-700">
                    -{selectedQuote.discount_percent}% • {vnd(selectedQuote.total_amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Trạng thái hiện tại:</span>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 font-mono font-bold text-slate-700">
                    {selectedQuote.pdf_status || 'PENDING'}
                  </span>
                </div>
              </div>
            )}

            {wf14Error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{wf14Error}</p>}

            <button
              type="button"
              disabled={!selectedQuoteId || wf14Loading}
              onClick={runWf14}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-50"
            >
              {wf14Loading ? 'Đang chạy WF-14 tạo báo giá…' : '📄 Sinh Báo Giá PDF & Thông Báo Slack (WF-14)'}
            </button>
          </section>

          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">Kết quả sinh báo giá</h3>
            {!wf14Result ? (
              <p className="text-sm text-slate-500">Chọn báo giá và bấm “Sinh Báo Giá PDF” để kích hoạt luồng WF-14.</p>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
                  <p className="text-sm font-black text-emerald-800">✅ {String(wf14Result.message || 'Đã tạo báo giá thành công!')}</p>
                  {typeof wf14Result.data === 'object' && wf14Result.data !== null && (
                    <div className="mt-2 grid gap-1 text-xs text-emerald-900">
                      <p><strong>Mã báo giá:</strong> {String((wf14Result.data as Record<string, unknown>).quote_id || selectedQuoteId)}</p>
                      <p><strong>Đường dẫn PDF:</strong> {String((wf14Result.data as Record<string, unknown>).pdf_file_path || 'Đã lưu')}</p>
                    </div>
                  )}
                </div>
                <details open className="rounded-xl bg-slate-50 p-3 text-xs">
                  <summary className="cursor-pointer font-bold text-slate-600">Chi tiết phản hồi WF-14</summary>
                  <pre className="mt-2 max-h-72 overflow-auto text-[11px] text-slate-700">
                    {JSON.stringify(wf14Result, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== WF-16: APPROVAL & EVENT DISPATCHER ==================== */}
      {panel === 'wf16' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">Phê Duyệt Báo Giá &amp; Event Dispatcher (WF-16)</h2>
              <p className="text-sm text-slate-600">
                Đánh giá chính sách chiết khấu, tạo Slack Interactive Block cho quản lý, cập nhật PostgreSQL và phát sự kiện hạ nguồn.
              </p>
            </div>

            <label className="block text-xs font-bold text-slate-600">
              Chọn báo giá cần duyệt
              <select
                value={approvalQuoteId}
                onChange={(e) => setApprovalQuoteId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900"
              >
                {quotations.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.customer_name} — {q.company_name} ({vnd(q.total_amount)}) [{q.pdf_status || 'PENDING'}]
                  </option>
                ))}
              </select>
            </label>

            {approvalQuote && (
              <div className="rounded-xl bg-amber-50/70 p-3.5 text-xs ring-1 ring-amber-200 space-y-1">
                <p className="font-bold text-slate-900">
                  {approvalQuote.company_name} — {vnd(approvalQuote.total_amount)} (Chiết khấu {approvalQuote.discount_percent}%)
                </p>
                <p className="text-slate-600">Trạng thái DB: <strong>{approvalQuote.pdf_status || 'PENDING'}</strong></p>
              </div>
            )}

            <label className="block text-xs font-bold text-slate-600">
              Ghi chú phê duyệt của quản lý
              <textarea
                rows={2}
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            {wf16Error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{wf16Error}</p>}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!approvalQuoteId || wf16Loading}
                onClick={() => runWf16('APPROVED')}
                className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-50"
              >
                {wf16Loading ? 'Đang xử lý…' : '✅ Phê Duyệt (Approve)'}
              </button>
              <button
                type="button"
                disabled={!approvalQuoteId || wf16Loading}
                onClick={() => runWf16('REJECTED')}
                className="rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-50"
              >
                {wf16Loading ? 'Đang xử lý…' : '⛔ Từ Chối (Reject)'}
              </button>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">Kết quả duyệt &amp; Sự kiện đã phát</h3>
            {!wf16Result ? (
              <p className="text-sm text-slate-500">Chọn báo giá và bấm Phê Duyệt / Từ Chối để chạy WF-16.</p>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200 text-sm font-bold text-emerald-900">
                  ✅ WF-16 đã cập nhật trạng thái báo giá vào PostgreSQL và kích hoạt Event Dispatcher.
                </div>
                <pre className="max-h-72 overflow-auto rounded-xl bg-slate-50 p-3 text-[11px] text-slate-700">
                  {JSON.stringify(wf16Result, null, 2)}
                </pre>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== WF-15: CRM & OAUTH SYNC ==================== */}
      {panel === 'wf15' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-black text-slate-900">Đồng Bộ CRM 2 Chiều &amp; OAuth (WF-15)</h2>
                <p className="text-sm text-slate-600">
                  Nhận dữ liệu từ HubSpot/Salesforce/Zoho, chuẩn hóa, Upsert vào PostgreSQL và phản hồi OAuth Outbound.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCrmForm({
                    external_source: 'hubspot',
                    crm_id: `HS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                    full_name: 'Trần Thị Mai Anh',
                    company_name: 'TechViet Digital Corp',
                    email: `maianh.${Math.floor(10 + Math.random() * 89)}@techviet.vn`,
                    phone: '+84912345678',
                    status: 'qualified',
                  })
                }
                className="shrink-0 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-700 hover:bg-amber-100"
              >
                ⚡ Tạo mẫu mới
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-600">
                Nguồn CRM
                <select
                  value={crmForm.external_source}
                  onChange={(e) => setCrmForm({ ...crmForm, external_source: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="hubspot">HubSpot CRM</option>
                  <option value="salesforce">Salesforce</option>
                  <option value="zoho">Zoho CRM</option>
                </select>
              </label>
              <label className="text-xs font-bold text-slate-600">
                CRM External ID
                <input
                  value={crmForm.crm_id}
                  onChange={(e) => setCrmForm({ ...crmForm, crm_id: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-bold text-slate-600">
                Họ và tên
                <input
                  value={crmForm.full_name}
                  onChange={(e) => setCrmForm({ ...crmForm, full_name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-bold text-slate-600">
                Công ty
                <input
                  value={crmForm.company_name}
                  onChange={(e) => setCrmForm({ ...crmForm, company_name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-bold text-slate-600">
                Email
                <input
                  value={crmForm.email}
                  onChange={(e) => setCrmForm({ ...crmForm, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-bold text-slate-600">
                Số điện thoại
                <input
                  value={crmForm.phone}
                  onChange={(e) => setCrmForm({ ...crmForm, phone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>

            {wf15Error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{wf15Error}</p>}

            <button
              type="button"
              disabled={wf15Loading}
              onClick={runWf15}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-50"
            >
              {wf15Loading ? 'Đang đồng bộ CRM qua WF-15…' : '🔄 Đồng Bộ CRM 2 Chiều (WF-15)'}
            </button>
          </section>

          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">Nhật ký đồng bộ (Sync Audit Log)</h3>
            {!wf15Result ? (
              <p className="text-sm text-slate-500">Điền thông tin từ CRM và bấm “Đồng Bộ CRM 2 Chiều” để kiểm tra Upsert &amp; OAuth Handshake.</p>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200 text-sm font-bold text-emerald-900">
                  ✅ Đã đồng bộ thành công với PostgreSQL và hoàn tất OAuth Outbound Handshake!
                </div>
                <pre className="max-h-72 overflow-auto rounded-xl bg-slate-50 p-3 text-[11px] text-slate-700">
                  {JSON.stringify(wf15Result, null, 2)}
                </pre>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
