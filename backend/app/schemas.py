from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict

from app.enums import (
    AlertLevel,
    AuthMethod,
    AuthResult,
    CommandStatus,
    DeviceSource,
    DeviceStatus,
    DeviceType,
    GateAction,
    GateCommandType,
    GateStatus,
    IRStatus,
)


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class GateRead(ORMModel):
    id: int
    code: str
    name: str
    location: Optional[str]
    status: GateStatus
    last_action: Optional[str]
    created_at: datetime
    updated_at: datetime


class GateStatusUpdate(BaseModel):
    status: GateStatus
    last_action: Optional[str] = None


class DeviceRead(ORMModel):
    id: int
    gate_id: int
    device_name: str
    device_type: DeviceType
    status: DeviceStatus
    last_seen_at: datetime
    message: Optional[str]
    created_at: datetime
    updated_at: datetime


class DeviceStatusUpdate(BaseModel):
    gate_id: int = 1
    device_id: Optional[int] = None
    device_type: Optional[DeviceType] = None
    status: DeviceStatus
    message: Optional[str] = None


class AccessLogCreate(BaseModel):
    gate_id: int
    method: AuthMethod
    identifier: str
    result: AuthResult
    action: GateAction
    device_source: DeviceSource
    ir_status: IRStatus
    snapshot_url: Optional[str] = None
    error_message: Optional[str] = None


class AccessLogRead(ORMModel):
    id: int
    gate_id: int
    method: AuthMethod
    identifier: str
    result: AuthResult
    action: GateAction
    device_source: DeviceSource
    ir_status: IRStatus
    snapshot_url: Optional[str]
    error_message: Optional[str]
    created_at: datetime


class AccessLogList(BaseModel):
    items: list[AccessLogRead]
    total: int
    page: int
    page_size: int
    pages: int


class AlertCreate(BaseModel):
    gate_id: int
    type: str
    level: AlertLevel
    message: str
    source: DeviceSource


class AlertRead(ORMModel):
    id: int
    gate_id: int
    type: str
    level: AlertLevel
    message: str
    source: DeviceSource
    is_resolved: bool
    created_at: datetime
    resolved_at: Optional[datetime]


class GateCommandCreate(BaseModel):
    payload: Optional[dict[str, Any]] = None


class GateCommandAck(BaseModel):
    status: CommandStatus
    response_message: Optional[str] = None


class GateCommandRead(ORMModel):
    id: int
    gate_id: int
    command: GateCommandType
    status: CommandStatus
    source: DeviceSource
    payload: Optional[dict[str, Any]]
    response_message: Optional[str]
    created_at: datetime
    updated_at: datetime
    executed_at: Optional[datetime]


class DashboardStats(BaseModel):
    success_count: int
    failed_count: int
    device_error_count: int


class DashboardSummary(BaseModel):
    gate: GateRead
    devices: list[DeviceRead]
    latest_access_log: Optional[AccessLogRead]
    latest_alert: Optional[AlertRead]
    stats_today: DashboardStats
