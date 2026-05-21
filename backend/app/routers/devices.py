from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_device_api_key
from app.models import Device, utc_now
from app.schemas import DeviceRead, DeviceStatusUpdate
from app.websocket import manager


router = APIRouter(prefix="/api/devices", tags=["devices"])


@router.get("", response_model=list[DeviceRead])
def list_devices(gate_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Device)
    if gate_id:
        query = query.filter(Device.gate_id == gate_id)
    return query.order_by(Device.id.asc()).all()


@router.get("/{device_id}", response_model=DeviceRead)
def get_device(device_id: int, db: Session = Depends(get_db)):
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    return device


@router.post(
    "/status",
    response_model=DeviceRead,
    dependencies=[Depends(require_device_api_key)],
    status_code=status.HTTP_200_OK,
)
async def update_device_status(payload: DeviceStatusUpdate, db: Session = Depends(get_db)):
    query = db.query(Device).filter(Device.gate_id == payload.gate_id)
    if payload.device_id:
        query = query.filter(Device.id == payload.device_id)
    elif payload.device_type:
        query = query.filter(Device.device_type == payload.device_type)
    else:
        raise HTTPException(status_code=400, detail="device_id or device_type is required")

    device = query.first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")

    device.status = payload.status
    device.message = payload.message
    device.last_seen_at = utc_now()
    db.commit()
    db.refresh(device)
    await manager.broadcast("device.status_changed", jsonable_encoder(device))
    return device
