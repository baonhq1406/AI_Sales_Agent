'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  role: 'ai' | 'user';
  text: string;
  timestamp: string;
}

const VOICE_OPTIONS = [
  {
    id: 'vn-trucly-female',
    name: 'Trúc Ly',
    role: 'Nữ · Miền Bắc · Tự nhiên',
    orb: 'from-sky-400 via-blue-500 to-cyan-400',
  },
  {
    id: 'vn-thuydung-female',
    name: 'Thùy Dung',
    role: 'Nữ · Miền Nam · Chuyên nghiệp',
    orb: 'from-teal-400 via-emerald-500 to-cyan-500',
  },
  {
    id: 'vn-haidang-male',
    name: 'Hải Đăng',
    role: 'Nam · Miền Bắc · Điềm đạm',
    orb: 'from-blue-500 via-sky-600 to-indigo-600',
  },
  {
    id: 'vn-minhtriet-male',
    name: 'Minh Triết',
    role: 'Nam · Miền Nam · Chuẩn xác',
    orb: 'from-slate-600 via-sky-700 to-slate-800',
  },
];

const QUICK_QUESTIONS = [
  { label: 'Giá gói Pro', text: 'Bảng giá gói Pro bao gồm những tính năng gì?' },
  { label: 'Dùng thử 14 ngày', text: 'Chính sách dùng thử 14 ngày miễn phí hoạt động như thế nào?' },
  { label: 'Tích hợp CRM', text: 'Hệ thống có hỗ trợ tích hợp CRM và triển khai hạ tầng riêng không?' },
];

export default function InteractiveAiConsole() {
  const [selectedVoice, setSelectedVoice] = useState('vn-trucly-female');
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioError, setAudioError] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      text: 'Xin chào! Chọn giọng nói bên trái và bấm câu hỏi gợi ý hoặc nói qua micro để nghe thử ngay.',
      timestamp: 'Sẵn sàng',
    },
  ]);

  const activeVoice = VOICE_OPTIONS.find((v) => v.id === selectedVoice) || VOICE_OPTIONS[0];

  function playAudioFromBase64(base64: string, mimeType = 'audio/mpeg') {
    if (!base64) return;
    try {
      if (audioRef.current) audioRef.current.pause();
      const audio = new Audio(`data:${mimeType};base64,${base64}`);
      audioRef.current = audio;
      audio.playbackRate = 1.15;
      if ('preservesPitch' in audio) {
        (audio as any).preservesPitch = true;
      }
      audio.onplay = () => setIsPlayingAudio(true);
      audio.onended = () => setIsPlayingAudio(false);
      audio.onerror = () => {
        setIsPlayingAudio(false);
        setAudioError('Không thể phát âm thanh trên trình duyệt.');
      };
      audio.play().catch(() => setIsPlayingAudio(false));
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

    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        text,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/demo/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text, voice_id: selectedVoice }),
      });
      const data = await res.json();
      const aiReply =
        data?.data?.speech_response ||
        data?.speech_response ||
        'Đã ghi nhận yêu cầu. Hệ thống sẽ phản hồi ngay.';

      const audioBase64 = data?.data?.tts_audio?.audio_base64 || data?.tts_audio?.audio_base64;
      const mimeType = data?.data?.tts_audio?.mime_type || data?.tts_audio?.mime_type || 'audio/mpeg';

      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: aiReply,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      if (audioBase64) playAudioFromBase64(audioBase64, mimeType);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: 'Chưa thể kết nối tới tổng đài lúc này. Vui lòng thử lại.',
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
      setAudioError('Trình duyệt không hỗ trợ micro. Vui lòng nhập văn bản.');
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
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-elevated">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: ElevenLabs-style Visual Voice Picker */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200/80 bg-[#f8fafc] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#0f172a]">Chọn giọng nói</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Trực tuyến
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
            {VOICE_OPTIONS.map((v) => {
              const isSelected = selectedVoice === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVoice(v.id)}
                  className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0369a1] bg-white shadow-xs ring-1 ring-[#0369a1]/15'
                      : 'border-transparent bg-white/60 hover:bg-white hover:border-slate-200'
                  }`}
                >
                  <span
                    className={`h-8 w-8 shrink-0 rounded-full bg-gradient-to-br ${v.orb} shadow-inner`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#0f172a]">{v.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{v.role}</p>
                  </div>
                  {isSelected && (
                    <svg className="h-4 w-4 shrink-0 text-[#0369a1]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Clean Interactive Voice & Chat Stage */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-white">
          {/* Active Speaker Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span
                className={`h-7 w-7 rounded-full bg-gradient-to-br ${activeVoice.orb}`}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[#0f172a]">{activeVoice.name}</p>
                <p className="text-[11px] text-slate-500">{activeVoice.role}</p>
              </div>
            </div>

            {isPlayingAudio ? (
              <div className="flex items-center gap-3">
                <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-1" />
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-2" />
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-3" />
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-4" />
                </div>
                <button
                  type="button"
                  onClick={stopAudio}
                  className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Dừng phát
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-400">Nghe thử trực tiếp</span>
            )}
          </div>

          {/* Messages */}
          <div className="h-[190px] space-y-3 overflow-y-auto px-5 py-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#0369a1] text-white'
                      : 'border border-slate-200/80 bg-[#f8fafc] text-[#0f172a]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0369a1] animate-pulse" />
                <span>Đang trả lời...</span>
              </div>
            )}
          </div>

          {/* Quick Chips + Input */}
          <div className="border-t border-slate-100 bg-[#f8fafc]/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSendQuery(q.text)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-[#0369a1] hover:text-[#0369a1] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendQuery();
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                title={isRecording ? 'Dừng ghi âm' : 'Nói bằng micro'}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                  isRecording
                    ? 'border-red-300 bg-red-50 text-red-600'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#0f172a]'
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                  />
                </svg>
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Nhập câu hỏi hoặc bấm micro để nói..."
                className="h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-[#0f172a] placeholder:text-slate-400 outline-none focus:border-[#0369a1] transition-colors"
              />

              <button
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className="h-10 rounded-lg bg-[#0369a1] px-4 text-xs font-semibold text-white hover:bg-[#075985] transition-colors disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
              >
                Gửi
              </button>
            </form>

            {audioError && <p className="text-xs text-red-600">{audioError}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
