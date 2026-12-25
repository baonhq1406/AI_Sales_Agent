'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  role: 'ai' | 'user';
  text: string;
  source?: string;
  timestamp: string;
}

export default function InteractiveAiConsole() {
  const [activeMode, setActiveMode] = useState<'voice' | 'agent'>('voice');
  const [selectedVoice, setSelectedVoice] = useState('vn-trucly-female');
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioError, setAudioError] = useState('');

  const [agentInput, setAgentInput] = useState(
    'Quy đổi 1500 USD gói Enterprise sang VND và đề xuất kịch bản tư vấn',
  );
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentResult, setAgentResult] = useState<any>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      text: 'Xin chào, tôi là trợ lý tổng đài AI Sales Agent. Bạn có thể chọn câu hỏi gợi ý hoặc bấm biểu tượng micro để trò chuyện trực tiếp về bảng giá, dùng thử và triển khai.',
      source: 'Trợ lý tư vấn',
      timestamp: 'Sẵn sàng',
    },
  ]);

  const quickQuestions = [
    { label: 'Bảng giá gói Pro', text: 'Bảng giá gói Pro bao gồm những tính năng gì?' },
    { label: 'Dùng thử 14 ngày', text: 'Chính sách dùng thử 14 ngày miễn phí hoạt động như thế nào?' },
    { label: 'Tích hợp CRM & Bảo mật', text: 'Hệ thống có hỗ trợ tích hợp CRM và triển khai hạ tầng riêng không?' },
  ];

  const voiceOptions = [
    { id: 'vn-trucly-female', name: 'Trúc Ly · Lễ tân nữ' },
    { id: 'vn-minhquan-male', name: 'Minh Quân · Tư vấn nam' },
    { id: 'vn-hoaimy-female', name: 'Hoài My · Miền Nam' },
    { id: 'vn-sontung-mtp', name: 'Sơn Tùng M-TP · Giọng nam trẻ' },
    { id: 'vn-domixi', name: 'Độ Mixi · Giọng nam năng động' },
    { id: 'vn-jack-j97', name: 'Jack J97 · Giọng miền Tây' },
  ];

  function playAudioFromBase64(base64: string, mimeType = 'audio/mpeg') {
    if (!base64) return;
    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(`data:${mimeType};base64,${base64}`);
      audioRef.current = audio;

      audio.onplay = () => setIsPlayingAudio(true);
      audio.onended = () => setIsPlayingAudio(false);
      audio.onerror = () => {
        setIsPlayingAudio(false);
        setAudioError('Không thể phát âm thanh trên trình duyệt.');
      };

      audio.play().catch(() => {
        setIsPlayingAudio(false);
      });
    } catch {
      setIsPlayingAudio(false);
    }
  }

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    }
  }

  async function handleSendQuery(queryToSend?: string) {
    const text = (queryToSend || inputText).trim();
    if (!text || isLoading) return;

    setInputText('');
    setAudioError('');
    stopAudio();

    const userMsg: Message = {
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/demo/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text,
          voice_id: selectedVoice,
        }),
      });

      const data = await res.json();
      const aiReply =
        data?.data?.speech_response ||
        data?.speech_response ||
        'Đã ghi nhận yêu cầu. Hệ thống sẽ phản hồi chi tiết ngay.';

      const audioBase64 = data?.data?.tts_audio?.audio_base64 || data?.tts_audio?.audio_base64;
      const mimeType = data?.data?.tts_audio?.mime_type || data?.tts_audio?.mime_type || 'audio/mpeg';

      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: aiReply,
          source: 'Trợ lý tư vấn · Phản hồi trực tiếp',
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      if (audioBase64) {
        playAudioFromBase64(audioBase64, mimeType);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: 'Không thể kết nối đến máy chủ Voice AI. Vui lòng thử lại sau giây lát.',
          source: 'Hệ thống',
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function toggleSpeechRecognition() {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setAudioError('Trình duyệt không hỗ trợ nhận diện giọng nói. Vui lòng nhập văn bản.');
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'vi-VN';
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsRecording(true);
        setAudioError('');
      };
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputText(transcript);
          handleSendQuery(transcript);
        }
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);
      recognition.start();
    } catch {
      setIsRecording(false);
    }
  }

  async function handleRunAgent() {
    if (!agentInput.trim() || agentLoading) return;
    setAgentLoading(true);
    setAgentResult(null);

    try {
      const res = await fetch('/api/demo/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: agentInput.trim() }),
      });
      const data = await res.json();
      setAgentResult(data?.data || data);
    } catch {
      setAgentResult({ error: 'Không thể kết nối tới trợ lý tự động hóa. Vui lòng thử lại.' });
    } finally {
      setAgentLoading(false);
    }
  }

  useEffect(() => {
    return () => {
      stopAudio();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  return (
    <div className="w-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setActiveMode('voice');
            }}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              activeMode === 'voice'
                ? 'bg-white text-[#0f172a] shadow-2xs'
                : 'text-slate-600 hover:text-[#0f172a]'
            }`}
          >
            Trợ lý thoại
          </button>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setActiveMode('agent');
            }}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              activeMode === 'agent'
                ? 'bg-white text-[#0f172a] shadow-2xs'
                : 'text-slate-600 hover:text-[#0f172a]'
            }`}
          >
            Tự động hóa
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          <span className="text-[11px] font-medium">Trực tuyến</span>
        </div>
      </div>

      {activeMode === 'voice' ? (
        <div className="flex flex-col">
          {/* Voice selector row */}
          <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-2.5 text-xs">
            <label htmlFor="demo-voice-select" className="font-medium text-zinc-600">
              Giọng phản hồi
            </label>
            <div className="flex items-center gap-2">
              <select
                id="demo-voice-select"
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-900 outline-none focus:border-blue-600"
              >
                {voiceOptions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
              {isPlayingAudio && (
                <button
                  type="button"
                  onClick={stopAudio}
                  className="rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Dừng phát
                </button>
              )}
            </div>
          </div>

          {/* Conversation thread (compact, balanced height without dead white space) */}
          <div className="h-[190px] space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#0369a1] text-white'
                      : 'border border-slate-200 bg-slate-50 text-[#0f172a]'
                  }`}
                >
                  {msg.text}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-400">
                  <span>{msg.timestamp}</span>
                  {msg.source && <span>· {msg.source}</span>}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-pulse" />
                <span>Đang truy vấn RAG và tổng hợp giọng nói...</span>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="flex flex-wrap gap-1.5 border-t border-zinc-100 bg-zinc-50/50 px-4 py-2.5">
            {quickQuestions.map((q) => (
              <button
                key={q.label}
                type="button"
                disabled={isLoading}
                onClick={() => handleSendQuery(q.text)}
                className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 transition-colors disabled:opacity-50"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendQuery();
            }}
            className="flex items-center gap-2 border-t border-zinc-200 p-3"
          >
            <button
              type="button"
              onClick={toggleSpeechRecognition}
              title={isRecording ? 'Dừng ghi âm' : 'Nói bằng micro'}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors ${
                isRecording
                  ? 'border-red-300 bg-red-50 text-red-600'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.75}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Nhập câu hỏi tư vấn sản phẩm hoặc dịch vụ..."
              className="h-9 flex-1 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-[13px] text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-blue-600 focus:bg-white transition-colors"
            />

            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="h-9 rounded-md bg-[#0369a1] px-4 text-xs font-semibold text-white hover:bg-[#075985] transition-colors disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
            >
              Gửi
            </button>
          </form>

          {audioError && (
            <div className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs text-red-700">
              {audioError}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 p-4">
          <div className="space-y-1.5">
            <label htmlFor="demo-agent-input" className="block text-xs font-medium text-zinc-700">
              Nhập yêu cầu xử lý tự động
            </label>
            <textarea
              id="demo-agent-input"
              rows={3}
              value={agentInput}
              onChange={(e) => setAgentInput(e.target.value)}
              className="w-full rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] text-zinc-950 outline-none focus:border-blue-600 focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Tự động lập kế hoạch và đề xuất hành động
            </span>
            <button
              type="button"
              onClick={handleRunAgent}
              disabled={agentLoading || !agentInput.trim()}
              className="rounded-md bg-[#0369a1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985] transition-colors disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
            >
              {agentLoading ? 'Đang xử lý...' : 'Thực thi'}
            </button>
          </div>

          <div className="min-h-[168px] rounded-lg border border-zinc-200 bg-zinc-50 p-3.5 text-xs">
            {agentResult ? (
              agentResult.error ? (
                <p className="text-red-700">{agentResult.error}</p>
              ) : (
                <div className="space-y-2.5 text-zinc-700">
                  {agentResult.task_title && (
                    <p className="font-semibold text-zinc-950">{agentResult.task_title}</p>
                  )}
                  {agentResult.react_trace?.thought && (
                    <p className="leading-relaxed text-zinc-600">
                      <span className="font-medium text-zinc-900">Phân tích: </span>
                      {agentResult.react_trace.thought}
                    </p>
                  )}
                  {agentResult.content && (
                    <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-md border border-zinc-200 bg-white p-2.5 font-mono text-[11px] text-zinc-800">
                      {typeof agentResult.content === 'string'
                        ? agentResult.content
                        : JSON.stringify(agentResult.content, null, 2)}
                    </pre>
                  )}
                </div>
              )
            ) : (
              <p className="text-zinc-400">
                Kết quả phân tích và đề xuất hành động sẽ hiển thị tại đây.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
