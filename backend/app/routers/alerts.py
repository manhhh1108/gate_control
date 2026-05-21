from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_device_api_key
from app.models import Alert, Gate
from app.schemas import AlertCreate, AlertRead
from app.websocket import manager


router = APIRouter(prefix="/api/alerts", tags=["alerts"])


@router.get("", response_model=list[AlertRead])
def list_alerts(is_resolved: Optional[bool] = None, db: Session = Depends(get_db)):
    query = db.query(Alert)
    if is_resolved is not None:
        query = query.filter(Alert.is_resolved == is_resolved)
    return query.order_by(Alert.created_at.desc()).all()


@router.post(
    "",
    response_model=AlertRead,
    dependencies=[Depends(require_device_api_key)],
    status_code=status.HTTP_201_CREATED,
)
async def create_alert(payload: AlertCreate, db: Session = Depends(get_db)):
    if not db.query(Gate).filter(Gate.id == payload.gate_id).first():
        raise HTTPException(status_code=404, detail="Gate not found")

    alert = Alert(**payload.model_dump())
    db.add(alert)
    db.commit()
    db.refresh(alert)
    await manager.broadcast("alert.created", jsonable_encoder(alert))
    return alert


@router.put("/{alert_id}/resolve", response_model=AlertRead)
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_resolved = True
    alert.resolved_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(alert)
    return alert
