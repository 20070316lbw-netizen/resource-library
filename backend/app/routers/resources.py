from pathlib import Path
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from ..auth import get_optional_user, require_teacher_or_admin
from ..config import settings
from ..courses import COURSE_MAP, COURSES
from ..db import get_db
from ..models import Resource, User

router = APIRouter(prefix="/api", tags=["resources"])

ALLOWED_EXTENSIONS: dict[str, tuple[str, str]] = {
    ".pdf": ("document", "PDF 资料"),
    ".docx": ("document", "Word 文档"),
    ".doc": ("document", "Word 文档"),
    ".pptx": ("document", "演示文稿"),
    ".ppt": ("document", "演示文稿"),
    ".xlsx": ("document", "表格资料"),
    ".xls": ("document", "表格资料"),
    ".txt": ("document", "文本资料"),
    ".md": ("document", "文本资料"),
    ".mp4": ("video", "教学视频"),
    ".webm": ("video", "教学视频"),
    ".mp3": ("audio", "音频资料"),
    ".wav": ("audio", "音频资料"),
    ".m4a": ("audio", "音频资料"),
    ".png": ("image", "图片资料"),
    ".jpg": ("image", "图片资料"),
    ".jpeg": ("image", "图片资料"),
    ".webp": ("image", "图片资料"),
    ".gif": ("image", "图片资料"),
    ".zip": ("document", "压缩包资料"),
}


class ResourceUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    resource_type: str | None = Field(default=None, min_length=1, max_length=64)
    description: str | None = Field(default=None, max_length=2000)
    status: str | None = Field(default=None)


def _serialize_resource(item: Resource) -> dict:
    return {
        "id": item.id,
        "course_slug": item.course_slug,
        "course_title": COURSE_MAP.get(item.course_slug, item.course_slug),
        "title": item.title,
        "kind": item.kind,
        "type": item.resource_type,
        "description": item.description,
        "original_filename": item.original_filename,
        "url": f"/uploads/{item.stored_relpath}",
        "file_size": item.file_size,
        "content_type": item.content_type,
        "status": item.status,
        "uploaded_by_id": item.uploaded_by_id,
        "uploaded_by_name": item.uploader.display_name if item.uploader else "",
        "created_at": item.created_at.isoformat() if item.created_at else None,
    }


@router.get("/courses")
def list_courses():
    return {"courses": COURSES}


@router.get("/resources")
def list_resources(
    course: str | None = Query(default=None),
    include_hidden: bool = Query(default=False),
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
):
    stmt = select(Resource).order_by(desc(Resource.created_at), desc(Resource.id))
    if course:
        stmt = stmt.where(Resource.course_slug == course)
    can_see_hidden = include_hidden and user is not None and user.role in {"teacher", "admin"}
    if not can_see_hidden:
        stmt = stmt.where(Resource.status == "published")
    items = db.scalars(stmt).all()
    if can_see_hidden and user.role == "teacher":
        items = [r for r in items if r.status == "published" or r.uploaded_by_id == user.id]
    return {"resources": [_serialize_resource(item) for item in items]}


@router.post("/resources", status_code=201)
async def upload_resource(
    course_slug: str = Form(...),
    title: str = Form(..., min_length=1, max_length=200),
    resource_type: str = Form(default=""),
    description: str = Form(default=""),
    file: UploadFile = File(...),
    user: User = Depends(require_teacher_or_admin),
    db: Session = Depends(get_db),
):
    if course_slug not in COURSE_MAP:
        raise HTTPException(status_code=400, detail="无效的课程标识。")

    original_name = Path(file.filename or "file").name
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"不支持的文件类型：{ext or '未知'}。支持 PDF、Word、PPT、Excel、MP4、MP3、图片、ZIP。",
        )

    kind, default_type = ALLOWED_EXTENSIONS[ext]
    final_type = (resource_type.strip() or default_type)[:64]
    clean_title = title.strip()[:200]
    clean_desc = description.strip()[:2000]

    course_dir = settings.uploads_dir / course_slug
    course_dir.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}{ext}"
    dest = course_dir / stored_name
    relpath = f"{course_slug}/{stored_name}"

    max_bytes = settings.max_upload_mb * 1024 * 1024
    total_size = 0
    try:
        with dest.open("wb") as out:
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total_size += len(chunk)
                if total_size > max_bytes:
                    raise HTTPException(
                        status_code=413,
                        detail=f"文件超过单次上传上限（{settings.max_upload_mb} MB）。",
                    )
                out.write(chunk)
    except HTTPException:
        dest.unlink(missing_ok=True)
        raise
    except Exception as exc:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail="保存上传文件失败。") from exc
    finally:
        await file.close()

    if total_size == 0:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="不能上传空文件。")

    record = Resource(
        course_slug=course_slug,
        title=clean_title,
        kind=kind,
        resource_type=final_type,
        description=clean_desc,
        original_filename=original_name[:255],
        stored_relpath=relpath,
        file_size=total_size,
        content_type=(file.content_type or "application/octet-stream")[:120],
        status="published",
        uploaded_by_id=user.id,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return {"resource": _serialize_resource(record)}


@router.patch("/resources/{resource_id}")
def update_resource(
    resource_id: int,
    payload: ResourceUpdate,
    user: User = Depends(require_teacher_or_admin),
    db: Session = Depends(get_db),
):
    record = db.get(Resource, resource_id)
    if not record:
        raise HTTPException(status_code=404, detail="资源不存在。")
    if user.role != "admin" and record.uploaded_by_id != user.id:
        raise HTTPException(status_code=403, detail="只能修改自己上传的资源。")
    if payload.title is not None:
        record.title = payload.title.strip()
    if payload.resource_type is not None:
        record.resource_type = payload.resource_type.strip()
    if payload.description is not None:
        record.description = payload.description.strip()
    if payload.status is not None:
        if payload.status not in {"published", "hidden"}:
            raise HTTPException(status_code=400, detail="状态只能是 published 或 hidden。")
        record.status = payload.status
    db.commit()
    db.refresh(record)
    return {"resource": _serialize_resource(record)}


@router.delete("/resources/{resource_id}")
def delete_resource(
    resource_id: int,
    user: User = Depends(require_teacher_or_admin),
    db: Session = Depends(get_db),
):
    record = db.get(Resource, resource_id)
    if not record:
        raise HTTPException(status_code=404, detail="资源不存在。")
    if user.role != "admin" and record.uploaded_by_id != user.id:
        raise HTTPException(status_code=403, detail="只能删除自己上传的资源。")
    file_path = (settings.uploads_dir / record.stored_relpath).resolve()
    if settings.uploads_dir.resolve() in file_path.parents and file_path.is_file():
        file_path.unlink(missing_ok=True)
    db.delete(record)
    db.commit()
    return {"deleted": True}
