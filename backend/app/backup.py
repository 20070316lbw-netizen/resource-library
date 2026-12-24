from datetime import datetime, timezone
import gzip
import logging
from pathlib import Path
import re
import shutil
import sqlite3
import tempfile
from threading import Lock

from .config import settings

logger = logging.getLogger(__name__)
_BACKUP_LOCK = Lock()
_SAFE_BACKUP_NAME = re.compile(r"^resource-library-\d{8}-\d{6}(?:-[a-z0-9]+)?\.sqlite3\.gz$")


def create_backup(reason: str = "manual") -> dict:
    """使用 SQLite 在线备份 API 安全生成 gzip 压缩快照，并自动清理过期备份。"""
    settings.ensure_dirs()
    if not settings.db_path.is_file():
        raise FileNotFoundError("数据库文件尚未创建。")

    safe_reason = re.sub(r"[^a-z0-9]", "", reason.lower())[:12] or "manual"
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    filename = f"resource-library-{stamp}-{safe_reason}.sqlite3.gz"
    target = settings.backups_dir / filename

    with _BACKUP_LOCK:
        with tempfile.NamedTemporaryFile(suffix=".sqlite3", dir=settings.backups_dir, delete=False) as tmp:
            tmp_db = Path(tmp.name)
        tmp_gz = settings.backups_dir / f".{filename}.tmp"
        try:
            src = sqlite3.connect(f"file:{settings.db_path}?mode=ro", uri=True, timeout=30)
            dst = sqlite3.connect(tmp_db)
            try:
                src.backup(dst)
            finally:
                dst.close()
                src.close()
            with tmp_db.open("rb") as f_in, gzip.open(tmp_gz, "wb", compresslevel=6) as f_out:
                shutil.copyfileobj(f_in, f_out)
            tmp_gz.replace(target)
        finally:
            if tmp_db.exists():
                tmp_db.unlink(missing_ok=True)
            if tmp_gz.exists():
                tmp_gz.unlink(missing_ok=True)

        prune_backups()

    stat = target.stat()
    logger.info("SQLite backup created: %s (%d bytes)", filename, stat.st_size)
    return {
        "filename": filename,
        "size": stat.st_size,
        "created_at": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat(),
    }


def list_backups() -> list[dict]:
    settings.ensure_dirs()
    items = []
    for path in sorted(settings.backups_dir.glob("*.sqlite3.gz"), key=lambda p: p.stat().st_mtime, reverse=True):
        if not _SAFE_BACKUP_NAME.match(path.name):
            continue
        stat = path.stat()
        items.append({
            "filename": path.name,
            "size": stat.st_size,
            "created_at": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat(),
        })
    return items


def resolve_backup_path(filename: str) -> Path | None:
    if not _SAFE_BACKUP_NAME.match(filename):
        return None
    candidate = (settings.backups_dir / filename).resolve()
    if settings.backups_dir.resolve() not in candidate.parents or not candidate.is_file():
        return None
    return candidate


def prune_backups() -> None:
    retention = max(1, settings.backup_retention)
    files = sorted(
        (p for p in settings.backups_dir.glob("*.sqlite3.gz") if _SAFE_BACKUP_NAME.match(p.name)),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )
    for old in files[retention:]:
        try:
            old.unlink()
        except OSError:
            pass


def ensure_daily_backup() -> None:
    today_prefix = f"resource-library-{datetime.now(timezone.utc).strftime('%Y%m%d')}-"
    if any(item["filename"].startswith(today_prefix) for item in list_backups()):
        return
    try:
        create_backup(reason="auto")
    except Exception as exc:
        logger.warning("Startup backup skipped: %s", exc)
