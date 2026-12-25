import asyncio
import base64
import hashlib
import io
import json
import logging
import os
import time
from typing import Optional

import soundfile as sf
import torch
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from vieneu import Vieneu

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger("VieNeuTTS")

app = FastAPI(
    title="VieNeu-TTS v3 Turbo (48kHz) Local GPU Voice Service",
    version="4.0.0",
)

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DISK_CACHE_DIR = os.path.join(BASE_DIR, "voices", "vieneu_cache")
os.makedirs(DISK_CACHE_DIR, exist_ok=True)

# 4 Enterprise Vietnamese Voices powered by VieNeu-TTS v3 Turbo (48kHz built-in presets)
VOICE_PROFILES = {
    "vn-trucly-female": {
        "name": "Trúc Ly",
        "preset": "Trúc Ly",
        "gender": "female",
        "region": "Miền Bắc",
        "description": "Trúc Ly — Nữ Lễ Tân Miền Bắc (VieNeu-TTS v3 Turbo 48kHz)",
    },
    "vn-thuydung-female": {
        "name": "Thùy Dung",
        "preset": "Thùy Dung",
        "gender": "female",
        "region": "Miền Nam",
        "description": "Thùy Dung — Nữ Tư Vấn Miền Nam (VieNeu-TTS v3 Turbo 48kHz)",
    },
    "vn-haidang-male": {
        "name": "Hải Đăng",
        "preset": "Hải Đăng",
        "gender": "male",
        "region": "Miền Bắc",
        "description": "Hải Đăng — Nam Chuyên Viên Miền Bắc (VieNeu-TTS v3 Turbo 48kHz)",
    },
    "vn-minhtriet-male": {
        "name": "Minh Triết",
        "preset": "Minh Triết",
        "gender": "male",
        "region": "Miền Nam",
        "description": "Minh Triết — Nam Tư Vấn Miền Nam (VieNeu-TTS v3 Turbo 48kHz)",
    },
}

# Backward-compatible aliases for any legacy voice IDs
VOICE_ALIASES = {
    "vn-sontung-mtp": "vn-haidang-male",
    "vn-domixi": "vn-haidang-male",
    "vn-jack-j97": "vn-minhtriet-male",
    "vn-minhquan-male": "vn-haidang-male",
    "vn-namminh-male": "vn-haidang-male",
    "vn-adam-male": "vn-minhtriet-male",
    "vn-hoaimy-female": "vn-thuydung-female",
    "vn-myduyen-female": "vn-thuydung-female",
    "vn-aihan-female": "vn-trucly-female",
}

logger.info(
    "Initializing VieNeu-TTS v3 Turbo (CUDA=%s, GPU=%s)...",
    torch.cuda.is_available(),
    torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU",
)
tts_engine = Vieneu()
SAMPLE_RATE = int(getattr(tts_engine, "sample_rate", 48000))
if hasattr(tts_engine, "warm_fused"):
    try:
        tts_engine.warm_fused()
        logger.info("VieNeu-TTS CUDA fused graph warmed up.")
    except Exception as exc:
        logger.warning("warm_fused skipped: %s", exc)

INFER_LOCK = asyncio.Lock()
AUDIO_CACHE: dict[str, dict] = {}


class SynthesizeRequest(BaseModel):
    text: str
    voice_id: Optional[str] = "vn-trucly-female"
    speed: Optional[float] = 1.0


def resolve_voice(voice_id: Optional[str]) -> tuple[str, dict]:
    vid = (voice_id or "vn-trucly-female").strip()
    vid = VOICE_ALIASES.get(vid, vid)
    if vid not in VOICE_PROFILES:
        vid = "vn-trucly-female"
    return vid, VOICE_PROFILES[vid]


def _run_infer(text: str, preset: str) -> tuple[bytes, float]:
    audio = tts_engine.infer(text, voice=preset)
    buf = io.BytesIO()
    sf.write(buf, audio, SAMPLE_RATE, format="WAV", subtype="PCM_16")
    duration = round(len(audio) / float(SAMPLE_RATE), 2)
    return buf.getvalue(), duration


@app.get("/health")
def health():
    return {
        "status": "ok",
        "engine": "vieneu-tts-v3-turbo",
        "sample_rate": SAMPLE_RATE,
        "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else "cpu",
        "voices": list(VOICE_PROFILES.keys()),
    }


@app.get("/voices")
def list_voices():
    return [
        {
            "id": vid,
            "name": conf["name"],
            "gender": conf["gender"],
            "region": conf["region"],
            "available": True,
            "description": conf["description"],
        }
        for vid, conf in VOICE_PROFILES.items()
    ]


@app.post("/synthesize")
async def synthesize(req: SynthesizeRequest):
    text = (req.text or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text must not be empty")

    vid, profile = resolve_voice(req.voice_id)
    cache_key = hashlib.md5(f"v3turbo:{vid}:{text}".encode("utf-8")).hexdigest()

    if cache_key in AUDIO_CACHE:
        return AUDIO_CACHE[cache_key]

    disk_path = os.path.join(DISK_CACHE_DIR, f"{cache_key}.json")
    if os.path.exists(disk_path):
        try:
            with open(disk_path, "r", encoding="utf-8") as f:
                cached = json.load(f)
            if cached.get("audio_base64"):
                AUDIO_CACHE[cache_key] = cached
                return cached
        except Exception:
            pass

    t0 = time.time()
    async with INFER_LOCK:
        wav_bytes, duration = await asyncio.to_thread(_run_infer, text, profile["preset"])
    elapsed = round(time.time() - t0, 2)
    logger.info(
        "Synthesized [%s] %.2fs audio in %.2fs (48kHz WAV, %d bytes)",
        profile["preset"],
        duration,
        elapsed,
        len(wav_bytes),
    )

    payload = {
        "audio_base64": base64.b64encode(wav_bytes).decode("ascii"),
        "mime_type": "audio/wav",
        "voice": profile["name"],
        "voice_id": vid,
        "duration": duration,
        "sample_rate": SAMPLE_RATE,
        "provider": "vieneu-tts-v3-turbo",
    }

    if len(AUDIO_CACHE) > 250:
        AUDIO_CACHE.clear()
    AUDIO_CACHE[cache_key] = payload

    try:
        with open(disk_path, "w", encoding="utf-8") as f:
            json.dump(payload, f)
    except Exception:
        pass

    return payload
