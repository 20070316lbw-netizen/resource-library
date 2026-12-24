import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..db import get_db
from ..models import User, UserProgress

router = APIRouter(prefix="/api/me", tags=["progress"])


class ProgressPut(BaseModel):
    payload: dict


@router.get("/progress")
def get_all_progress(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(UserProgress).where(UserProgress.user_id == user.id)).all()
    data = {}
    for row in rows:
        try:
            data[row.namespace] = json.loads(row.payload_json)
        except ValueError:
            data[row.namespace] = {}
    return {"progress": data}


@router.put("/progress/{namespace}")
def save_progress(
    namespace: str,
    body: ProgressPut,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not namespace or len(namespace) > 120:
        raise HTTPException(status_code=400, detail="无效的学习进度命名空间。")
    encoded = json.dumps(body.payload, ensure_ascii=False)
    if len(encoded) > 512_000:
        raise HTTPException(status_code=413, detail="学习进度数据过大。")
    row = db.scalar(
        select(UserProgress).where(UserProgress.user_id == user.id, UserProgress.namespace == namespace)
    )
    if row is None:
        row = UserProgress(user_id=user.id, namespace=namespace, payload_json=encoded)
        db.add(row)
    else:
        row.payload_json = encoded
    db.commit()
    return {"saved": True}
