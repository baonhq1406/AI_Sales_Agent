'use client';

import { useEffect, useRef, useState } from 'react';
import { RETAIL_PRODUCTS, RetailProduct } from '@/lib/retail-catalog.data';

type WorkflowKey = 'wf01' | 'wf02';

interface VoiceProfile {
  id: string;
  display_name: string;
  type: string;
  gender: string;
  region: string;
  description: string;
  playback_rate: number;
  pitch_shift: number;
}

interface LeadOption {
  id: string;
  name: string;
  company: string;
  phone: string;
  score: number;
}

export type CallStatus = 'idle' | 'dialing' | 'connected' | 'ended';
export type CallSpeakerState = 'ai_speaking' | 'user_listening' | 'ai_thinking' | 'idle';

export interface LiveCallTurn {
  role: 'ai' | 'customer';
  text: string;
  timestamp: string;
}

type UserProfile = {
  id?: string;
  role?: string;
  displayName?: string;
  email?: string;
};

export default function WorkflowConsole({
  onApprovalCreated,
  currentUser,
}: {
  onApprovalCreated?: () => void;
  currentUser?: UserProfile | null;
}) {
  const isAdmin = currentUser?.role === 'admin';
  const [activeWf, setActiveWf] = useState<WorkflowKey>('wf01');
  const [voices, setVoices] = useState<VoiceProfile[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('vn-trucly-female');
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [phone, setPhone] = useState('0905112233');

  // Preview voice & speech speed state
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewVoiceId, setPreviewVoiceId] = useState<string | null>(null);
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.15);
  const speechSpeedRef = useRef<number>(1.15);
  useEffect(() => {
    speechSpeedRef.current = speechSpeed;
  }, [speechSpeed]);

  // Live Phone Call Engine State (Gọi ra & Gọi đến)
  const [callStatus, setCallStatus] = useState<CallStatus>('idle');
  const [callSpeakerState, setCallSpeakerState] = useState<CallSpeakerState>('idle');
  const [callDurationSec, setCallDurationSec] = useState(0);
  const [liveTurns, setLiveTurns] = useState<LiveCallTurn[]>([]);
  const [liveInterimSpeech, setLiveInterimSpeech] = useState('');
  const [callReport, setCallReport] = useState<any>(null);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [customCallInput, setCustomCallInput] = useState('');

  // Autonomous Background Engine State (Báo giá + Chăm sóc sau cuộc gọi)
  const [wf03Result, setWf03Result] = useState<any>(null);
  const [wf04Result, setWf04Result] = useState<any>(null);
  const [copiedToast, setCopiedToast] = useState<string | null>(null);
  const [autoBgStatus, setAutoBgStatus] = useState<'idle' | 'running' | 'completed' | 'error'>('idle');

  // Demo Scenario Mode: 'b2b' (Mặc định Doanh nghiệp B2B) vs 'retail' (Test Shop Công Nghệ Thực Tế)
  const [scenarioMode, setScenarioMode] = useState<'b2b' | 'retail'>('b2b');
  const scenarioModeRef = useRef<'b2b' | 'retail'>('b2b');
  useEffect(() => {
    scenarioModeRef.current = scenarioMode;
  }, [scenarioMode]);

  // Retail Catalog State (134+ items)
  const [retailSearch, setRetailSearch] = useState('');
  const [retailCategory, setRetailCategory] = useState<string>('all');
  const [isCatalogExpanded, setIsCatalogExpanded] = useState(false);
  const [retailPage, setRetailPage] = useState(1);

  // Audio player & recognition refs
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const activeAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioCacheRef = useRef<Map<string, { b64: string; mime: string }>>(new Map());
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const callTimerRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptScrollRef = useRef<HTMLDivElement | null>(null);

  // Synchronization refs for async callbacks
  const callStatusRef = useRef<CallStatus>('idle');
  const callDurationSecRef = useRef<number>(0);
  const interimSpeechRef = useRef<string>('');
  const isMicMutedRef = useRef<boolean>(false);
  const selectedVoiceIdRef = useRef<string>('vn-trucly-female');

  useEffect(() => {
    selectedVoiceIdRef.current = selectedVoiceId;
  }, [selectedVoiceId]);

  useEffect(() => {
    callStatusRef.current = callStatus;
  }, [callStatus]);

  useEffect(() => {
    callDurationSecRef.current = callDurationSec;
  }, [callDurationSec]);

  useEffect(() => {
    interimSpeechRef.current = liveInterimSpeech;
  }, [liveInterimSpeech]);

  useEffect(() => {
    isMicMutedRef.current = isMicMuted;
  }, [isMicMuted]);

  // Live Call Duration Timer
  useEffect(() => {
    if (callStatus === 'connected') {
      setCallDurationSec(0);
      callTimerRef.current = setInterval(() => {
        setCallDurationSec((prev) => prev + 1);
      }, 1000);
    } else {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    }
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    };
  }, [callStatus]);

  // Auto-scroll transcript box
  useEffect(() => {
    if (transcriptScrollRef.current) {
      transcriptScrollRef.current.scrollTop = transcriptScrollRef.current.scrollHeight;
    }
  }, [liveTurns, liveInterimSpeech]);

  // Clean-up on unmount
  useEffect(() => {
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
    };
  }, []);

  function formatDuration(sec: number) {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!audioContextRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          audioContextRef.current = new AudioCtx();
        }
      }
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume().catch(() => {});
      }
      return audioContextRef.current;
    } catch {
      return null;
    }
  }

  function playTelecomTone(type: 'dial' | 'hangup') {
    if (typeof window === 'undefined') return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      if (type === 'dial') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.frequency.value = 350;
        osc2.frequency.value = 440;
        gain.gain.value = 0.08;
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start();
        osc2.start();
        setTimeout(() => {
          try {
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
            setTimeout(() => {
              try { osc1.stop(); } catch {}
              try { osc2.stop(); } catch {}
            }, 180);
          } catch {}
        }, 900);
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 480;
        gain.gain.value = 0.1;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
          try {
            osc.stop();
          } catch {}
        }, 250);
      }
    } catch {}
  }

  useEffect(() => {
    // Load leads
    fetch('/api/sales/leads')
      .then((r) => r.json())
      .then((res) => {
        const rows = Array.isArray(res?.data) ? res.data : [];
        const mapped: LeadOption[] = rows.map((r: any) => ({
          id: String(r.id || ''),
          name: [r.first_name, r.last_name].filter(Boolean).join(' ') || 'Khách hàng',
          company: String(r.company_name || 'Doanh nghiệp'),
          phone: String(r.phone || '+84905112233'),
          score: Number(r.score || 70),
        }));
        setLeads(mapped);
        if (mapped.length > 0) {
          setSelectedLeadId(mapped[0].id);
          setPhone(mapped[0].phone);
        }
      })
      .catch(() => undefined);

    // Load voices
    fetch('/api/sales/voice-workflows?action=voices')
      .then((r) => r.json())
      .then((res) => {
        const list = res?.data?.voices || res?.voices || [];
        if (Array.isArray(list) && list.length > 0) {
          setVoices(list);
          const sontungVoice = list.find((v: any) => v.id.includes('sontung'));
          setSelectedVoiceId(sontungVoice ? sontungVoice.id : list[0].id);
        }
      })
      .catch(() => undefined);

    // Pre-warm background autonomous engine
    triggerAutonomousBackgroundExecution();
  }, []);

  function b64toBlob(b64Data: string, contentType = 'audio/wav'): Blob {
    const byteCharacters = atob(b64Data);
    const byteArrays = [];
    const sliceSize = 1024;
    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      const slice = byteCharacters.slice(offset, offset + sliceSize);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }
    return new Blob(byteArrays, { type: contentType });
  }

  function getGreetingText(
    wf: 'wf01' | 'wf02',
    voiceId: string,
    leadName = 'Quý khách',
    scenario: 'b2b' | 'retail' = 'b2b',
  ) {
    const agentName =
      voiceId === 'vn-thuydung-female'
        ? 'Thùy Dung'
        : voiceId === 'vn-haidang-male'
          ? 'Hải Đăng'
          : voiceId === 'vn-minhtriet-male'
            ? 'Minh Triết'
            : 'Trúc Ly';

    if (scenario === 'retail') {
      if (wf === 'wf01') {
        return `Chào anh chị ${leadName}, em là ${agentName} từ TechZone. Em hỗ trợ tư vấn giá và ưu đãi iPhone, MacBook hôm nay ạ?`;
      }
      return `TechZone xin chào, em là ${agentName}. Anh chị đang cần tra cứu giá hay tồn kho sản phẩm nào ạ?`;
    }

    if (wf === 'wf01') {
      return `Chào anh chị ${leadName}, em là ${agentName} từ AI Sales Agent. Em gọi hỗ trợ tư vấn giải pháp tổng đài Voice AI cho bên mình ạ.`;
    }
    return `Tổng đài AI Sales Agent xin nghe, em là ${agentName}. Em có thể hỗ trợ thông tin bảng giá hay tính năng nào cho anh chị ạ?`;
  }

  // Pre-fetch duy nhất 1 lời chào của tab đang mở (debounce 450ms + AbortController) để không gây nghẽn hàng đợi GPU
  useEffect(() => {
    if (!selectedVoiceId || callStatus !== 'idle' || typeof window === 'undefined') return;
    const lead = leads.find((l) => l.id === selectedLeadId) || leads[0];
    const leadName = lead ? lead.name : 'Quý khách';
    const text = getGreetingText(activeWf, selectedVoiceId, leadName, scenarioMode);
    const key = `${activeWf}:${scenarioMode}:${selectedVoiceId}:${text}`;

    if (audioCacheRef.current.has(key)) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch('/api/sales/voice-workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'tts',
          payload: { text, voice_id: selectedVoiceId },
        }),
        signal: controller.signal,
      })
        .then((r) => r.json())
        .then((res) => {
          const b64 = res?.data?.audio_base64 || res?.audio_base64;
          const mime = res?.data?.mime_type || res?.mime_type || 'audio/wav';
          if (b64) {
            audioCacheRef.current.set(key, { b64, mime });
          }
        })
        .catch(() => {});
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeWf, selectedVoiceId, selectedLeadId, leads, scenarioMode, callStatus]);

  const SILENT_WAV_BASE64 =
    'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  function primeAudioPlayback() {
    if (typeof window === 'undefined') return;
    try {
      const ctx = getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (audioPlayerRef.current) {
        audioPlayerRef.current.src = SILENT_WAV_BASE64;
        audioPlayerRef.current.play().catch(() => {});
      }
    } catch {}
  }

  async function playBase64Audio(
    base64: string,
    mimeType = 'audio/wav',
    onEnded?: () => void,
  ) {
    if (!base64) {
      onEnded?.();
      return;
    }

    const rate = speechSpeedRef.current || 1.15;

    // 1. HTML5 Audio Engine (ưu tiên để giữ nguyên tông giọng tự nhiên khi tăng tốc với preservesPitch = true)
    try {
      const blob = b64toBlob(base64, mimeType);
      const objectUrl = URL.createObjectURL(blob);
      let finished = false;

      const finishOnce = () => {
        if (!finished) {
          finished = true;
          try {
            URL.revokeObjectURL(objectUrl);
          } catch {}
          onEnded?.();
        }
      };

      const player = audioPlayerRef.current || new Audio();
      player.pause();
      player.volume = 1.0;
      player.src = objectUrl;
      player.playbackRate = rate;
      if ('preservesPitch' in player) {
        (player as any).preservesPitch = true;
      }
      player.onended = finishOnce;
      player.onerror = () => finishOnce();
      await player.play();
      return;
    } catch (e) {
      console.warn('HTML5 audio playback failed, falling back to Web Audio API:', e);
    }

    // 2. Dự phòng: Web Audio API Engine
    try {
      const ctx = getAudioContext();
      if (ctx) {
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }

        if (activeAudioSourceRef.current) {
          try {
            activeAudioSourceRef.current.stop();
          } catch {}
          activeAudioSourceRef.current = null;
        }

        const raw = base64.replace(/^data:audio\/[^;]+;base64,/, '');
        const binary = atob(raw);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }

        const audioBuffer = await new Promise<AudioBuffer>((resolve, reject) => {
          ctx.decodeAudioData(bytes.buffer.slice(0), resolve, reject);
        });

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = rate;
        source.connect(ctx.destination);

        let finished = false;
        source.onended = () => {
          if (!finished) {
            finished = true;
            activeAudioSourceRef.current = null;
            onEnded?.();
          }
        };

        activeAudioSourceRef.current = source;
        source.start(0);
        return;
      }
    } catch {
      onEnded?.();
    }
  }

  async function handlePreviewVoice(voiceId: string) {
    primeAudioPlayback();
    setPreviewVoiceId(voiceId);
    setPreviewLoading(true);
    try {
      const agentName =
        voiceId === 'vn-thuydung-female'
          ? 'Thùy Dung'
          : voiceId === 'vn-haidang-male'
            ? 'Hải Đăng'
            : voiceId === 'vn-minhtriet-male'
              ? 'Minh Triết'
              : 'Trúc Ly';
      const text = `Xin chào anh chị, em là ${agentName} từ tổng đài AI Sales Agent. Em sẵn sàng hỗ trợ tư vấn ngay ạ!`;

      const res = await fetch('/api/sales/voice-workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'tts',
          payload: { text, voice_id: voiceId },
        }),
      });
      const data = await res.json();
      const b64 = data?.data?.audio_base64 || data?.audio_base64;
      const mime = data?.data?.mime_type || data?.mime_type || 'audio/wav';
      if (b64) {
        playBase64Audio(b64, mime);
      }
    } finally {
      setPreviewLoading(false);
      setPreviewVoiceId(null);
    }
  }

  // ==============================================================
  // Continuous Hands-Free Live Phone Call Engine (Gọi ra & Gọi đến)
  // ==============================================================

  function startContinuousListening(wf: 'wf01' | 'wf02') {
    if (callStatusRef.current !== 'connected') return;
    if (isMicMutedRef.current) return;

    setCallSpeakerState('user_listening');
    setLiveInterimSpeech('');

    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return;
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'vi-VN';
      recognition.continuous = false;
      recognition.interimResults = true;

      let finalRecognizedText = '';

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const trans = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalRecognizedText = trans;
          } else {
            interim += trans;
          }
        }
        const textToDisplay = finalRecognizedText || interim;
        setLiveInterimSpeech(textToDisplay);

        // Reset silence timeout: 500ms of no speech -> auto submit for snappy phone turnaround
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          try {
            recognition.stop();
          } catch {}
        }, 500);
      };

      recognition.onend = () => {
        if (callStatusRef.current !== 'connected') return;
        const textToSend = finalRecognizedText.trim() || interimSpeechRef.current.trim();
        if (textToSend && textToSend.length > 2) {
          sendUserSpeechTurn(wf, textToSend);
        } else {
          // If no speech detected yet, restart listening loop so mic stays alive continuously!
          if (callStatusRef.current === 'connected' && !isMicMutedRef.current) {
            setTimeout(() => {
              if (callStatusRef.current === 'connected' && !isMicMutedRef.current) {
                startContinuousListening(wf);
              }
            }, 300);
          }
        }
      };

      recognition.onerror = (event: any) => {
        if (callStatusRef.current === 'connected' && !isMicMutedRef.current) {
          const err = event?.error;
          if (err === 'no-speech' || err === 'network') {
            setTimeout(() => {
              if (callStatusRef.current === 'connected' && !isMicMutedRef.current) {
                startContinuousListening(wf);
              }
            }, 500);
          } else {
            setCallSpeakerState('user_listening');
          }
        }
      };

      recognition.start();
    } catch {
      // recognition start error (e.g. mic permission denied)
    }
  }

  async function sendUserSpeechTurn(wf: 'wf01' | 'wf02', userText: string) {
    if (callStatusRef.current !== 'connected') return;
    primeAudioPlayback();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
    }
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

    const timeStamp = formatDuration(callDurationSecRef.current);
    setLiveTurns((prev) => [
      ...prev,
      { role: 'customer', text: userText, timestamp: timeStamp },
    ]);
    setLiveInterimSpeech('');
    setCallSpeakerState('ai_thinking');

    try {
      const activeVoiceId = selectedVoiceIdRef.current || selectedVoiceId;
      const lead = leads.find((l) => l.id === selectedLeadId) || leads[0];
      const res = await fetch('/api/sales/voice-workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: wf,
          payload:
            wf === 'wf01'
              ? {
                  lead_id: lead?.id,
                  phone: phone || lead?.phone || '0905112233',
                  voice_id: activeVoiceId,
                  customer_speech: userText,
                  scenario: scenarioModeRef.current === 'retail' ? 'retail_tech_store' : 'b2b_saas',
                }
              : {
                  phone: '1900-8888',
                  caller_name: 'Quý khách',
                  speech: userText,
                  customer_speech: userText,
                  query: userText,
                  voice_id: activeVoiceId,
                  scenario: scenarioModeRef.current === 'retail' ? 'retail_tech_store' : 'b2b_saas',
                },
        }),
      });

      const data = await res.json();
      const result = data?.data || data;

      const aiReplyText =
        result?.call_result?.ai_reply ||
        result?.reply_text ||
        result?.speech_response ||
        result?.tts_audio?.spoken_text ||
        (scenarioModeRef.current === 'retail'
          ? 'Dạ iPhone 16 Pro Max 256GB bên em hôm nay ưu đãi chỉ 31 triệu 490 nghìn, tặng kèm sạc nhanh Apple 30W ạ!'
          : 'Dạ bên em có gói Pro 5 triệu một tháng có đầy đủ Voice AI và hỗ trợ dùng thử miễn phí 14 ngày ạ!');

      const b64 = result?.tts_audio?.audio_base64 || result?.audio_base64;
      const mime = result?.tts_audio?.mime_type || result?.mime_type || 'audio/wav';

      setCallReport((prev: any) => ({
        ...prev,
        lastResult: result,
        proposal: result?.proposal,
        approval_id: result?.approval_id,
        intent:
          result?.call_result?.intent || result?.intent || 'request_proposal',
        sentiment:
          result?.call_result?.sentiment || result?.sentiment || 'positive',
        durationSec: callDurationSecRef.current,
      }));

      onApprovalCreated?.();

      if (callStatusRef.current !== 'connected') return;

      const replyTimestamp = formatDuration(callDurationSecRef.current);
      setLiveTurns((prev) => [
        ...prev,
        { role: 'ai', text: aiReplyText, timestamp: replyTimestamp },
      ]);
      setCallSpeakerState('ai_speaking');

      if (b64) {
        playBase64Audio(b64, mime, () => {
          // Continuous loop: automatically start listening for next turn!
          startContinuousListening(wf);
        });
      } else {
        setTimeout(() => startContinuousListening(wf), 2500);
      }
    } catch {
      setCallSpeakerState('user_listening');
    }
  }

  async function startLivePhoneCall(wf: 'wf01' | 'wf02') {
    primeAudioPlayback();
    playTelecomTone('dial');
    setCallStatus('dialing');
    setCallSpeakerState('ai_thinking');
    setLiveTurns([]);
    setLiveInterimSpeech('');
    setCallReport(null);

    const activeVoiceId = selectedVoiceIdRef.current || selectedVoiceId;
    const lead = leads.find((l) => l.id === selectedLeadId) || leads[0];
    const leadName = lead ? lead.name : 'Quý khách';
    const greetingText = getGreetingText(wf, activeVoiceId, leadName, scenarioMode);
    const cacheKey = `${wf}:${scenarioMode}:${activeVoiceId}:${greetingText}`;

    // Kiểm tra cache âm thanh đã pre-load sẵn trên RAM trình duyệt
    const cached = audioCacheRef.current.get(cacheKey);
    const ttsFetchPromise = cached
      ? Promise.resolve({ data: { audio_base64: cached.b64, mime_type: cached.mime } })
      : fetch('/api/sales/voice-workflows', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'tts',
            payload: { text: greetingText, voice_id: activeVoiceId },
          }),
        })
          .then((r) => r.json())
          .then((res) => {
            const b64 = res?.data?.audio_base64 || res?.audio_base64;
            const mime = res?.data?.mime_type || res?.mime_type || 'audio/wav';
            if (b64) {
              audioCacheRef.current.set(cacheKey, { b64, mime });
            }
            return res;
          })
          .catch(() => null);

    // Chuông chờ nhấc máy 250ms tạo cảm giác tự nhiên nhưng phản hồi cực nhanh
    const [ttsData] = await Promise.all([
      ttsFetchPromise,
      new Promise((resolve) => setTimeout(resolve, 250)),
    ]);

    setCallStatus('connected');
    setCallSpeakerState('ai_speaking');
    setLiveTurns([{ role: 'ai', text: greetingText, timestamp: '00:01' }]);

    const b64 = ttsData?.data?.audio_base64 || ttsData?.audio_base64;
    const mime = ttsData?.data?.mime_type || ttsData?.mime_type || 'audio/wav';

    if (b64) {
      playBase64Audio(b64, mime, () => {
        startContinuousListening(wf);
      });
    } else {
      setTimeout(() => startContinuousListening(wf), 2000);
    }
  }

  function endLivePhoneCall() {
    playTelecomTone('hangup');
    setCallStatus('ended');
    setCallSpeakerState('idle');
    if (activeAudioSourceRef.current) {
      try {
        activeAudioSourceRef.current.stop();
      } catch {}
      activeAudioSourceRef.current = null;
    }
    if (callTimerRef.current) clearInterval(callTimerRef.current);
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
    }
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    setCallReport((prev: any) => ({
      ...prev,
      durationSec: callDurationSecRef.current,
      turnCount: liveTurns.length,
    }));

    // TỰ ĐỘNG HÓA HOÀN TOÀN HẬU CUỘC GỌI: Kích hoạt ngay hệ thống ngầm Báo giá & Chăm sóc
    const lead = leads.find((l) => l.id === selectedLeadId);
    triggerAutonomousBackgroundExecution(liveTurns, lead, scenarioModeRef.current);
  }

  async function triggerAutonomousBackgroundExecution(
    turns?: LiveCallTurn[],
    lead?: LeadOption,
    forcedScenario?: 'b2b' | 'retail',
  ) {
    setAutoBgStatus('running');

    const activeMode = forcedScenario || scenarioModeRef.current;
    const fullText =
      turns && turns.length > 0
        ? turns.map((t) => t.text).join(' ')
        : (activeMode === 'retail'
            ? 'Khách hàng Hoàng Long đặt mua iPhone 16 Pro Max 256GB Titan Sa Mạc qua hotline TechZone, áp dụng voucher ưu đãi giảm 3.500.000đ và tặng sạc nhanh Apple 30W.'
            : 'Khách hàng Trần Văn An (An Phát Logistics) yêu cầu chiết khấu 15% cho hợp đồng năm gói Pro sau cuộc gọi tư vấn Voice AI.');

    let detectedScenario: string = activeMode === 'retail' ? 'retail_tech_store' : 'scenario_discount';
    if (activeMode !== 'retail') {
      if (/lịch|demo|khảo sát|họp|meet|kỹ thuật/i.test(fullText)) {
        detectedScenario = 'scenario_demo';
      } else if (/hoãn|ngân sách|quý 2|sau|bận/i.test(fullText)) {
        detectedScenario = 'scenario_nurture';
      }
    }

    try {
      // 1. Chạy ngầm Báo giá (Policy Orchestrator & Quote Approval Gate / Retail Order Provisioning)
      const resWf03 = await fetch('/api/sales/voice-workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'wf03',
          payload: {
            scenario_id: detectedScenario,
            customer_query: fullText,
            lead_id: lead?.id,
            full_name: activeMode === 'retail' ? (lead?.name || 'Anh Hoàng Long') : (lead?.name || 'Trần Văn An'),
            lead_score: lead?.score || 88,
          },
        }),
      });
      const dataWf03 = await resWf03.json();
      setWf03Result(dataWf03?.data || dataWf03);
      if (onApprovalCreated) {
        onApprovalCreated();
      }

      // 2. Chạy ngầm Chăm sóc (Autonomous ReAct Copilot: Email/Zalo Copywriter & Webhook)
      const resWf04 = await fetch('/api/sales/voice-workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'wf04',
          payload: {
            task_type: 'followup_email',
            task: activeMode === 'retail'
              ? `Soạn tin nhắn xác nhận đơn hàng TechZone và Zalo ZNS cho khách hàng ${lead?.name || 'Hoàng Long'}.`
              : `Soạn email follow-up và tin nhắn Zalo kèm ưu đãi cho khách hàng ${lead?.name || 'Trần Văn An'} sau cuộc đàm thoại.`,
            input: fullText,
            company_name: activeMode === 'retail' ? 'Cửa Hàng Công Nghệ TechZone' : (lead?.company || 'An Phát Logistics'),
          },
        }),
      });
      const dataWf04 = await resWf04.json();
      setWf04Result(dataWf04?.data || dataWf04);

      setAutoBgStatus('completed');
    } catch {
      setAutoBgStatus('error');
    }
  }

  function handleCopyText(text: string, label: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedToast(`Đã sao chép ${label}!`);
      setTimeout(() => setCopiedToast(null), 3000);
    }
  }

  function renderScenarioSelector() {
    const filteredProducts = RETAIL_PRODUCTS.filter((p) => {
      const matchCat = retailCategory === 'all' || p.category === retailCategory;
      const q = retailSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.variant.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.highlights.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    const PAGE_SIZE = 6;
    const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE) || 1;
    const currentPage = Math.min(retailPage, totalPages);
    const paginatedProducts = filteredProducts.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE,
    );

    const handleAskQuestion = (qText: string) => {
      if (callStatus === 'connected') {
        sendUserSpeechTurn(activeWf === 'wf02' ? 'wf02' : 'wf01', qText);
      } else {
        setCustomCallInput(qText);
      }
    };

    return (
      <div className="p-4 bg-[#f8fafc] rounded-xl border border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#0f172a]">
                Kịch bản &amp; dữ liệu tư vấn
              </span>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#f0f9ff] text-[#0369a1] border border-sky-200">
                {scenarioMode === 'retail'
                  ? `Bán lẻ TechZone (${RETAIL_PRODUCTS.length} sản phẩm)`
                  : 'Doanh nghiệp B2B'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {scenarioMode === 'b2b'
                ? 'Tư vấn các gói giải pháp doanh nghiệp, chấm điểm tiềm năng và lập báo giá.'
                : `Danh mục ${RETAIL_PRODUCTS.length} sản phẩm công nghệ, kiểm tra tồn kho 3 chi nhánh, bảo hành và trả góp 0%.`}
            </p>
          </div>

          <div className="inline-flex items-center bg-white p-1 rounded-lg shrink-0 border border-slate-200">
            <button
              type="button"
              onClick={() => setScenarioMode('b2b')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                scenarioMode === 'b2b'
                  ? 'bg-[#0369a1] text-white'
                  : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              Doanh nghiệp B2B
            </button>
            <button
              type="button"
              onClick={() => setScenarioMode('retail')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                scenarioMode === 'retail'
                  ? 'bg-[#0369a1] text-white'
                  : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              <span>Bán lẻ TechZone</span>
              <span className={`px-1.5 py-0.5 text-[10px] rounded font-mono ${scenarioMode === 'retail' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {RETAIL_PRODUCTS.length}
              </span>
            </button>
          </div>
        </div>

        {scenarioMode === 'retail' && (
          <div className="space-y-3 pt-3 border-t border-slate-200 text-[11px] text-slate-600">
            {/* Header Toolbar: Search & Category Filter */}
            <div className="p-3 rounded-2xl bg-white border border-amber-500/30 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-base">📦</span>
                  <span className="font-extrabold text-amber-700 text-xs uppercase tracking-wide">
                    Kho Dữ Liệu Bán Lẻ TechZone ({filteredProducts.length}/{RETAIL_PRODUCTS.length} sản phẩm)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 font-mono font-bold">
                    3 Chi Nhánh Real-time
                  </span>
                </div>
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    value={retailSearch}
                    onChange={(e) => {
                      setRetailSearch(e.target.value);
                      setRetailPage(1);
                    }}
                    placeholder="🔍 Tìm 16 Pro Max, M4, Marshall..."
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#0f172a] placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  {retailSearch && (
                    <button
                      type="button"
                      onClick={() => setRetailSearch('')}
                      className="absolute right-2.5 top-1.5 text-slate-400 hover:text-[#0f172a] text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[10px]">
                {[
                  { key: 'all', label: `Tất Cả (${RETAIL_PRODUCTS.length})` },
                  { key: 'iphone', label: `📱 iPhone (${RETAIL_PRODUCTS.filter((p) => p.category === 'iphone').length})` },
                  { key: 'macbook', label: `💻 Mac (${RETAIL_PRODUCTS.filter((p) => p.category === 'macbook').length})` },
                  { key: 'ipad', label: `📟 iPad (${RETAIL_PRODUCTS.filter((p) => p.category === 'ipad').length})` },
                  { key: 'watch', label: `⌚ Watch (${RETAIL_PRODUCTS.filter((p) => p.category === 'watch').length})` },
                  { key: 'audio', label: `🎧 Audio (${RETAIL_PRODUCTS.filter((p) => p.category === 'audio').length})` },
                  { key: 'accessories', label: `🔌 Phụ kiện (${RETAIL_PRODUCTS.filter((p) => p.category === 'accessories').length})` },
                ].map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setRetailCategory(cat.key);
                      setRetailPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold shrink-0 transition-all cursor-pointer ${
                      retailCategory === cat.key
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Product Grid (Paginated) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                {paginatedProducts.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-amber-500/50 transition-all flex flex-col justify-between space-y-2 group"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[9.5px] text-slate-400 mb-1">
                        <span className="font-mono text-indigo-400 font-bold">{p.sku}</span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">
                          Tiết kiệm -{(p.discount_vnd / 1000000).toFixed(1)}Tr
                        </span>
                      </div>
                      <div className="font-bold text-[#0f172a] text-xs leading-snug group-hover:text-amber-700 transition-colors">
                        {p.name}
                      </div>
                      <div className="text-[10px] text-slate-400">{p.variant}</div>

                      <div className="flex items-baseline gap-2 mt-1.5">
                        <span className="text-sm font-black text-amber-400">
                          {p.sale_price_vnd.toLocaleString('vi-VN')} đ
                        </span>
                        <span className="text-[10px] text-slate-500 line-through">
                          {p.list_price_vnd.toLocaleString('vi-VN')} đ
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                        🎁 <span className="text-slate-600">{p.gift}</span>
                      </div>

                      <div className="flex items-center gap-2 text-[9.5px] text-slate-400 mt-1 font-mono">
                        <span>Kho:</span>
                        <span className="text-[#0369a1]">HN:{p.stock_hn}</span>
                        <span>•</span>
                        <span className="text-emerald-700">ĐN:{p.stock_dn}</span>
                        <span>•</span>
                        <span className="text-amber-700">HCM:{p.stock_hcm}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleAskQuestion(
                          `Shop còn ${p.name} màu ${p.variant} tại chi nhánh Đà Nẵng không, giá hôm nay và khuyến mãi thế nào em?`,
                        )
                      }
                      className="w-full py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-700 hover:text-slate-950 font-bold text-[10.5px] transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-amber-500/30"
                    >
                      <span>💬</span>
                      <span>Hỏi AI Về Máy Này</span>
                    </button>
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-1 border-t border-slate-200 text-[10px] text-slate-400">
                  <span>
                    Hiển thị {(currentPage - 1) * PAGE_SIZE + 1} -{' '}
                    {Math.min(currentPage * PAGE_SIZE, filteredProducts.length)} / {filteredProducts.length} sản phẩm
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setRetailPage((p) => Math.max(1, p - 1))}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-700 disabled:opacity-40 text-slate-800 cursor-pointer"
                    >
                      ◀ Trang trước
                    </button>
                    <span className="font-bold text-amber-400">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setRetailPage((p) => Math.min(totalPages, p + 1))}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-700 disabled:opacity-40 text-slate-800 cursor-pointer"
                    >
                      Trang sau ▶
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Testing Chips (Click to ask immediately) */}
            <div>
              <div className="flex items-center justify-between font-bold text-amber-400 mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span>💡</span>
                  <span>Gợi ý 12 câu hỏi thực tế test RAG &amp; Phản hồi Voice AI tức thì (Click để hỏi):</span>
                </div>
                <span className="text-[10px] text-slate-400 font-normal">Tự động điền &amp; gửi vào cuộc gọi</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
                {[
                  'Shop còn iPhone 16 Pro Max 256GB Titan Sa Mạc không, giá hôm nay bao nhiêu?',
                  'MacBook Pro 14 M4 24GB RAM giá bao nhiêu và có quà tặng gì em?',
                  'Mac Mini M4 nhỏ gọn có sẵn máy tại Đà Nẵng không, ship mất bao lâu?',
                  'AirPods Pro 2 cổng USB-C chống ồn giá ưu đãi hôm nay bao nhiêu?',
                  'Apple Watch Ultra 2 Titanium đen có bảo hành rơi vỡ không em?',
                  'Loa Marshall Stanmore III kem công suất bao nhiêu, ship 2h không?',
                  'Bên em hỗ trợ thu cũ đổi mới lên đời iPhone 16 trợ giá thế nào?',
                  'Chính sách trả góp 0% thẻ tín dụng hoặc CCCD duyệt trong bao lâu?',
                  'iPad Gen 10 64GB màu xanh có giảm thêm cho học sinh sinh viên không?',
                  'Củ sạc Apple 30W chính hãng hôm nay mua kèm có được tặng miễn phí không?',
                  'Chính sách bảo hành lỗi 1 đổi 1 trong 30 ngày áp dụng ra sao em?',
                  'TechZone có những chi nhánh nào ở Hà Nội, Đà Nẵng và TP.HCM vậy em?',
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAskQuestion(sample)}
                    className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-amber-950/40 border border-slate-200 hover:border-amber-500/50 text-slate-600 hover:text-[#0f172a] text-[10.5px] flex items-center gap-2 text-left transition-all cursor-pointer group"
                  >
                    <span className="text-amber-400 shrink-0 group-hover:scale-110 transition-transform">💬</span>
                    <span className="truncate">&ldquo;{sample}&rdquo;</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const VOICE_CARDS = [
    { id: 'vn-trucly-female', initials: 'TL', name: 'Trúc Ly', tag: 'Nữ · Miền Bắc' },
    { id: 'vn-thuydung-female', initials: 'TD', name: 'Thùy Dung', tag: 'Nữ · Miền Nam' },
    { id: 'vn-haidang-male', initials: 'HĐ', name: 'Hải Đăng', tag: 'Nam · Miền Bắc' },
    { id: 'vn-minhtriet-male', initials: 'MT', name: 'Minh Triết', tag: 'Nam · Miền Nam' },
  ];

  const activeAgentName =
    VOICE_CARDS.find((v) => v.id === selectedVoiceId)?.name || 'Trúc Ly';

  function renderAutonomousPostCallPanel() {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-sm font-semibold text-[#0f172a]">
              Xử lý tự động sau cuộc gọi
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Hệ thống tự động thẩm định báo giá, soạn tin chăm sóc và đồng bộ dữ liệu CRM.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 self-start sm:self-auto">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            {autoBgStatus === 'running' ? 'Đang xử lý...' : 'Đã hoàn tất'}
          </span>
        </div>

        {autoBgStatus === 'running' ? (
          <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-5 flex items-center justify-center gap-3 text-xs text-slate-600">
            <span className="h-4 w-4 rounded-full border-2 border-[#0369a1] border-t-transparent animate-spin" />
            <span>Đang phân tích biên bản cuộc gọi, lập báo giá và soạn tin chăm sóc...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Card 1: Quote & Policy */}
            <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0f172a]">
                  Thẩm định chính sách &amp; Báo giá
                </span>
                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  {wf03Result?.status === 'calendar_confirmed' ? 'Đã đặt lịch' : 'Chờ phê duyệt'}
                </span>
              </div>

              {wf03Result?.scenario_type === 'demo' ? (
                <div className="space-y-2.5 text-xs">
                  <div className="text-slate-600">
                    Khách hàng:{' '}
                    <strong className="text-[#0f172a]">{wf03Result.customer_name}</strong>{' '}
                    ({wf03Result.company_name})
                  </div>
                  <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-700">
                    Lịch hẹn: <strong className="text-[#0f172a]">{wf03Result.scheduled_time}</strong>
                  </div>
                  <a
                    href={wf03Result.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full rounded-lg bg-[#0369a1] hover:bg-[#075985] py-2 text-center text-xs font-semibold text-white transition-colors"
                  >
                    Mở liên kết cuộc họp
                  </a>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>
                      Gói đề xuất:{' '}
                      <strong className="text-[#0f172a]">
                        {wf03Result?.package || 'Gói Pro Voice AI'}
                      </strong>
                    </span>
                    <span className="font-mono font-semibold text-[#0369a1]">
                      -{wf03Result?.discount_pct || 15}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-md border border-slate-200 bg-white p-2.5">
                      <div className="text-[11px] text-slate-500">Giá niêm yết</div>
                      <div className="mt-0.5 font-mono text-xs text-slate-400 line-through tabular-nums">
                        {(wf03Result?.original_price_vnd || 60000000).toLocaleString('vi-VN')} đ
                      </div>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white p-2.5">
                      <div className="text-[11px] text-slate-500">Giá đề xuất</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-[#0f172a] tabular-nums">
                        {(wf03Result?.final_price_vnd || 51000000).toLocaleString('vi-VN')} đ
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {wf03Result?.ai_recommendation ||
                      'Đề xuất duyệt chiết khấu 15% cho hợp đồng thanh toán trong 48 giờ.'}
                  </p>

                  <a
                    href="#approvals"
                    onClick={(e) => {
                      e.preventDefault();
                      window.location.href = '/sales#approvals';
                    }}
                    className="block w-full rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-2 text-center text-xs font-semibold text-[#0f172a] transition-colors"
                  >
                    Xem tại mục Phê duyệt báo giá
                  </a>
                </div>
              )}
            </div>

            {/* Card 2: Follow-up & CRM Sync */}
            <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0f172a]">
                  Soạn tin chăm sóc &amp; Đồng bộ CRM
                </span>
                <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  Sẵn sàng gửi
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-600 truncate">
                  Tiêu đề:{' '}
                  <strong className="text-[#0f172a]">
                    {wf04Result?.content?.subject || 'Báo giá & kế hoạch triển khai tổng đài thoại'}
                  </strong>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyText(wf04Result?.content?.email_body || '', 'Email')}
                    className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-2 text-xs font-semibold text-[#0f172a] transition-colors cursor-pointer"
                  >
                    Sao chép Email
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(wf04Result?.content?.zalo_message || '', 'Tin nhắn Zalo')
                    }
                    className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-2 text-xs font-semibold text-[#0f172a] transition-colors cursor-pointer"
                  >
                    Sao chép Zalo
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 mr-1">Đồng bộ:</span>
                  {['CRM', 'Zalo OA', 'Lịch sử cuộc gọi'].map((sys) => (
                    <span
                      key={sys}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      {sys}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderActiveCallTerminal(wf: 'wf01' | 'wf02') {
    const isInbound = wf === 'wf02';
    const currentLead = leads.find((l) => l.id === selectedLeadId);
    const calleeTitle = isInbound
      ? 'Hotline 1900-8888'
      : currentLead?.name || 'Khách hàng tiềm năng';
    const calleeSubtitle = isInbound
      ? `Lễ tân đang trực: ${activeAgentName}`
      : `${currentLead?.company || 'Doanh nghiệp'} · ${phone}`;

    const quickPrompts = isInbound
      ? [
          'Bảng giá gói dịch vụ hiện tại là bao nhiêu?',
          'Có chính sách dùng thử 14 ngày không?',
          'Tích hợp với CRM mất bao lâu?',
          'Chuyển máy giúp anh sang chuyên viên.',
        ]
      : [
          'Gói Pro giá bao nhiêu và có chiết khấu không?',
          'Chính sách dùng thử 14 ngày như thế nào?',
          'Hệ thống có bảo mật và triển khai riêng không?',
          'Gửi giúp anh báo giá qua email nhé.',
        ];

    return (
      <div className="rounded-xl border border-slate-300/80 bg-white shadow-sm overflow-hidden">
        {/* Enterprise Navy Call Header Bar (visual anchor, crisp contrast) */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-[#0f2942] px-5 py-3.5 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15 border border-white/20 text-xs font-bold text-white">
              {calleeTitle.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-white truncate">{calleeTitle}</h4>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-200 tabular-nums">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {callStatus === 'dialing' ? 'Đang kết nối...' : formatDuration(callDurationSec)}
                </span>
              </div>
              <p className="text-xs text-sky-200/80 truncate">{calleeSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Speaker State Pill */}
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/15 px-2.5 py-1.5 text-xs font-medium text-sky-100">
              {callSpeakerState === 'ai_thinking' ? (
                <span className="h-2.5 w-2.5 rounded-full border-2 border-sky-300 border-t-transparent animate-spin" />
              ) : (
                <span
                  className={`h-2 w-2 rounded-full ${
                    callSpeakerState === 'user_listening'
                      ? 'bg-emerald-400'
                      : callSpeakerState === 'ai_speaking'
                        ? 'bg-sky-300'
                        : 'bg-slate-400'
                  }`}
                />
              )}
              <span>
                {callSpeakerState === 'ai_speaking'
                  ? `${activeAgentName} đang nói`
                  : callSpeakerState === 'user_listening'
                    ? 'Đang nghe micro'
                    : callSpeakerState === 'ai_thinking'
                      ? 'Đang phản hồi...'
                      : 'Sẵn sàng'}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setIsMicMuted(!isMicMuted)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isMicMuted
                  ? 'border-amber-400/40 bg-amber-500/20 text-amber-200'
                  : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                {isMicMuted ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                )}
              </svg>
              <span>{isMicMuted ? 'Đang tắt mic' : 'Micro bật'}</span>
            </button>

            {isInbound && (
              <button
                type="button"
                onClick={() =>
                  alert('Đã kích hoạt chuyển tiếp cuộc gọi sang chuyên viên tư vấn cấp cao.')
                }
                className="hidden sm:inline-flex items-center rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                Chuyển máy
              </button>
            )}

            <button
              type="button"
              onClick={endLivePhoneCall}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
              </svg>
              <span>Kết thúc</span>
            </button>
          </div>
        </div>

        {/* Live Transcript Conversation Body */}
        <div className="p-5 space-y-4 bg-white">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-[#0f172a]">
              Nội dung đàm thoại ({liveTurns.length} lượt)
            </span>
            <span>Nói trực tiếp qua micro hoặc nhập bên dưới</span>
          </div>

          <div
            ref={transcriptScrollRef}
            className="h-72 overflow-y-auto space-y-3 rounded-xl border border-slate-200 bg-[#eef2f6] p-4 scroll-smooth"
          >
            {liveTurns.length === 0 && (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Đang kết nối đường truyền âm thanh...
              </div>
            )}

            {liveTurns.map((turn, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${turn.role === 'customer' ? 'items-end' : 'items-start'}`}
              >
                <div className="mb-1 flex items-center gap-2 text-[11px] text-slate-500 px-1">
                  <span className="font-semibold text-slate-700">
                    {turn.role === 'customer' ? 'Khách hàng' : activeAgentName}
                  </span>
                  <span className="font-mono tabular-nums">{turn.timestamp}</span>
                </div>
                <div
                  className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed shadow-2xs ${
                    turn.role === 'customer'
                      ? 'bg-[#0369a1] text-white'
                      : 'border border-slate-200/90 bg-white text-[#0f172a]'
                  }`}
                >
                  {turn.text}
                </div>
              </div>
            ))}

            {liveInterimSpeech && (
              <div className="flex flex-col items-end">
                <div className="rounded-xl border border-sky-200 bg-[#f0f9ff] px-3.5 py-2 text-xs text-[#0369a1]">
                  Đang nhận giọng: &ldquo;{liveInterimSpeech}&rdquo;
                </div>
              </div>
            )}
          </div>

          {/* Quick Question Chips */}
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((promptText) => (
              <button
                key={promptText}
                type="button"
                disabled={callSpeakerState === 'ai_thinking'}
                onClick={() => sendUserSpeechTurn(wf, promptText)}
                className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {promptText}
              </button>
            ))}
          </div>

          {/* Clean Text Input Bar */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customCallInput}
              onChange={(e) => setCustomCallInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customCallInput.trim()) {
                  sendUserSpeechTurn(wf, customCallInput.trim());
                  setCustomCallInput('');
                }
              }}
              placeholder="Nhập câu nói hoặc câu hỏi rồi nhấn Enter..."
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0f172a] placeholder-slate-400 focus:border-[#0369a1] focus:outline-none focus:ring-2 focus:ring-[#0369a1]/15"
            />
            <button
              type="button"
              disabled={!customCallInput.trim() || callSpeakerState === 'ai_thinking'}
              onClick={() => {
                if (customCallInput.trim()) {
                  sendUserSpeechTurn(wf, customCallInput.trim());
                  setCustomCallInput('');
                }
              }}
              className="rounded-lg bg-[#0369a1] hover:bg-[#075985] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 transition-colors cursor-pointer shrink-0"
            >
              Gửi
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderEndedCallSummary(wf: 'wf01' | 'wf02') {
    const isInbound = wf === 'wf02';
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h4 className="text-base font-semibold text-[#0f172a]">
                {isInbound ? 'Biên bản tiếp nhận tổng đài 1900-8888' : 'Biên bản tóm tắt cuộc gọi tư vấn'}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Nhân sự phụ trách: {activeAgentName} · Đã lưu tự động vào lịch sử cuộc gọi
              </p>
            </div>
            <span className="inline-flex items-center rounded-md border border-slate-200 bg-[#f8fafc] px-2.5 py-1 font-mono text-xs font-semibold text-[#0f172a] tabular-nums self-start sm:self-auto">
              Thời lượng: {formatDuration(callReport?.durationSec || callDurationSec)}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5">
              <div className="text-[11px] font-medium text-slate-500">Số lượt trao đổi</div>
              <div className="mt-1 text-base font-bold text-[#0f172a] tabular-nums">
                {callReport?.turnCount || liveTurns.length} lượt
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5">
              <div className="text-[11px] font-medium text-slate-500">Nhu cầu ghi nhận</div>
              <div className="mt-1 text-sm font-semibold text-[#0f172a] truncate">
                {callReport?.intent === 'pricing'
                  ? 'Tra cứu bảng giá'
                  : callReport?.intent || 'Yêu cầu báo giá'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5">
              <div className="text-[11px] font-medium text-slate-500">Mức độ quan tâm</div>
              <div className="mt-1 text-sm font-semibold text-emerald-700">
                Tích cực (+20 điểm)
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5">
              <div className="text-[11px] font-medium text-slate-500">
                {isInbound ? 'Nguồn tri thức' : 'Gói đề xuất'}
              </div>
              <div className="mt-1 text-sm font-semibold text-[#0369a1] truncate">
                {isInbound ? 'Đã đối chiếu tài liệu' : 'Gói Pro (5tr/tháng)'}
              </div>
            </div>
          </div>

          {renderAutonomousPostCallPanel()}

          <div>
            <div className="text-xs font-semibold text-[#0f172a] mb-2">
              Toàn văn nội dung cuộc gọi
            </div>
            <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5 space-y-2 text-xs text-slate-700">
              {liveTurns.map((turn, i) => (
                <div key={i} className="leading-relaxed">
                  <span className="font-mono text-[11px] text-slate-400 mr-1.5">
                    [{turn.timestamp}]
                  </span>
                  <strong className={turn.role === 'customer' ? 'text-[#0369a1]' : 'text-[#0f172a]'}>
                    {turn.role === 'customer' ? 'Khách hàng' : activeAgentName}:
                  </strong>{' '}
                  {turn.text}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCallStatus('idle')}
            className="w-full rounded-lg bg-[#0369a1] hover:bg-[#075985] py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            {isInbound ? 'Thực hiện cuộc gọi mới đến tổng đài' : 'Thực hiện cuộc gọi tư vấn mới'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <audio
        ref={audioPlayerRef}
        style={{ position: 'fixed', top: -9999, left: -9999, opacity: 0, pointerEvents: 'none' }}
        preload="auto"
      />

      {copiedToast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-slate-200 bg-[#0f172a] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {copiedToast}
        </div>
      )}

      {/* Unified Compact Enterprise Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 self-start">
          {[
            { id: 'wf01' as const, label: 'Gọi tư vấn' },
            { id: 'wf02' as const, label: 'Tổng đài 24/7' },
          ].map((tab) => {
            const isActive = activeWf === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveWf(tab.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0369a1] shadow-2xs ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:text-[#0f172a]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setScenarioMode('b2b')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                scenarioMode === 'b2b'
                  ? 'bg-[#0369a1] text-white'
                  : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              Doanh nghiệp B2B
            </button>
            <button
              type="button"
              onClick={() => setScenarioMode('retail')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                scenarioMode === 'retail'
                  ? 'bg-[#0369a1] text-white'
                  : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              Bán lẻ ({RETAIL_PRODUCTS.length})
            </button>
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5" title="Tốc độ giọng đọc">
            {[1.0, 1.15, 1.3].map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setSpeechSpeed(spd)}
                className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                  speechSpeed === spd
                    ? 'bg-white text-[#0369a1] shadow-2xs ring-1 ring-slate-200/80'
                    : 'text-slate-500 hover:text-[#0f172a]'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={previewLoading}
            onClick={() => handlePreviewVoice(selectedVoiceId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            <svg className="h-3.5 w-3.5 text-[#0369a1]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
            <span>{previewLoading ? 'Đang phát...' : 'Nghe thử giọng'}</span>
          </button>
        </div>
      </div>

      {scenarioMode === 'retail' && renderScenarioSelector()}

      {/* Active Call or Ended Summary (Unified across WF-01 & WF-02) */}
      {(callStatus === 'dialing' || callStatus === 'connected') && renderActiveCallTerminal(activeWf)}
      {callStatus === 'ended' && renderEndedCallSummary(activeWf)}

      {/* IDLE SETUP: Outbound (wf01) */}
      {callStatus === 'idle' && activeWf === 'wf01' && (
        <div className="rounded-xl border border-slate-300/80 bg-white shadow-xs p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-2">
                  Khách hàng cần liên hệ
                </label>
                <div className="space-y-1.5">
                  {(scenarioMode === 'retail'
                    ? [
                        ...leads.filter(
                          (l) =>
                            l.company.toLowerCase().includes('techzone') ||
                            l.company.toLowerCase().includes('bán lẻ'),
                        ),
                        ...leads,
                      ]
                    : [
                        ...leads.filter((l) => !l.company.toLowerCase().includes('techzone')),
                        ...leads,
                      ]
                  )
                    .filter((lead, index, self) => self.findIndex((t) => t.id === lead.id) === index)
                    .slice(0, 4)
                    .map((lead) => {
                      const active = selectedLeadId === lead.id;
                      return (
                        <button
                          key={lead.id}
                          type="button"
                          onClick={() => {
                            setSelectedLeadId(lead.id);
                            setPhone(lead.phone);
                          }}
                          className={`w-full flex items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0369a1] bg-[#e0f2fe]/70 ring-1 ring-[#0369a1]/20'
                              : 'border-slate-200 bg-[#f8fafc] hover:bg-slate-100/80'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#0f172a] truncate">{lead.name}</p>
                            <p className="text-[11px] text-slate-600 truncate mt-0.5">
                              {lead.company} · {lead.phone}
                            </p>
                          </div>
                          <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 shrink-0 tabular-nums">
                            {lead.score}/100
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-2">
                  Giọng nói tư vấn
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {VOICE_CARDS.map((v) => {
                    const active = selectedVoiceId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVoiceId(v.id)}
                        className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0369a1] bg-[#e0f2fe]/70 ring-1 ring-[#0369a1]/20'
                            : 'border-slate-200 bg-[#f8fafc] hover:bg-slate-100/80'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                            active
                              ? 'bg-[#0369a1] text-white'
                              : 'bg-slate-200/80 text-slate-700'
                          }`}
                        >
                          {v.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#0f172a] truncate">{v.name}</div>
                          <div className="text-[11px] text-slate-600 truncate">{v.tag}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => startLivePhoneCall('wf01')}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#0369a1] hover:bg-[#075985] py-3 px-5 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>Bắt đầu cuộc gọi tư vấn</span>
              </button>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-300/80 bg-[#eef2f6] overflow-hidden flex flex-col justify-between min-h-[348px]">
              <div className="flex items-center justify-between bg-[#0f2942] px-5 py-3.5 text-white">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Đường dây sẵn sàng</span>
                </div>
                <span className="rounded-md bg-white/10 border border-white/15 px-2.5 py-1 font-mono text-xs font-medium text-sky-100 tabular-nums">
                  {phone}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#e0f2fe] border border-sky-200 text-sm font-bold text-[#0369a1]">
                      {(leads.find((l) => l.id === selectedLeadId)?.name || 'K').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-base font-semibold text-[#0f172a] truncate">
                        {leads.find((l) => l.id === selectedLeadId)?.name || 'Khách hàng tiềm năng'}
                      </h4>
                      <p className="text-xs text-slate-600 truncate">
                        {leads.find((l) => l.id === selectedLeadId)?.company || 'Doanh nghiệp'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
                    <div className="rounded-lg bg-[#f8fafc] border border-slate-200/80 p-3">
                      <p className="text-slate-500">Giọng tư vấn</p>
                      <p className="mt-0.5 font-semibold text-[#0f172a]">{activeAgentName}</p>
                    </div>
                    <div className="rounded-lg bg-[#f8fafc] border border-slate-200/80 p-3">
                      <p className="text-slate-500">Kịch bản</p>
                      <p className="mt-0.5 font-semibold text-[#0f172a]">
                        {scenarioMode === 'retail' ? 'Bán lẻ TechZone' : 'Tư vấn gói B2B'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                  <span>Đàm thoại hai chiều qua micro</span>
                  <span>Tự động lưu biên bản &amp; báo giá</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IDLE SETUP: Inbound (wf02) */}
      {callStatus === 'idle' && activeWf === 'wf02' && (
        <div className="rounded-xl border border-slate-300/80 bg-white shadow-xs p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-2">
                  Giọng lễ tân tiếp nhận
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {VOICE_CARDS.map((v) => {
                    const active = selectedVoiceId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVoiceId(v.id)}
                        className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0369a1] bg-[#e0f2fe]/70 ring-1 ring-[#0369a1]/20'
                            : 'border-slate-200 bg-[#f8fafc] hover:bg-slate-100/80'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                            active
                              ? 'bg-[#0369a1] text-white'
                              : 'bg-slate-200/80 text-slate-700'
                          }`}
                        >
                          {v.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#0f172a] truncate">{v.name}</div>
                          <div className="text-[11px] text-slate-600 truncate">{v.tag}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#0f172a] mb-2">
                  Phạm vi tiếp nhận trực tiếp
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Bảng giá dịch vụ',
                    'Chính sách chiết khấu',
                    'Dùng thử 14 ngày',
                    'Tích hợp CRM & Zalo',
                    'Triển khai riêng',
                    'Chuyển máy chuyên viên',
                  ].map((chip) => (
                    <span
                      key={chip}
                      className="rounded-md border border-slate-200 bg-[#f1f5f9] px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => startLivePhoneCall('wf02')}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#0369a1] hover:bg-[#075985] py-3 px-5 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>Kết nối tổng đài 1900-8888</span>
              </button>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-300/80 bg-[#eef2f6] overflow-hidden flex flex-col justify-between min-h-[348px]">
              <div className="flex items-center justify-between bg-[#0f2942] px-5 py-3.5 text-white">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Tổng đài trực tuyến 24/7</span>
                </div>
                <span className="rounded-md bg-white/10 border border-white/15 px-2.5 py-1 font-mono text-xs font-medium text-sky-100">
                  1900-8888
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-4">
                  <div>
                    <h4 className="text-base font-semibold text-[#0f172a]">
                      Hotline Chăm sóc &amp; Tư vấn khách hàng
                    </h4>
                    <p className="mt-1 text-xs text-slate-600">
                      Lễ tân đang trực: <strong className="text-[#0f172a]">{activeAgentName}</strong>
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
                    <div className="flex items-center justify-between">
                      <span>Kho tri thức sản phẩm &amp; bảng giá</span>
                      <span className="font-semibold text-emerald-700">Đã đồng bộ</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Chuyển máy chuyên viên khi cần</span>
                      <span className="font-semibold text-emerald-700">Đang bật</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                  <span>Tra cứu tài liệu trực tiếp</span>
                  <span>Tự động lưu lịch sử cuộc gọi</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
