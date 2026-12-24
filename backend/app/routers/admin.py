import shutil
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from ..auth import hash_password, require_admin, serialize_user
from ..backup import create_backup, list_backups, resolve_backup_path
from ..config import settings
from ..db import get_db
from ..models import Resource, User, VisitStat, Wish

router = APIRouter(prefix="/api/admin", tags=["admin"])

VALID_ROLES = {"student", "teacher", "admin"}


class UserCreate(BaseModel):
    username: str = Field(min_length=2, max_length=64, pattern=r"^[a-zA-Z0-9._-]+$")
    display_name: str = Field(min_length=1, max_length=100)
    role: str = Field(default="teacher")
    password: str = Field(min_length=6, max_length=128)


class UserUpdate(BaseModel):
    display_name: str | None = Field(default=None, min_length=1, max_length=100)
    role: str | None = None
    is_active: bool | None = None


@router.get("/stats")
def stats(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    visit_row = db.get(VisitStat, 1)
    usage = shutil.disk_usage(settings.data_dir)
    backups = list_backups()
    return {
        "visits": visit_row.count if visit_row else settings.visit_baseline,
        "users_count": db.scalar(select(func.count(User.id))) or 0,
        "resources_count": db.scalar(select(func.count(Resource.id))) or 0,
        "wishes_count": db.scalar(select(func.count(Wish.id))) or 0,
        "db_size_bytes": settings.db_path.stat().st_size if settings.db_path.is_file() else 0,
        "disk_total_bytes": usage.total,
        "disk_free_bytes": usage.free,
        "backups_count": len(backups),
        "last_backup_at": backups[0]["created_at"] if backups else None,
        "auto_backup_schedule": f"每日 {settings.backup_hour:02d}:{settings.backup_minute:02d} UTC"
        if settings.backup_enabled else "已关闭",
    }


@router.get("/users")
def list_users(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    users = db.scalars(select(User).order_by(User.id.asc())).all()
    return {"users": [serialize_user(u) for u in users]}


@router.post("/users", status_code=201)
def create_user(payload: UserCreate, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    if payload.role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail="角色必须是 student、teacher 或 admin。")
    existing = db.scalar(select(User).where(User.username == payload.username))
    if existing:
        raise HTTPException(status_code=409, detail="该账号已存在。")
    user = User(
        username=payload.username.strip(),
        display_name=payload.display_name.strip(),
        role=payload.role,
        password_hash=hash_password(payload.password),
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"user": serialize_user(user)}


@router.patch("/users/{user_id}")
def update_user(
    user_id: int,
    payload: UserUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="账号不存在。")
    if user.id == admin.id and payload.is_active is False:
        raise HTTPException(status_code=400, detail="不能停用当前正在使用的管理员账号。")
    if user.id == admin.id and payload.role is not None and payload.role != "admin":
        raise HTTPException(status_code=400, detail="不能降级当前正在使用的管理员账号。")
    if payload.display_name is not None:
        user.display_name = payload.display_name.strip()
    if payload.role is not None:
        if payload.role not in VALID_ROLES:
            raise HTTPException(status_code=400, detail="角色必须是 student、teacher 或 admin。")
        user.role = payload.role
    if payload.is_active is not None:
        user.is_active = payload.is_active
    db.commit()
    db.refresh(user)
    return {"user": serialize_user(user)}


@router.delete("/users/{user_id}")
def delete_user(user_id: int, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="不能删除当前正在使用的管理员账号。")
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="账号不存在。")
    db.delete(user)
    db.commit()
    return {"deleted": True}


@router.get("/wishes")
def list_wishes(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.scalars(select(Wish).order_by(desc(Wish.id)).limit(300)).all()
    return {
        "wishes": [
            {
                "id": w.id,
                "message": w.message,
                "views": w.views,
                "created_at": w.created_at.isoformat() if w.created_at else None,
            }
            for w in rows
        ]
    }


@router.delete("/wishes/{wish_id}")
def delete_wish(wish_id: int, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    wish = db.get(Wish, wish_id)
    if not wish:
        raise HTTPException(status_code=404, detail="祝福不存在。")
    db.delete(wish)
    db.commit()
    return {"deleted": True}


@router.get("/backups")
def get_backups(admin: User = Depends(require_admin)):
    return {"backups": list_backups()}


@router.post("/backups", status_code=201)
def trigger_backup(admin: User = Depends(require_admin)):
    try:
        item = create_backup(reason="manual")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"备份失败：{exc}") from exc
    return {"backup": item}


@router.get("/backups/{filename}")
def download_backup(filename: str, admin: User = Depends(require_admin)):
    path = resolve_backup_path(filename)
    if not path:
        raise HTTPException(status_code=404, detail="备份文件不存在。")
    return FileResponse(path=path, media_type="application/gzip", filename=path.name)
