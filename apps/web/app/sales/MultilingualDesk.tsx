'use client';

// WF-12 | Bàn hỗ trợ đa ngôn ngữ: khách nước ngoài nhắn -> dịch sang tiếng Việt; nhân viên trả lời tiếng Việt -> dịch sang ngôn ngữ của khách.
import { useEffect, useState } from 'react';

type Direction = 'inbound' | 'outbound';
type Lang = { code?: string; name?: string } | null;
type TranslateResult = {
  status: 'translated' | 'needs_review' | 'duplicate' | 'no_translation_needed' | 'rejected' | 'error';
  direction?: Direction;
  interactionId?: string | null;
  leadId?: string | null;
  language?: Lang;
  targetLanguage?: Lang;
  translatedText?: string | null;
  backTranslation?: string | null;
  confidence?: number;
  needsReview?: boolean;
  reviewReasons?: string[];
  notes?: string | null;
  languageRemembered?: boolean;
  saved?: boolean;
  message?: string;
  errors?: { code?: string; message?: string }[];
  error?: string;
};
type LeadOption = { id: string; first_name?: string | null; last_name?: string | null; company_name?: string | null; email?: string | null };
type HistoryItem = { at: string; direction: Direction; source: string; result: TranslateResult };

const MAX_CHARS = 4000;

const REASON_LABELS: Record<string, string> = {
  LOW_CONFIDENCE: 'AI không chắc chắn về bản dịch',
  LANGUAGE_UNDETECTED: 'Không nhận ra được ngôn ngữ',
  TARGET_MISMATCH: 'Bản dịch không đúng ngôn ngữ đích',
  NOT_TRANSLATED: 'Bản dịch giống hệt bản gốc (chưa được dịch)',
};

const TARGETS: { code: string; label: string }[] = [
  { code: '', label: 'Theo ngôn ngữ đã ghi nhớ của khách' },
  { code: 'en', label: 'Tiếng Anh (en)' },
  { code: 'ja', label: 'Tiếng Nhật (ja)' },
  { code: 'ko', label: 'Tiếng Hàn (ko)' },
  { code: 'zh', label: 'Tiếng Trung (zh)' },
  { code: 'fr', label: 'Tiếng Pháp (fr)' },
  { code: 'de', label: 'Tiếng Đức (de)' },
  { code: 'th', label: 'Tiếng Thái (th)' },
  { code: 'id', label: 'Tiếng Indonesia (id)' },
  { code: 'es', label: 'Tiếng Tây Ban Nha (es)' },
  { code: 'ru', label: 'Tiếng Nga (ru)' },
];

const SAMPLES: Record<Direction, { label: string; text: string }[]> = {
  inbound: [
    { label: 'Tiếng Anh (EN)', text: 'Hello, we are a travel agency in Singapore. Could you send us a quote for 20 user accounts and tell us if a demo is available next week?' },
    { label: 'Tiếng Nhật (JA)', text: 'こんにちは。御社のAI営業ツールに興味があります。料金プランと無料トライアルについて教えていただけますか？' },
    { label: 'Tiếng Pháp (FR)', text: "Bonjour, nous avons un problème de connexion depuis ce matin. Pouvez-vous nous aider rapidement s'il vous plaît ?" },
  ],
  outbound: [
    { label: 'Mẫu báo giá', text: 'Cảm ơn quý khách đã quan tâm. Gói Pro cho 20 tài khoản có giá 5.000.000 VND mỗi tháng. Chúng tôi có thể đặt lịch demo vào thứ Năm tuần sau.' },
    { label: 'Mẫu hỗ trợ', text: 'Chúng tôi rất tiếc về sự bất tiện này. Đội kỹ thuật đang kiểm tra và sẽ phản hồi quý khách trong vòng 2 giờ.' },
  ],
};

const leadName = (l: LeadOption) =>
  [l.first_name, l.last_name].filter(Boolean).join(' ').trim() || l.email || l.id.slice(0, 8);

export default function MultilingualDesk() {
  const [direction, setDirection] = useState<Direction>('inbound');
  const [text, setText] = useState('');
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [leadId, setLeadId] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TranslateResult | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    let alive = true;
    fetch('/api/sales/leads')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => { if (alive && json && Array.isArray(json.data)) setLeads(json.data as LeadOption[]); })
      .catch(() => { /* danh sách khách chỉ là tiện ích, lỗi thì vẫn dịch nhanh được */ });
    return () => { alive = false; };
  }, []);

  function switchDirection(next: Direction) {
    setDirection(next); setResult(null); setError(''); setText('');
  }

  async function submit() {
    const body = text.trim();
    if (!body || loading) return;
    setLoading(true); setResult(null); setError(''); setCopied(false);
    try {
      const res = await fetch('/api/sales/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction, text: body, leadId: leadId || undefined, targetLanguage: direction === 'outbound' ? targetLanguage || undefined : undefined }),
      });
      const json = (await res.json().catch(() => ({}))) as TranslateResult;
      if (!res.ok && !json.status) {
        setError(json.error || 'Không dịch được lúc này.');
      } else {
        setResult(json);
        if (json.translatedText) {
          setHistory((h) => [{ at: new Date().toLocaleTimeString('vi-VN'), direction, source: body, result: json }, ...h].slice(0, 5));
        }
      }
    } catch {
      setError('Không kết nối được máy chủ.');
    } finally {
      setLoading(false);
    }
  }

  async function copy(value?: string | null) {
    if (!value) return;
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* trình duyệt chặn clipboard */ }
  }

  const ok = result && ['translated', 'needs_review', 'duplicate', 'no_translation_needed'].includes(result.status);
  const outLang = direction === 'inbound' ? result?.language : result?.targetLanguage;
  const isInbound = direction === 'inbound';

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Cột trái: nhập nội dung */}
      <section className="rounded-xl border border-slate-300/80 bg-white shadow-xs overflow-hidden flex flex-col">
        <div className="bg-[#0f2942] px-5 py-3.5 text-white">
          <h2 className="text-sm font-semibold text-white">Hỗ trợ khách hàng quốc tế</h2>
          <p className="text-xs text-sky-200/80 mt-0.5">
            Tự động nhận diện ngôn ngữ khách nhắn sang tiếng Việt và dịch phản hồi ngược lại.
          </p>
        </div>

        <div className="p-5 space-y-4 flex-1">
          <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-[#eef2f6] p-1">
            {([['inbound', 'Khách nhắn → Tiếng Việt'], ['outbound', 'Trả lời → Ngôn ngữ khách']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => switchDirection(id)}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${direction === id ? 'bg-[#0369a1] text-white shadow-2xs' : 'text-slate-600 hover:text-[#0f172a]'}`}>
                {label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-700">
              Gắn với khách hàng (tùy chọn)
              <select value={leadId} onChange={(e) => setLeadId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#f8fafc] px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:bg-white focus:outline-none">
                <option value="">Dịch nhanh — không lưu</option>
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>{leadName(l)}{l.company_name ? ` — ${l.company_name}` : ''}</option>
                ))}
              </select>
            </label>
            {!isInbound && (
              <label className="text-xs font-semibold text-slate-700">
                Ngôn ngữ đích
                <select value={targetLanguage} onChange={(e) => setTargetLanguage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-[#f8fafc] px-3 py-2 text-sm text-[#0f172a] focus:border-[#0369a1] focus:bg-white focus:outline-none">
                  {TARGETS.map((t) => <option key={t.code} value={t.code}>{t.label}</option>)}
                </select>
              </label>
            )}
          </div>

          <label className="block text-xs font-semibold text-slate-700">
            {isInbound ? 'Tin nhắn của khách (mọi ngôn ngữ)' : 'Câu trả lời của bạn (tiếng Việt)'}
            <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))} rows={6}
              placeholder={isInbound ? 'Dán tin nhắn của khách vào đây...' : 'Nhập câu trả lời bằng tiếng Việt...'}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-[#f8fafc] px-3 py-2.5 text-sm text-[#0f172a] focus:border-[#0369a1] focus:bg-white focus:outline-none" />
            <span className="mt-1 block text-right font-mono text-[11px] text-slate-400 tabular-nums">{text.length}/{MAX_CHARS}</span>
          </label>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1">Mẫu thử:</span>
            {SAMPLES[direction].map((s) => (
              <button key={s.label} type="button" onClick={() => { setText(s.text); setResult(null); setError(''); }}
                className="rounded-md border border-slate-200 bg-[#f8fafc] hover:border-[#0369a1] hover:bg-[#e0f2fe]/60 hover:text-[#0369a1] px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors cursor-pointer">
                {s.label}
              </button>
            ))}
          </div>

          {error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</p>}

          <button type="button" disabled={!text.trim() || loading} onClick={submit}
            className="w-full rounded-lg bg-[#0369a1] hover:bg-[#075985] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50">
            {loading ? 'Đang dịch...' : isInbound ? 'Nhận diện & Dịch sang tiếng Việt' : 'Dịch câu trả lời'}
          </button>
        </div>
      </section>

      {/* Cột phải: kết quả */}
      <section className="rounded-xl border border-slate-300/80 bg-[#eef2f6] shadow-xs overflow-hidden flex flex-col">
        <div className="flex items-center justify-between bg-[#0f2942] px-5 py-3.5 text-white">
          <h3 className="text-sm font-semibold text-white">Kết quả dịch thuật</h3>
          {outLang?.name && (
            <span className="rounded-md bg-white/10 border border-white/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-100">
              {outLang.name}{outLang.code ? ` (${outLang.code.toUpperCase()})` : ''}
            </span>
          )}
        </div>

        <div className="p-5 space-y-4 flex-1">
          {!result && (
            <div className="rounded-xl border border-slate-200/90 bg-white p-6 text-center text-xs text-slate-500">
              Nhập hoặc chọn mẫu tin nhắn bên trái rồi bấm nút dịch để xem kết quả.
            </div>
          )}

          {(result?.status === 'rejected' || result?.status === 'error') && (
            <div className="space-y-1 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
              {(result.errors?.length ? result.errors : [{ message: result.error || 'Không dịch được.' }]).map((e, i) => <p key={i}>{e.message}</p>)}
            </div>
          )}

          {ok && result && (
            <div className="space-y-3.5">
              <div className={`rounded-lg border p-3 text-xs ${result.status === 'needs_review' ? 'border-amber-200 bg-amber-50 text-amber-900' : result.status === 'duplicate' || result.status === 'no_translation_needed' ? 'border-sky-200 bg-[#e0f2fe] text-[#0c4a6e]' : 'border-emerald-200 bg-emerald-50 text-emerald-900'}`}>
                <p className="font-semibold">
                  {result.status === 'needs_review' ? 'Cần kiểm tra lại' : result.status === 'duplicate' ? 'Đã dịch trước đó' : result.status === 'no_translation_needed' ? 'Không cần dịch' : 'Đã dịch hoàn tất'}
                </p>
                {result.message && <p className="mt-0.5">{result.message}</p>}
                {result.reviewReasons?.map((r) => <p key={r}>· {REASON_LABELS[r] || r}</p>)}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                {typeof result.confidence === 'number' && (
                  <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-[#0f172a] tabular-nums">
                    Độ tin cậy: {Math.round(result.confidence * 100)}%
                  </span>
                )}
                {result.saved && <span className="rounded-md border border-sky-200 bg-[#e0f2fe] px-2.5 py-1 font-semibold text-[#0369a1]">Đã lưu lịch sử khách</span>}
                {result.languageRemembered && <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">Đã ghi nhớ ngôn ngữ</span>}
              </div>

              {result.translatedText && (
                <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#0f172a]">{isInbound ? 'Bản dịch tiếng Việt' : `Bản gửi cho khách${outLang?.name ? ` (${outLang.name})` : ''}`}</p>
                    <button type="button" onClick={() => copy(result.translatedText)} className="rounded-md border border-slate-200 bg-[#f8fafc] hover:border-[#0369a1] hover:text-[#0369a1] px-2.5 py-1 text-[11px] font-semibold text-[#0f172a] transition-colors cursor-pointer">
                      {copied ? 'Đã sao chép' : 'Sao chép'}
                    </button>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm text-[#0f172a] leading-relaxed">{result.translatedText}</p>
                </div>
              )}

              {result.backTranslation && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white/80 p-3.5 space-y-1">
                  <p className="text-[11px] font-semibold text-slate-500">Dịch ngược để kiểm tra ý nghĩa</p>
                  <p className="whitespace-pre-wrap break-words text-xs text-slate-700 leading-relaxed">{result.backTranslation}</p>
                </div>
              )}

              {result.notes && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{result.notes}</p>}
            </div>
          )}

          {history.length > 0 && (
            <div className="rounded-xl border border-slate-200/90 bg-white p-3.5">
              <p className="mb-2 text-xs font-semibold text-[#0f172a]">Lịch sử dịch gần đây</p>
              <ul className="space-y-1">
                {history.map((h, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => { setDirection(h.direction); setText(h.source); setResult(h.result); setError(''); }}
                      className="w-full truncate rounded-md px-2 py-1.5 text-left text-xs text-slate-700 hover:bg-[#f8fafc] cursor-pointer">
                      <span className="font-mono text-slate-400">{h.at}</span> · <span className="font-semibold text-[#0369a1]">{h.direction === 'inbound' ? 'Khách' : 'Trả lời'}</span> · {h.source}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
