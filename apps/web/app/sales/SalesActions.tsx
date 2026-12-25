'use client';
import { useEffect, useState } from 'react';
type Recommendation={leadId:string;name:string;priority:string;action:string;reason:string};
type Approved={id:string;lead_id:string|null;entity_id:string;payload:Record<string,unknown>;followup_id:string|null;followup_status:string|null;sent_at:string|null;due_at:string|null};
type Retention={id:string;input:Record<string,unknown>;output:Record<string,unknown>};
async function request<T>(path:string,body?:object):Promise<T>{
  const res=await fetch('/api/sales/actions/'+path,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await res.json();
  if(!res.ok)throw new Error(typeof data.error==='string'?data.error:data.error?.message||'Không thể xử lý yêu cầu');
  return data.data;
}
function formatDate(value:string|null){return value?new Date(value).toLocaleString('vi-VN'):'—';}
export function NextBestActions(){
  const [items,setItems]=useState<Recommendation[]>([]);
  const [state,setState]=useState<'idle'|'loading'|'done'|'error'>('idle');
  const [error,setError]=useState('');
  async function generate(){
    setState('loading');setError('');
    try {const data=await request<{recommendations:Recommendation[]}>('recommendations');setItems(data.recommendations);setState('done');}
    catch(e){setError(e instanceof Error?e.message:'Không thể lấy đề xuất');setState('error');}
  }
  return <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl font-bold text-slate-900">AI Next Best Action</h2><p className="text-sm text-slate-500">Ưu tiên khách hàng dựa trên điểm lead, tương tác và nguy cơ rời bỏ.</p></div>
      <button disabled={state==='loading'} onClick={generate} aria-busy={state==='loading'} className={`rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-50 ${state==='loading'?'motion-busy':''}`}>{state==='loading'?'AI đang phân tích...':'Phân tích bằng AI'}</button>
    </div>
    {state==='error'&&<p role="alert" className="mt-4 text-red-600">{error}</p>}
    {state==='done'&&!items.length&&<p className="mt-4 text-slate-500">Chưa có khách hàng để phân tích.</p>}
    <div className="mt-4 grid gap-3">{items.map(r=><article key={r.leadId} className="motion-result rounded-xl border border-slate-200 p-4"><div className="flex justify-between gap-2"><b>{r.name}</b><span className="text-sm font-semibold text-indigo-700">{({high:'Ưu tiên cao',medium:'Trung bình',low:'Thấp'} as Record<string,string>)[r.priority]}</span></div><p className="mt-2 font-medium">{r.action}</p><p className="mt-1 text-sm text-slate-600">{r.reason}</p></article>)}</div>
  </section>;
}
export function FollowupsAndRetention({refreshKey}:{refreshKey:number|null}){
  const [approved,setApproved]=useState<Approved[]>([]);
  const [retention,setRetention]=useState<Retention[]>([]);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  async function load(){
    setLoading(true);setError('');
    try{const [a,r]=await Promise.all([request<Approved[]>('approved'),request<Retention[]>('retention')]);setApproved(a);setRetention(r);}
    catch(e){setError(e instanceof Error?e.message:'Không thể tải dữ liệu');}
    finally{setLoading(false);}
  }
  useEffect(()=>{void load();},[refreshKey]);
  async function markSent(a:Approved){
    const leadId=a.lead_id;
    if(!leadId){setError('Báo giá chưa liên kết với khách hàng');return;}
    if(!window.confirm('Xác nhận báo giá này đã thực sự gửi đến khách hàng và khách hàng đồng ý nhận email nhắc phản hồi?'))return;
    setBusy(true);setError('');
    try{await request('approved/'+a.id+'/sent',{leadId,consent:true});await load();}
    catch(e){setError(e instanceof Error?e.message:'Không thể lập lịch');}finally{setBusy(false);}
  }
  async function cancel(id:string){
    setBusy(true);setError('');
    try{await request('followups/'+id+'/cancel',{});await load();}
    catch(e){setError(e instanceof Error?e.message:'Không thể hủy');}finally{setBusy(false);}
  }
  return <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold">Follow-up báo giá & giữ chân khách hàng</h2><button className="rounded-lg border px-3 py-2" onClick={load} disabled={loading||busy}>Làm mới</button></div>
    {loading&&<p className="motion-loading-text" role="status">Đang tải...</p>}{error&&<p role="alert" className="mt-3 text-red-600">{error}</p>}
    <h3 className="mt-5 font-semibold">Báo giá đã duyệt</h3>
    {!loading&&!approved.length&&<p className="text-slate-500">Chưa có báo giá đã duyệt.</p>}
    {approved.map(a=><article key={a.id} className="motion-result mt-3 rounded-xl border p-4"><p className="font-medium">{String(a.payload.customer||a.payload.customer_name||a.id.slice(0,8))}</p><p className="text-sm text-slate-500">Đã gửi: {formatDate(a.sent_at)} · Lịch nhắc: {formatDate(a.due_at)} · {a.followup_status||'Chưa ghi nhận gửi'}</p>
      {!a.followup_id?<button disabled={busy||!a.lead_id} onClick={()=>markSent(a)} className="mt-2 rounded-lg bg-indigo-600 px-3 py-2 text-white">{a.lead_id?'Xác nhận đã gửi và lập lịch':'Chưa liên kết khách hàng'}</button>:a.followup_status==='pending'&&<button disabled={busy} onClick={()=>cancel(a.followup_id!)} className="mt-2 rounded-lg border px-3 py-2">Hủy nhắc</button>}</article>)}
    <h3 className="mt-6 font-semibold">Tác vụ giữ chân (WF-22)</h3>
    {!loading&&!retention.length&&<p className="text-slate-500">Chưa có tác vụ cần xử lý.</p>}
    {retention.map(t=><article key={t.id} className="motion-result mt-3 rounded-xl border p-4"><p className="font-semibold">{String(t.output.risk_level||t.input.risk_level||'')} · {String(t.output.customer_name||t.input.lead_id||'Khách hàng')}</p><p className="mt-1 text-sm">{String(t.output.recommended_action||'Liên hệ và kiểm tra tình trạng khách hàng')}</p><p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{String(t.output.retention_script||'Chưa có kịch bản AI trong tác vụ cũ')}</p><p className="mt-2 text-xs text-slate-500">Hạn phản hồi: {String(t.output.response_deadline||'—')} · Cần nhân viên xem lại trước khi liên hệ.</p></article>)}
  </section>;
}
