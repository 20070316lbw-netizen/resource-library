import asyncio
import hashlib
import random
import re
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from ..config import settings
from ..db import get_db
from ..models import VisitStat, Wish

router = APIRouter(prefix="/api", tags=["public"])

ALLOWED_TTS_VOICES = {
    "zh-CN-YunyangNeural",
    "zh-CN-YunjianNeural",
    "zh-CN-YunxiNeural",
    "zh-CN-XiaoxiaoNeural",
}
DEFAULT_TTS_VOICE = "zh-CN-YunyangNeural"
_tts_locks: dict[str, asyncio.Lock] = {}


class WishCreate(BaseModel):
    message: str = Field(min_length=1, max_length=120)


class TtsRequest(BaseModel):
    text: str = Field(min_length=1, max_length=6000)
    voice: str = DEFAULT_TTS_VOICE
    rate: str = "+2%"


@router.get("/health")
def health():
    return {"ok": True}


@router.get("/visits")
def get_visits(db: Session = Depends(get_db)):
    row = db.get(VisitStat, 1)
    return {"count": row.count if row else settings.visit_baseline}


@router.post("/visits")
def record_visit(db: Session = Depends(get_db)):
    row = db.get(VisitStat, 1)
    if row is None:
        row = VisitStat(id=1, count=settings.visit_baseline + 1)
        db.add(row)
    else:
        row.count += 1
    db.commit()
    db.refresh(row)
    return {"count": row.count}


@router.get("/wishes")
def get_wish(db: Session = Depends(get_db)):
    unseen = db.scalars(select(Wish).where(Wish.views == 0).order_by(Wish.id.asc()).limit(50)).all()
    if unseen:
        picked = random.choice(unseen)
        picked.views += 1
        db.commit()
        return {"message": picked.message}
    recent = db.scalars(select(Wish).order_by(desc(Wish.id)).limit(100)).all()
    if recent and random.randrange(3) != 0:
        picked = random.choice(recent)
        picked.views += 1
        db.commit()
        return {"message": picked.message}
    return {"message": None}


@router.post("/wishes", status_code=201)
def create_wish(payload: WishCreate, db: Session = Depends(get_db)):
    message = " ".join(payload.message.split())
    if not 1 <= len(message) <= 120 or not message.isprintable():
        raise HTTPException(status_code=400, detail="请输入 1 到 120 字的祝福。")
    existing = db.scalar(select(Wish).where(Wish.message == message))
    if not existing:
        db.add(Wish(message=message))
        db.commit()
    return {"saved": True}


@router.get("/tts/health")
def tts_health():
    return {"ok": True, "defaultVoice": DEFAULT_TTS_VOICE}


async def _synthesize_tts(text: str, voice: str, rate: str) -> bytes:
    clean = re.sub(r"\s+", " ", text or "").strip()
    if not clean:
        raise HTTPException(status_code=400, detail="朗读文本不能为空。")
    clean = clean[:6000]
    voice = voice if voice in ALLOWED_TTS_VOICES else DEFAULT_TTS_VOICE
    rate = rate if re.fullmatch(r"[+-]\d{1,2}%", rate or "") else "+2%"

    settings.audio_cache_dir.mkdir(parents=True, exist_ok=True)
    cache_key = hashlib.sha256(f"{voice}|{rate}|{clean}".encode("utf-8")).hexdigest()[:24]
    cache_file = settings.audio_cache_dir / f"tts-{cache_key}.mp3"

    if cache_file.is_file() and cache_file.stat().st_size > 1024:
        return cache_file.read_bytes()

    lock = _tts_locks.setdefault(cache_key, asyncio.Lock())
    async with lock:
        if cache_file.is_file() and cache_file.stat().st_size > 1024:
            return cache_file.read_bytes()
        try:
            import edge_tts
        except ImportError as exc:
            raise HTTPException(status_code=503, detail="服务器未安装 edge-tts 组件。") from exc

        tmp_file = settings.audio_cache_dir / f"tts-{cache_key}.tmp.mp3"
        try:
            communicate = edge_tts.Communicate(clean, voice=voice, rate=rate)
            await communicate.save(str(tmp_file))
            if not tmp_file.is_file() or tmp_file.stat().st_size < 512:
                raise HTTPException(status_code=502, detail="语音合成返回内容为空。")
            tmp_file.replace(cache_file)
            return cache_file.read_bytes()
        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(status_code=502, detail="语音合成失败，请稍后重试。") from exc
        finally:
            if tmp_file.exists():
                tmp_file.unlink(missing_ok=True)


@router.get("/tts")
async def tts_get(
    text: str = Query(..., min_length=1, max_length=6000),
    voice: str = Query(DEFAULT_TTS_VOICE),
    rate: str = Query("+2%"),
):
    audio = await _synthesize_tts(text, voice, rate)
    return Response(
        content=audio,
        media_type="audio/mpeg",
        headers={"Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff"},
    )


@router.post("/tts")
async def tts_post(payload: TtsRequest):
    audio = await _synthesize_tts(payload.text, payload.voice, payload.rate)
    return Response(
        content=audio,
        media_type="audio/mpeg",
        headers={"Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff"},
    )
