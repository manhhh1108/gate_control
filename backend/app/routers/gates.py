from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_device_api_key
from app.models import Gate
from app.schemas import GateRead, GateStatusUpdate
from app.websocket import manager


router = APIRouter(prefix="/api/gates", tags=["gates"])


def get_gate_or_404(db: Session, gate_id: int) -> Gate:
    gate = db.query(Gate).filter(Gate.id == gate_id).first()
    if not gate:
        raise HTTPException(status_code=404, detail="Gate not found")
    return gate


@router.get("", response_model=list[GateRead])
def list_gates(db: Session = Depends(get_db)):
    return db.query(Gate).order_by(Gate.id.asc()).all()


@router.get("/{gate_id}", response_model=GateRead)
def get_gate(gate_id: int, db: Session = Depends(get_db)):
    return get_gate_or_404(db, gate_id)


@router.get("/{gate_id}/status")
def get_gate_status(gate_id: int, db: Session = Depends(get_db)):
    gate = get_gate_or_404(db, gate_id)
    return {"gate_id": gate.id, "status": gate.status, "last_action": gate.last_action}


@router.post(
    "/{gate_id}/status",
    response_model=GateRead,
    dependencies=[Depends(require_device_api_key)],
    status_code=status.HTTP_200_OK,
)
async def update_gate_status(
    gate_id: int,
    payload: GateStatusUpdate,
    db: Session = Depends(get_db),
):
    gate = get_gate_or_404(db, gate_id)
    gate.status = payload.status
    gate.last_action = payload.last_action
    db.commit()
    db.refresh(gate)
    await manager.broadcast("gate.status_changed", jsonable_encoder(gate))
    return gate
