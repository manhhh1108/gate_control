from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.enums import AuthResult, DeviceStatus
from app.models import AccessLog, Alert, Device, Gate
from app.schemas import DashboardSummary


router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(db: Session = Depends(get_db)):
    gate = db.query(Gate).order_by(Gate.id.asc()).first()
    if not gate:
        raise HTTPException(status_code=404, detail="No gate configured")

    start_of_day = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    end_of_day = start_of_day + timedelta(days=1)

    success_count = (
        db.query(AccessLog)
        .filter(
            AccessLog.created_at >= start_of_day,
            AccessLog.created_at < end_of_day,
            AccessLog.result == AuthResult.SUCCESS,
        )
        .count()
    )
    failed_count = (
        db.query(AccessLog)
        .filter(
            AccessLog.created_at >= start_of_day,
            AccessLog.created_at < end_of_day,
            AccessLog.result == AuthResult.FAILED,
        )
        .count()
    )
    device_error_count = (
        db.query(Device)
        .filter(Device.gate_id == gate.id, Device.status == DeviceStatus.ERROR)
        .count()
    )

    return {
        "gate": gate,
        "devices": db.query(Device).filter(Device.gate_id == gate.id).order_by(Device.id.asc()).all(),
        "latest_access_log": db.query(AccessLog).order_by(AccessLog.created_at.desc()).first(),
        "latest_alert": db.query(Alert).order_by(Alert.created_at.desc()).first(),
        "stats_today": {
            "success_count": success_count,
            "failed_count": failed_count,
            "device_error_count": device_error_count,
        },
    }
