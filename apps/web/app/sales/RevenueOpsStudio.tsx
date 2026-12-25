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

  const subTabs: { id: SubPanel; label: string }[] = [
    { id: 'wf13', label: 'Chấm điểm Lead' },
    { id: 'wf14', label: 'Sinh báo giá PDF' },
    { id: 'wf16', label: 'Phê duyệt & Sự kiện' },
    { id: 'wf15', label: 'Đồng bộ CRM' },
  ];

  const selectedQuote = quotations.find((q) => q.id === selectedQuoteId);
  const approvalQuote = quotations.find((q) => q.id === approvalQuoteId);

  return (
    <div className="space-y-4">
      {/* Unified Compact Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="inline-flex flex-wrap items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          {subTabs.map((t) => {
            const active = panel === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setPanel(t.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0369a1] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-[#0f172a]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loadingLists}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
        >
          {loadingLists ? 'Đang tải...' : `Làm mới (${leads.length} khách hàng · ${quotations.length} báo giá)`}
        </button>
      </div>

      {/* ==================== AI LEAD SCORING ==================== */}
      {panel === 'wf13' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#0f172a]">Chấm điểm &amp; Phân loại khách hàng tiềm năng</h2>
              <p className="mt-1 text-xs text-slate-500">
                Phân tích tiêu chí BANT, chấm điểm tiềm năng (0–100), gắn nhãn ưu tiên và lưu trực tiếp vào hệ thống.
              </p>
            </div>

            <label className="block text-xs font-semibold text-slate-700">
              Chọn khách hàng tiềm năng
              <select
                value={selectedLeadId}
                onChange={(e) => setSelectedLeadId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:outline-none"
              >
                {leads.length === 0 && <option value="">Chưa có khách hàng nào</option>}
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {[l.first_name, l.last_name].filter(Boolean).join(' ') || l.email || l.id} — {l.company_name || 'N/A'} (Điểm: {l.score ?? 'chưa chấm'})
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Ngân sách dự kiến (VNĐ — tùy chọn)
              <input
                type="number"
                value={budgetOverride}
                onChange={(e) => setBudgetOverride(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:outline-none"
                placeholder="50000000"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Ghi chú tương tác / Bối cảnh BANT
              <textarea
                rows={3}
                value={interactionNotes}
                onChange={(e) => setInteractionNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:outline-none"
              />
            </label>

            {wf13Error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{wf13Error}</p>}

            <button
              type="button"
              disabled={!selectedLeadId || wf13Loading}
              onClick={runWf13}
              className="w-full rounded-lg bg-[#0369a1] hover:bg-[#075985] px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {wf13Loading ? 'Đang chấm điểm...' : 'Chấm điểm khách hàng'}
            </button>
          </section>

          <section className="rounded-xl border border-slate-300/80 bg-[#eef2f6] shadow-xs overflow-hidden">
            <div className="bg-[#0f2942] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold text-white">Kết quả chấm điểm &amp; Phân hạng</h3>
            </div>
            <div className="p-5 space-y-4">
            {!wf13Result ? (
              <p className="text-xs text-slate-500">Chọn một khách hàng và bấm “Chấm điểm khách hàng” để xem điểm BANT &amp; phân hạng.</p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-[#f0f9ff] p-4">
                  <div>
                    <p className="text-xs font-semibold text-[#0369a1]">Điểm tiềm năng</p>
                    <p className="mt-0.5 text-3xl font-bold text-[#0f172a] tabular-nums">
                      {String(wf13Result.final_score ?? wf13Result.score ?? '—')}
                      <span className="text-sm font-medium text-slate-500"> / 100</span>
                    </p>
                  </div>
                  <span className="rounded-md bg-[#0369a1] px-3 py-1 text-xs font-semibold uppercase text-white">
                    {String(wf13Result.tier ?? wf13Result.segment ?? 'SCORED')}
                  </span>
                </div>

                {Array.isArray(wf13Result.tags) && wf13Result.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {(wf13Result.tags as string[]).map((tag) => (
                      <span key={tag} className="rounded-md border border-slate-200 bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-slate-700">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {Boolean(wf13Result.recommended_action) && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                    <p className="font-semibold text-emerald-700 mb-1">Hành động đề xuất</p>
                    <p>{String(wf13Result.recommended_action)}</p>
                  </div>
                )}

                <details className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-xs">
                  <summary className="cursor-pointer font-semibold text-slate-600">Xem dữ liệu chi tiết</summary>
                  <pre className="mt-2 max-h-60 overflow-auto text-[11px] text-slate-700">
                    {JSON.stringify(wf13Result, null, 2)}
                  </pre>
                </details>
              </div>
            )}
            </div>
          </section>
        </div>
      )}

      {/* ==================== PERSONALIZED PDF QUOTATION ==================== */}
      {panel === 'wf14' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#0f172a]">Sinh báo giá cá nhân hóa PDF</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Tính toán chiết khấu, tạo mẫu báo giá chuyên nghiệp, cập nhật hệ thống và gửi thông báo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewQuote((v) => !v)}
                className="shrink-0 rounded-lg border border-slate-200 bg-[#f8fafc] hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0369a1] cursor-pointer"
              >
                {showNewQuote ? 'Đóng form' : '+ Tạo báo giá'}
              </button>
            </div>

            {showNewQuote && (
              <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#0f172a]">Tạo bản ghi báo giá mới</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    value={newQuoteForm.customer_name}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, customer_name: e.target.value })}
                    placeholder="Tên khách hàng"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={newQuoteForm.customer_email}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, customer_email: e.target.value })}
                    placeholder="Email khách hàng"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={newQuoteForm.company_name}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, company_name: e.target.value })}
                    placeholder="Công ty"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={newQuoteForm.product}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, product: e.target.value })}
                    placeholder="Tên gói sản phẩm / dịch vụ"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    value={newQuoteForm.unit_price}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, unit_price: Number(e.target.value) })}
                    placeholder="Đơn giá (VNĐ)"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    value={newQuoteForm.discount_percent}
                    onChange={(e) => setNewQuoteForm({ ...newQuoteForm, discount_percent: Number(e.target.value) })}
                    placeholder="Chiết khấu (%)"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={createNewQuotation}
                  className="rounded-lg bg-[#0369a1] hover:bg-[#075985] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Lưu báo giá
                </button>
              </div>
            )}

            <label className="block text-xs font-semibold text-slate-700">
              Chọn báo giá
              <select
                value={selectedQuoteId}
                onChange={(e) => setSelectedQuoteId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:outline-none"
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
              <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Khách hàng:</span>
                  <span className="font-semibold text-[#0f172a]">{selectedQuote.customer_name} ({selectedQuote.customer_email})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Công ty:</span>
                  <span className="font-semibold text-[#0f172a]">{selectedQuote.company_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Chiết khấu / Tổng thanh toán:</span>
                  <span className="font-semibold text-[#0369a1] tabular-nums">
                    -{selectedQuote.discount_percent}% · {vnd(selectedQuote.total_amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Trạng thái:</span>
                  <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                    {selectedQuote.pdf_status || 'PENDING'}
                  </span>
                </div>
              </div>
            )}

            {wf14Error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{wf14Error}</p>}

            <button
              type="button"
              disabled={!selectedQuoteId || wf14Loading}
              onClick={runWf14}
              className="w-full rounded-lg bg-[#0369a1] hover:bg-[#075985] px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {wf14Loading ? 'Đang tạo báo giá PDF...' : 'Sinh báo giá PDF & Gửi thông báo'}
            </button>
          </section>

          <section className="rounded-xl border border-slate-300/80 bg-[#eef2f6] shadow-xs overflow-hidden">
            <div className="bg-[#0f2942] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold text-white">Kết quả sinh báo giá</h3>
            </div>
            <div className="p-5 space-y-4">
            {!wf14Result ? (
              <p className="text-xs text-slate-500">Chọn báo giá và bấm “Sinh báo giá PDF &amp; Gửi thông báo” để tạo tài liệu.</p>
            ) : (
              <div className="space-y-3">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-xs font-semibold text-emerald-800">{String(wf14Result.message || 'Đã tạo báo giá thành công.')}</p>
                  {typeof wf14Result.data === 'object' && wf14Result.data !== null && (
                    <div className="mt-2 grid gap-1 text-xs text-emerald-900">
                      <p><strong>Mã báo giá:</strong> {String((wf14Result.data as Record<string, unknown>).quote_id || selectedQuoteId)}</p>
                      <p><strong>Đường dẫn PDF:</strong> {String((wf14Result.data as Record<string, unknown>).pdf_file_path || 'Đã lưu')}</p>
                    </div>
                  )}
                </div>
                <details open className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-xs">
                  <summary className="cursor-pointer font-semibold text-slate-600">Chi tiết phản hồi</summary>
                  <pre className="mt-2 max-h-72 overflow-auto text-[11px] text-slate-700">
                    {JSON.stringify(wf14Result, null, 2)}
                  </pre>
                </details>
              </div>
            )}
            </div>
          </section>
        </div>
      )}

      {/* ==================== APPROVAL & EVENT DISPATCHER ==================== */}
      {panel === 'wf16' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#0f172a]">Phê duyệt báo giá &amp; Điều phối sự kiện</h2>
              <p className="mt-1 text-xs text-slate-500">
                Đánh giá chính sách chiết khấu, gửi yêu cầu duyệt cho quản lý, cập nhật trạng thái và kích hoạt luồng tiếp theo.
              </p>
            </div>

            <label className="block text-xs font-semibold text-slate-700">
              Chọn báo giá cần duyệt
              <select
                value={approvalQuoteId}
                onChange={(e) => setApprovalQuoteId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:outline-none"
              >
                {quotations.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.customer_name} — {q.company_name} ({vnd(q.total_amount)}) [{q.pdf_status || 'PENDING'}]
                  </option>
                ))}
              </select>
            </label>

            {approvalQuote && (
              <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5 text-xs space-y-1">
                <p className="font-semibold text-[#0f172a]">
                  {approvalQuote.company_name} — {vnd(approvalQuote.total_amount)} (Chiết khấu {approvalQuote.discount_percent}%)
                </p>
                <p className="text-slate-600">Trạng thái hiện tại: <strong>{approvalQuote.pdf_status || 'PENDING'}</strong></p>
              </div>
            )}

            <label className="block text-xs font-semibold text-slate-700">
              Ghi chú phê duyệt của quản lý
              <textarea
                rows={2}
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:outline-none"
              />
            </label>

            {wf16Error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{wf16Error}</p>}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!approvalQuoteId || wf16Loading}
                onClick={() => runWf16('APPROVED')}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {wf16Loading ? 'Đang xử lý...' : 'Phê duyệt'}
              </button>
              <button
                type="button"
                disabled={!approvalQuoteId || wf16Loading}
                onClick={() => runWf16('REJECTED')}
                className="rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {wf16Loading ? 'Đang xử lý...' : 'Từ chối'}
              </button>
            </div>
          </section>

          <section className="rounded-xl border border-slate-300/80 bg-[#eef2f6] shadow-xs overflow-hidden">
            <div className="bg-[#0f2942] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold text-white">Kết quả duyệt &amp; Sự kiện đã phát</h3>
            </div>
            <div className="p-5 space-y-4">
            {!wf16Result ? (
              <p className="text-xs text-slate-500">Chọn báo giá và bấm Phê duyệt hoặc Từ chối để cập nhật trạng thái.</p>
            ) : (
              <div className="space-y-3">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
                  Đã cập nhật trạng thái báo giá và kích hoạt luồng xử lý tiếp theo.
                </div>
                <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-[11px] text-slate-700">
                  {JSON.stringify(wf16Result, null, 2)}
                </pre>
              </div>
            )}
            </div>
          </section>
        </div>
      )}

      {/* ==================== CRM & OAUTH SYNC ==================== */}
      {panel === 'wf15' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#0f172a]">Đồng bộ CRM hai chiều</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Nhận dữ liệu từ HubSpot, Salesforce hoặc Zoho, chuẩn hóa và đồng bộ hai chiều với cơ sở dữ liệu nội bộ.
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
                className="shrink-0 rounded-lg border border-slate-200 bg-[#f8fafc] hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0369a1] cursor-pointer"
              >
                Tạo mẫu mới
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-700">
                Nguồn CRM
                <select
                  value={crmForm.external_source}
                  onChange={(e) => setCrmForm({ ...crmForm, external_source: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0f172a]"
                >
                  <option value="hubspot">HubSpot CRM</option>
                  <option value="salesforce">Salesforce</option>
                  <option value="zoho">Zoho CRM</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Mã CRM bên ngoài
                <input
                  value={crmForm.crm_id}
                  onChange={(e) => setCrmForm({ ...crmForm, crm_id: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a]"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Họ và tên
                <input
                  value={crmForm.full_name}
                  onChange={(e) => setCrmForm({ ...crmForm, full_name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a]"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Công ty
                <input
                  value={crmForm.company_name}
                  onChange={(e) => setCrmForm({ ...crmForm, company_name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a]"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Email
                <input
                  value={crmForm.email}
                  onChange={(e) => setCrmForm({ ...crmForm, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a]"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Số điện thoại
                <input
                  value={crmForm.phone}
                  onChange={(e) => setCrmForm({ ...crmForm, phone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0f172a]"
                />
              </label>
            </div>

            {wf15Error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{wf15Error}</p>}

            <button
              type="button"
              disabled={wf15Loading}
              onClick={runWf15}
              className="w-full rounded-lg bg-[#0369a1] hover:bg-[#075985] px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {wf15Loading ? 'Đang đồng bộ CRM...' : 'Đồng bộ CRM hai chiều'}
            </button>
          </section>

          <section className="rounded-xl border border-slate-300/80 bg-[#eef2f6] shadow-xs overflow-hidden">
            <div className="bg-[#0f2942] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold text-white">Nhật ký đồng bộ</h3>
            </div>
            <div className="p-5 space-y-4">
            {!wf15Result ? (
              <p className="text-xs text-slate-500">Điền thông tin từ CRM và bấm “Đồng bộ CRM hai chiều” để cập nhật dữ liệu.</p>
            ) : (
              <div className="space-y-3">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
                  Đã đồng bộ thành công với cơ sở dữ liệu và hoàn tất xác thực OAuth.
                </div>
                <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-[11px] text-slate-700">
                  {JSON.stringify(wf15Result, null, 2)}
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
