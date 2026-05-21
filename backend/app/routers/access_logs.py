from datetime import datetime, timedelta
from math import ceil
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.encoders import jsonable_encoder
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_device_api_key
from app.enums import AuthMethod, AuthResult
from app.models import AccessLog, Gate
from app.schemas import AccessLogCreate, AccessLogList, AccessLogRead
from app.websocket import manager


router = APIRouter(prefix="/api/access-logs", tags=["access logs"])


@router.get("", response_model=AccessLogList)
def list_access_logs(
    search: Optional[str] = None,
    date: Optional[str] = None,
    method: Optional[AuthMethod] = None,
    result: Optional[AuthResult] = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(AccessLog)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                AccessLog.identifier.ilike(search_term),
                AccessLog.error_message.ilike(search_term),
            )
        )
    if date:
        try:
            start = datetime.strptime(date, "%Y-%m-%d")
        except ValueError as exc:
            raise HTTPException(status_code=400, detail="date must be YYYY-MM-DD") from exc
        query = query.filter(AccessLog.created_at >= start, AccessLog.created_at < start + timedelta(days=1))
    if method:
        query = query.filter(AccessLog.method == method)
    if result:
        query = query.filter(AccessLog.result == result)

    total = query.count()
    items = (
        query.order_by(AccessLog.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": max(ceil(total / page_size), 1),
    }


@router.get("/{log_id}", response_model=AccessLogRead)
def get_access_log(log_id: int, db: Session = Depends(get_db)):
    access_log = db.query(AccessLog).filter(AccessLog.id == log_id).first()
    if not access_log:
        raise HTTPException(status_code=404, detail="Access log not found")
    return access_log


@router.post(
    "",
    response_model=AccessLogRead,
    dependencies=[Depends(require_device_api_key)],
    status_code=status.HTTP_201_CREATED,
)
async def create_access_log(payload: AccessLogCreate, db: Session = Depends(get_db)):
    if not db.query(Gate).filter(Gate.id == payload.gate_id).first():
        raise HTTPException(status_code=404, detail="Gate not found")

    access_log = AccessLog(**payload.model_dump())
    db.add(access_log)
    db.commit()
    db.refresh(access_log)
    await manager.broadcast("access_log.created", jsonable_encoder(access_log))
    return access_log
