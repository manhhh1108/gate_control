from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Gate, SystemSetting


router = APIRouter(tags=["settings"])


def settings_to_dict(settings: list[SystemSetting]) -> dict[str, str]:
    return {setting.key: setting.value for setting in settings}


def first_gate_id(db: Session) -> int:
    gate = db.query(Gate).order_by(Gate.id.asc()).first()
    if not gate:
        raise HTTPException(status_code=404, detail="No gate configured")
    return gate.id


def read_settings(db: Session, gate_id: int | None) -> dict[str, str]:
    query = db.query(SystemSetting)
    if gate_id is None:
        gate_id = first_gate_id(db)
    query = query.filter(SystemSetting.gate_id == gate_id)
    return settings_to_dict(query.order_by(SystemSetting.key.asc()).all())


def upsert_settings(db: Session, payload: dict[str, str], gate_id: int | None) -> dict[str, str]:
    if gate_id is None:
        gate_id = first_gate_id(db)
    if not db.query(Gate).filter(Gate.id == gate_id).first():
        raise HTTPException(status_code=404, detail="Gate not found")

    for key, value in payload.items():
        setting = (
            db.query(SystemSetting)
            .filter(SystemSetting.gate_id == gate_id, SystemSetting.key == key)
            .first()
        )
        if setting:
            setting.value = str(value)
        else:
            db.add(SystemSetting(gate_id=gate_id, key=key, value=str(value)))
    db.commit()
    return read_settings(db, gate_id)


@router.get("/api/settings")
def get_settings(db: Session = Depends(get_db)):
    return read_settings(db, None)


@router.put("/api/settings")
def update_settings(payload: dict[str, str], db: Session = Depends(get_db)):
    return upsert_settings(db, payload, None)


@router.get("/api/gates/{gate_id}/settings")
def get_gate_settings(gate_id: int, db: Session = Depends(get_db)):
    return read_settings(db, gate_id)


@router.put("/api/gates/{gate_id}/settings")
def update_gate_settings(gate_id: int, payload: dict[str, str], db: Session = Depends(get_db)):
    return upsert_settings(db, payload, gate_id)
