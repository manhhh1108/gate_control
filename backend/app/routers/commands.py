from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_device_api_key
from app.enums import CommandStatus, DeviceSource, GateCommandType
from app.models import Gate, GateCommand
from app.schemas import GateCommandAck, GateCommandCreate, GateCommandRead
from app.websocket import manager


router = APIRouter(prefix="/api/gates/{gate_id}/commands", tags=["commands"])


COMMAND_ROUTES = {
    "open": GateCommandType.OPEN_GATE,
    "close": GateCommandType.CLOSE_GATE,
    "reset": GateCommandType.RESET_SYSTEM,
    "test-sound": GateCommandType.TEST_SOUND,
    "test-lcd": GateCommandType.TEST_LCD,
    "test-servo": GateCommandType.TEST_SERVO,
}


def ensure_gate(db: Session, gate_id: int) -> None:
    if not db.query(Gate).filter(Gate.id == gate_id).first():
        raise HTTPException(status_code=404, detail="Gate not found")


async def create_command(
    gate_id: int,
    command_type: GateCommandType,
    payload: GateCommandCreate | None,
    db: Session,
) -> GateCommand:
    ensure_gate(db, gate_id)
    command = GateCommand(
        gate_id=gate_id,
        command=command_type,
        status=CommandStatus.PENDING,
        source=DeviceSource.WEB_MANUAL,
        payload=payload.payload if payload else {},
    )
    db.add(command)
    db.commit()
    db.refresh(command)
    await manager.broadcast("command.status_changed", jsonable_encoder(command))
    return command


@router.get("", response_model=list[GateCommandRead])
def list_commands(gate_id: int, db: Session = Depends(get_db)):
    ensure_gate(db, gate_id)
    return (
        db.query(GateCommand)
        .filter(GateCommand.gate_id == gate_id)
        .order_by(GateCommand.created_at.desc())
        .all()
    )


@router.post("/open", response_model=GateCommandRead, status_code=status.HTTP_201_CREATED)
async def open_gate(gate_id: int, payload: GateCommandCreate | None = None, db: Session = Depends(get_db)):
    return await create_command(gate_id, COMMAND_ROUTES["open"], payload, db)


@router.post("/close", response_model=GateCommandRead, status_code=status.HTTP_201_CREATED)
async def close_gate(gate_id: int, payload: GateCommandCreate | None = None, db: Session = Depends(get_db)):
    return await create_command(gate_id, COMMAND_ROUTES["close"], payload, db)


@router.post("/reset", response_model=GateCommandRead, status_code=status.HTTP_201_CREATED)
async def reset_gate(gate_id: int, payload: GateCommandCreate | None = None, db: Session = Depends(get_db)):
    return await create_command(gate_id, COMMAND_ROUTES["reset"], payload, db)


@router.post("/test-sound", response_model=GateCommandRead, status_code=status.HTTP_201_CREATED)
async def test_sound(gate_id: int, payload: GateCommandCreate | None = None, db: Session = Depends(get_db)):
    return await create_command(gate_id, COMMAND_ROUTES["test-sound"], payload, db)


@router.post("/test-lcd", response_model=GateCommandRead, status_code=status.HTTP_201_CREATED)
async def test_lcd(gate_id: int, payload: GateCommandCreate | None = None, db: Session = Depends(get_db)):
    return await create_command(gate_id, COMMAND_ROUTES["test-lcd"], payload, db)


@router.post("/test-servo", response_model=GateCommandRead, status_code=status.HTTP_201_CREATED)
async def test_servo(gate_id: int, payload: GateCommandCreate | None = None, db: Session = Depends(get_db)):
    return await create_command(gate_id, COMMAND_ROUTES["test-servo"], payload, db)


@router.get(
    "/pending",
    response_model=list[GateCommandRead],
    dependencies=[Depends(require_device_api_key)],
)
def get_pending_commands(gate_id: int, db: Session = Depends(get_db)):
    ensure_gate(db, gate_id)
    return (
        db.query(GateCommand)
        .filter(GateCommand.gate_id == gate_id, GateCommand.status == CommandStatus.PENDING)
        .order_by(GateCommand.created_at.asc())
        .all()
    )


@router.post(
    "/{command_id}/ack",
    response_model=GateCommandRead,
    dependencies=[Depends(require_device_api_key)],
)
async def ack_command(gate_id: int, command_id: int, payload: GateCommandAck, db: Session = Depends(get_db)):
    command = (
        db.query(GateCommand)
        .filter(GateCommand.gate_id == gate_id, GateCommand.id == command_id)
        .first()
    )
    if not command:
        raise HTTPException(status_code=404, detail="Command not found")

    command.status = payload.status
    command.response_message = payload.response_message
    if payload.status in {CommandStatus.SUCCESS, CommandStatus.FAILED, CommandStatus.TIMEOUT}:
        command.executed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(command)
    await manager.broadcast("command.status_changed", jsonable_encoder(command))
    return command
