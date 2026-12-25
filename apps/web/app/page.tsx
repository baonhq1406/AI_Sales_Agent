import Link from 'next/link';
import InteractiveAiConsole from '@/components/InteractiveAiConsole';

const metrics = [
  { label: 'Độ trễ đàm thoại', value: '< 500ms', note: 'STT · Gemini LLM · RVC TTS' },
  { label: 'Kho tri thức vector', value: 'pgvector', note: 'Tìm kiếm ngữ nghĩa PostgreSQL 17' },
  { label: 'Phân hệ vận hành', value: 'WF-01 – WF-06', note: 'Voice AI, Orchestrator & API Gateway' },
  { label: 'Mô hình triển khai', value: 'Self-hosted', note: 'Docker Compose & GPU TTS nội bộ' },
];

export default function HomePage() {
  return (
    <main className="bg-[#f6f9fc]">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 pt-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-[#0052cc]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0052cc]" />
                <span>Nền tảng bán hàng tự động &amp; Tổng đài Voice AI</span>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-[#0a2540] sm:text-4xl lg:text-[44px] lg:leading-[1.14]">
                Vận hành bán hàng thông minh với tổng đài Voice AI hai chiều
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#425466]">
                Tự động gọi tư vấn khách hàng tiềm năng, tiếp nhận cuộc gọi đến 24/7 theo kho tri thức pgvector và điều phối báo giá khép kín ngay trong một không gian làm việc thống nhất.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/sales"
                  className="inline-flex items-center justify-center rounded-md bg-[#0052cc] px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-[#0747a6] transition-colors"
                >
                  Mở Sales Workspace
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-[#0a2540] hover:bg-slate-50 transition-colors"
                >
                  Xem báo cáo BI
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-md px-3 py-2.5 text-sm font-medium text-[#0052cc] hover:underline underline-offset-4 transition-colors"
                >
                  Gửi yêu cầu thử nghiệm
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-6">
                <div>
                  <p className="text-sm font-semibold text-[#0a2540]">JWT &amp; RBAC</p>
                  <p className="text-xs text-slate-500 mt-0.5">Phân quyền chuẩn doanh nghiệp</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0a2540]">PostgreSQL 17</p>
                  <p className="text-xs text-slate-500 mt-0.5">Tích hợp pgvector RAG</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0a2540]">GPU RVC v2</p>
                  <p className="text-xs text-slate-500 mt-0.5">Giọng nói tự nhiên nội bộ</p>
                </div>
              </div>
            </div>

            {/* Right Live Interactive Product Console */}
            <div className="lg:col-span-6">
              <InteractiveAiConsole />
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-b border-slate-200 bg-[#f6f9fc]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {metrics.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <p className="text-2xl font-semibold tracking-tight text-[#0a2540] tabular-nums">
                  {item.value}
                </p>
                <p className="text-xs text-slate-500">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product UI Showcase 1: Voice AI Outbound & Inbound (WF-01 & WF-02) */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Authentic Product UI Preview (Stripe / Intercom style) */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-[#f6f9fc] p-5 sm:p-6">
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  {/* Mockup Window Header */}
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                      <span className="font-mono text-xs font-semibold text-[#0a2540]">
                        WF-01 · Outbound Call Session
                      </span>
                    </div>
                    <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-medium text-[#0052cc] tabular-nums">
                      01:24 · Live
                    </span>
                  </div>

                  {/* Transcript Preview */}
                  <div className="space-y-3 p-4">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0052cc] text-[10px] font-semibold text-white">
                        AI
                      </span>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-[#0a2540]">
                        Chào anh Minh, em gọi từ bộ phận tư vấn giải pháp bán hàng. Bên mình đang cần tự động hóa tổng đài chăm sóc khách hàng phải không ạ?
                      </div>
                    </div>

                    <div className="flex items-start justify-end gap-2.5">
                      <div className="rounded-lg bg-[#0052cc] px-3 py-2 text-xs leading-relaxed text-white">
                        Đúng rồi em, bên anh cần gói cho 15 nhân sự, báo giá và chính sách dùng thử thế nào?
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0052cc] text-[10px] font-semibold text-white">
                        AI
                      </span>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-[#0a2540]">
                        Dạ với quy mô 15 nhân sự, gói Pro đang hỗ trợ dùng thử 14 ngày miễn phí và tích hợp sẵn CRM. Em gửi báo giá chi tiết qua email cho anh ngay nhé.
                      </div>
                    </div>
                  </div>

                  {/* Live Extraction Footer */}
                  <div className="grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-200 bg-slate-50/70 px-4 py-3 text-xs">
                    <div className="pr-3">
                      <p className="text-[11px] text-slate-500">Ý định</p>
                      <p className="font-medium text-[#0a2540]">Yêu cầu báo giá</p>
                    </div>
                    <div className="px-3">
                      <p className="text-[11px] text-slate-500">Lead Score</p>
                      <p className="font-mono font-semibold text-emerald-700 tabular-nums">88 / 100</p>
                    </div>
                    <div className="pl-3">
                      <p className="text-[11px] text-slate-500">Bước tiếp theo</p>
                      <p className="font-medium text-[#0052cc]">Kích hoạt WF-03</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <p className="font-mono text-xs font-semibold text-[#0052cc]">
                  WF-01 &amp; WF-02 · VOICE AI TELEPHONY
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-[#0a2540] sm:text-3xl">
                  Tổng đài nghe gọi AI chủ động tiếp cận và giải đáp 24/7
                </h2>
                <p className="text-sm leading-relaxed text-[#425466]">
                  Tích hợp nhận diện giọng nói tốc độ cao (STT), mô hình ngôn ngữ tra cứu trực tiếp kho tri thức sản phẩm và tổng hợp giọng nói tự nhiên — giúp đội ngũ kinh doanh không bỏ lỡ bất kỳ khách hàng tiềm năng nào.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-[#f6f9fc] p-4">
                  <span className="font-mono text-[11px] font-semibold text-[#0052cc]">WF-01</span>
                  <h3 className="mt-1.5 text-sm font-semibold text-[#0a2540]">
                    Voice AI Outbound Calling
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#425466]">
                    Chủ động gọi điện giới thiệu sản phẩm, xử lý từ chối theo ngữ cảnh và tự động cập nhật kết quả cuộc gọi về CRM.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-[#f6f9fc] p-4">
                  <span className="font-mono text-[11px] font-semibold text-[#0052cc]">WF-02</span>
                  <h3 className="mt-1.5 text-sm font-semibold text-[#0a2540]">
                    Inbound AI Receptionist
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#425466]">
                    Tiếp nhận cuộc gọi đến tức thì, trả lời chính xác từ pgvector RAG và tự động chuyển máy cho nhân viên khi gặp ca khó.
                  </p>
                </div>
              </div>

              <div>
                <Link
                  href="/sales"
                  className="inline-flex items-center text-sm font-medium text-[#0052cc] hover:underline underline-offset-4"
                >
                  Trải nghiệm tổng đài Voice AI trong Sales Workspace &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product UI Showcase 2: Voice Engine & pgvector RAG Pipeline */}
      <section className="bg-[#f6f9fc] py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 order-2 lg:order-1">
              <div className="space-y-3">
                <p className="font-mono text-xs font-semibold text-[#0052cc]">
                  LOCAL GPU VOICE ENGINE · PGVECTOR RAG
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-[#0a2540] sm:text-3xl">
                  Xử lý giọng nói trên GPU nội bộ, dữ liệu tri thức luôn trong tầm kiểm soát
                </h2>
                <p className="text-sm leading-relaxed text-[#425466]">
                  Chuyển đổi giọng nói RVC v2 thời gian thực trực tiếp trên máy chủ GPU cục bộ kết hợp cơ sở dữ liệu vector PostgreSQL 17, tối ưu độ trễ, chi phí vận hành và bảo mật thông tin khách hàng.
                </p>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                <div className="flex items-center justify-between px-4 py-3 text-xs">
                  <span className="font-medium text-[#0a2540]">Nhận diện giọng nói (STT)</span>
                  <span className="font-mono text-slate-600">Groq Whisper Large v3 Turbo</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-xs">
                  <span className="font-medium text-[#0a2540]">Tổng hợp giọng nói (TTS)</span>
                  <span className="font-mono text-slate-600">Edge TTS + RVC v2 CUDA</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-xs">
                  <span className="font-medium text-[#0a2540]">Truy xuất tri thức (RAG)</span>
                  <span className="font-mono text-slate-600">PostgreSQL 17 · pgvector 0.8.7</span>
                </div>
              </div>
            </div>

            {/* Right Interactive-style Pipeline Architecture Graphic (Pure UI/SVG, no AI photo) */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-xs font-semibold text-[#0a2540]">
                    Luồng xử lý thoại thời gian thực
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    GPU Ready
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      step: '01',
                      title: 'Thu âm & Nhận diện giọng nói (STT)',
                      detail: 'Web Audio / VoIP → Groq Whisper v3 Turbo',
                      metric: '180ms',
                    },
                    {
                      step: '02',
                      title: 'Truy vấn ngữ nghĩa pgvector RAG',
                      detail: 'Tìm kiếm tài liệu giá, chính sách & tồn kho',
                      metric: '45ms',
                    },
                    {
                      step: '03',
                      title: 'Suy luận phản hồi (LLM Engine)',
                      detail: 'Gemini 3.5 Flash · Kịch bản bán hàng chuẩn hóa',
                      metric: '210ms',
                    },
                    {
                      step: '04',
                      title: 'Tổng hợp giọng nói RVC v2 CUDA',
                      detail: 'Phát âm thanh trực tiếp 24kHz trên RTX 4060',
                      metric: 'Cached',
                    },
                  ].map((node) => (
                    <div
                      key={node.step}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#f6f9fc] px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white border border-slate-200 font-mono text-[11px] font-semibold text-[#0052cc]">
                          {node.step}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#0a2540]">{node.title}</p>
                          <p className="truncate text-[11px] text-slate-500">{node.detail}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded bg-white border border-slate-200 px-2 py-0.5 font-mono text-[11px] text-slate-600 tabular-nums">
                        {node.metric}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product UI Showcase 3: Multi-Agent Orchestration & Architecture (WF-03 .. WF-06) */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Clean Architecture Topology Diagram (Pure UI/SVG) */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-[#f6f9fc] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0a2540]">
                    Kiến trúc hệ thống Self-Hosted (WF-05 &amp; WF-06)
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">Docker Compose</span>
                </div>

                {/* Layer 1: Client */}
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0a2540]">Next.js 16 Dashboard &amp; Sales UI</span>
                    <span className="font-mono text-[11px] text-[#0052cc]">:3001</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Voice Workspace, Customer 360, Approval HITL &amp; Analytics BI
                  </p>
                </div>

                {/* Connector */}
                <div className="flex justify-center">
                  <div className="h-4 w-px bg-slate-300" />
                </div>

                {/* Layer 2: Core API + n8n */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0052cc]">NestJS Core API</span>
                      <span className="font-mono text-[11px] text-[#0052cc]">:3000</span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#425466]">
                      WF-05 · JWT Auth, API Key Guard, REST Gateway
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0a2540]">n8n Orchestrator</span>
                      <span className="font-mono text-[11px] text-slate-500">:5678</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      WF-01..04 · Active Webhooks &amp; Agent Tools
                    </p>
                  </div>
                </div>

                {/* Connector */}
                <div className="flex justify-center">
                  <div className="h-4 w-px bg-slate-300" />
                </div>

                {/* Layer 3: Data + GPU */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0a2540]">PostgreSQL 17 + pgvector</span>
                      <span className="font-mono text-[11px] text-slate-500">:5435</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      12 bảng nghiệp vụ, vector embeddings &amp; lịch sử chạy
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0a2540]">Local RVC v2 TTS</span>
                      <span className="font-mono text-[11px] text-emerald-700">:8008</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      CUDA RTX 4060 · Tổng hợp giọng nói độ trễ thấp
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right WF-03 .. WF-06 Cards */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <p className="font-mono text-xs font-semibold text-[#0052cc]">
                  WF-03 → WF-06 · ORCHESTRATION &amp; CORE PLATFORM
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-[#0a2540] sm:text-3xl">
                  Điều phối đa tác tử trên nền tảng API và Docker tự chủ
                </h2>
                <p className="text-sm leading-relaxed text-[#425466]">
                  Mọi tương tác đều được phân tích ngữ cảnh, kích hoạt công cụ tự động và đồng bộ qua một cổng API thống nhất với cơ chế xác thực hai lớp.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <span className="inline-block rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0052cc]">
                    WF-03
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-[#0a2540]">
                    Multi-Agent Orchestrator
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#425466]">
                    Phân tích ngữ cảnh sau mỗi cuộc gọi để chọn đúng luồng báo giá, phê duyệt quản lý hay nuôi dưỡng lead.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <span className="inline-block rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0052cc]">
                    WF-04
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-[#0a2540]">
                    Autonomous Workflow Agent
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#425466]">
                    Tự động lập kế hoạch và gọi các API bên ngoài như tính ROI, soạn email chăm sóc và đồng bộ CRM.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <span className="inline-block rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0052cc]">
                    WF-05
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-[#0a2540]">
                    Core Backend API Gateway
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#425466]">
                    REST API trên NestJS TypeScript xử lý xác thực JWT &amp; API Key, kết nối toàn bộ hệ sinh thái.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <span className="inline-block rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0052cc]">
                    WF-06
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-[#0a2540]">
                    Deployment &amp; Architecture
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#425466]">
                    Đóng gói Docker Compose cho n8n, NestJS, Next.js và PostgreSQL pgvector chạy độc lập.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="enterprise-card flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center">
          <div className="max-w-xl space-y-1.5">
            <h2 className="text-lg font-semibold tracking-tight text-[#0a2540]">
              Sẵn sàng trải nghiệm Sales Workspace?
            </h2>
            <p className="text-sm text-[#425466]">
              Đăng nhập bằng tài khoản quản trị hoặc nhân viên kinh doanh để gọi thử tổng đài Voice AI và kiểm tra luồng điều phối WF-01 đến WF-06.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/login"
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0a2540] hover:bg-slate-50 transition-colors"
            >
              Đăng nhập
            </Link>
            <Link
              href="/sales"
              className="rounded-md bg-[#0052cc] px-4 py-2 text-sm font-medium text-white hover:bg-[#0747a6] transition-colors"
            >
              Vào Workspace
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
